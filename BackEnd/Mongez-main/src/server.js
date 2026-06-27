const mongoose = require("mongoose");
const fs = require("fs");
const { spawn } = require("child_process");
const dotenv = require("dotenv");
const path = require("path");
const { parse } = require('csv-parse/sync');
const { MongoMemoryServer } = require("mongodb-memory-server");
dotenv.config({ path: path.join(__dirname, "config.env") });
const app = require("./app");
const Worker = require("./models/Worker");
const User = require("./models/User");

const systemMongoBinaryPath = "C:\\Program Files\\MongoDB\\Server\\8.2\\bin\\mongod.exe";
const hasSystemMongoBinary = fs.existsSync(systemMongoBinaryPath);
let localMongodProcess = null;
let mongoServer = null;

const serviceMap = {
  'Electrical': 'Electrical',
  'Plumbing': 'Plumbing',
  'Cleaning': 'Cleaning',
  'Painting': 'Painting',
  'Carpentry': 'Carpentry',
  'AC Repair': 'Appliance Repair',
  'Tiling': 'Appliance Repair',
  'Roofing': 'Appliance Repair',
};

const importWorkers = async () => {
  try {
    if (mongoose.connection.readyState !== 1) {
      throw new Error('MongoDB connection is not ready (readyState: ' + mongoose.connection.readyState + ')');
    }

    // ✅ دايماً امسح وابدأ من أول عشان الـ email format يتطبق صح
    await User.deleteMany({ role: 'worker' });
    await Worker.deleteMany({});

    const csvPath = path.join(__dirname, '..', '4_5769485257262768691.csv');
    if (!fs.existsSync(csvPath)) {
      console.error('❌ CSV file not found at:', csvPath);
      return;
    }

    const raw = fs.readFileSync(csvPath, 'utf8');
    const rows = parse(raw, { columns: true, skip_empty_lines: true });
    console.log(`📄 CSV has ${rows.length} technicians, seeding...`);

    const users = [];
    const workerDocs = [];

    rows.forEach((row, i) => {
      const userId = new mongoose.Types.ObjectId();
      const techId = row.technician_id?.trim() || `TECH-${i}`;

      users.push({
        _id: userId,
        name: `${row.name.trim()} ${i}`,
        // ✅ email فيه technician_id عشان الـ matching يشتغل
        email: `worker_${techId}_${i}@mongez.com`,
        password: 'password123',
        confirmPassword: 'password123',
        role: 'worker',
        location: row.area?.trim() || 'Cairo',
      });

      workerDocs.push({
        user: userId,
        services: [serviceMap[row.service_type?.trim()] || row.service_type?.trim()],
        location: row.area?.trim() || 'Cairo',
        pricePerService: parseFloat(row.price_per_hour_egp) || 200,
        experienceYears: parseInt(row.years_experience) || 1,
        rating: parseFloat(row.rating) || 4.0,
        totalReviews: parseInt(row.completed_jobs) || 0,
        bio: row.description?.trim() || '',
        isApproved: true,
        availability: [{ day: 'Everyday', from: '08:00', to: '22:00' }],
      });
    });

    await User.insertMany(users, { validateBeforeSave: false });
    await Worker.insertMany(workerDocs);
    console.log(`✅ Done! ${rows.length} workers seeded from CSV.`);

  } catch (err) {
    console.error('Seeding error:', err.message || err);
  }
};

const startSystemMongod = async () => {
  if (!hasSystemMongoBinary) {
    throw new Error("Local mongod binary not found.");
  }

  if (localMongodProcess && !localMongodProcess.killed) {
    return;
  }

  const dbPath = path.join(__dirname, "data", "db");
  if (!fs.existsSync(dbPath)) {
    fs.mkdirSync(dbPath, { recursive: true });
  }

  localMongodProcess = spawn(systemMongoBinaryPath, [
    "--dbpath", dbPath,
    "--bind_ip", "127.0.0.1",
    "--port", "27017",
    "--quiet",
  ]);

  return new Promise((resolve, reject) => {
    const timeout = setTimeout(() => {
      reject(new Error("Local mongod start timed out"));
    }, 20000);

    localMongodProcess.stdout.on("data", (chunk) => {
      const msg = chunk.toString();
      if (msg.includes("waiting for connections on port")) {
        clearTimeout(timeout);
        resolve();
      }
    });

    localMongodProcess.stderr.on("data", (chunk) => {
      const msg = chunk.toString();
      console.error("mongod stderr:", msg);
      if (msg.toLowerCase().includes("error")) {
        clearTimeout(timeout);
        reject(new Error(msg));
      }
    });

    localMongodProcess.on("exit", (code) => {
      if (code !== 0) {
        clearTimeout(timeout);
        reject(new Error(`mongod exited ${code}`));
      }
    });
  });
};

const atlasPassword = process.env.DATABASE_PASSWORD?.trim();
const hasAtlasPassword = atlasPassword && atlasPassword !== "CHANGE_ME" && atlasPassword !== "";
const atlasUri = hasAtlasPassword
  ? process.env.DATABASE?.trim().replace("<PASSWORD>", atlasPassword)
  : null;
const localUri = process.env.DATABASE_LOCAL?.trim();

const connectDB = async () => {
  const primaryUri = atlasUri || localUri;

  if (!primaryUri) {
    throw new Error("No database URI configured. Set DATABASE_LOCAL or Atlas credentials.");
  }

  try {
    await mongoose.connect(primaryUri, {
      serverSelectionTimeoutMS: 5000,
      socketTimeoutMS: 45000,
    });
    console.log(`DB connected successfully (${primaryUri === localUri ? "local" : "atlas"})`);
    return;
  } catch (err) {
    console.error("DB connection failed on primary URI:", err.message || err);

    if (primaryUri !== localUri && localUri) {
      try {
        console.log("Trying local database fallback...");
        await mongoose.connect(localUri, {
          serverSelectionTimeoutMS: 5000,
          socketTimeoutMS: 45000,
        });
        console.log("DB connected successfully (local)");
        return;
      } catch (localErr) {
        console.error("Local DB connection failed:", localErr.message || localErr);
      }
    }

    if (process.env.NODE_ENV !== "production") {
      console.warn("Falling back to in-memory MongoDB for development.");
      if (hasSystemMongoBinary) {
        try {
          console.log("Starting local mongod process using binary:", systemMongoBinaryPath);
          await startSystemMongod();
          await mongoose.connect(localUri, {
            serverSelectionTimeoutMS: 5000,
            socketTimeoutMS: 45000,
          });
          console.log("DB connected successfully (local mongod process)");
          return;
        } catch (mongodErr) {
          console.error("Local mongod process failed:", mongodErr.message || mongodErr);
        }
      }

      const mongoServerOptions = {};
      if (hasSystemMongoBinary) {
        console.log("Using local mongod binary for in-memory fallback:", systemMongoBinaryPath);
        mongoServerOptions.binary = { systemBinary: systemMongoBinaryPath };
      }
      mongoServer = await MongoMemoryServer.create(mongoServerOptions);
      const memoryUri = mongoServer.getUri();
      console.log("MongoMemoryServer started at:", memoryUri);
      global.mongoMemoryServerInstance = mongoServer;

      await mongoose.connect(memoryUri, {
        serverSelectionTimeoutMS: 5000,
        socketTimeoutMS: 45000,
      });
      console.log("DB connected successfully (in-memory)");
      return;
    }

    throw err;
  }
};

connectDB().then(async () => {
  if (mongoose.connection.readyState !== 1) {
    console.log('Waiting for MongoDB connection to be ready...');
    await new Promise((resolve) => {
      const checkReady = setInterval(() => {
        if (mongoose.connection.readyState === 1) {
          clearInterval(checkReady);
          resolve();
        }
      }, 100);
      setTimeout(() => clearInterval(checkReady), 30000);
    });
  }

  await importWorkers();

  try {
    const workerCount = await require("./models/Worker").countDocuments({});
    const approvedCount = await require("./models/Worker").countDocuments({ isApproved: true });
    console.log(`[DEBUG] Workers in DB after seeding: all=${workerCount}, approved=${approvedCount}`);
  } catch (e) {
    // ignore
  }
}).catch((err) => {
  console.error("DB connection error:", err);
});

const port = process.env.PORT || 3000;
const server = app.listen(port, () => {
  console.log(`App running on port ${port}...`);
});