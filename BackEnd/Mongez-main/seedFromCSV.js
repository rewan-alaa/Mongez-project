const mongoose = require('mongoose');
const dotenv = require('dotenv');
const path = require('path');
const fs = require('fs');
const { parse } = require('csv-parse/sync');
const User = require('./src/models/User');
const Worker = require('./src/models/Worker');
dotenv.config({ path: './src/config.env' });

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

const run = async () => {
  await mongoose.connect(process.env.DATABASE_LOCAL || 'mongodb://localhost:27017/Mongez');
  console.log('✅ DB Connected');

  await User.deleteMany({ role: 'worker' });
  await Worker.deleteMany({});
  console.log('🗑️  Old workers deleted');

  const csvPath = path.join(__dirname, '4_5769485257262768691.csv');
  const raw = fs.readFileSync(csvPath, 'utf8');
  const rows = parse(raw, { columns: true, skip_empty_lines: true });

  console.log(`📄 CSV has ${rows.length} technicians`);

  const users = [];
  const workerDocs = [];

  rows.forEach((row, i) => {
    const userId = new mongoose.Types.ObjectId();
    const techId = row.technician_id?.trim() || `TECH-${i}`;

    users.push({
      _id: userId,
      name: `${row.name.trim()} ${i}`,
      // ✅ الـ email فيه الـ technician_id عشان الـ backend يعرف يمatch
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
      isApproved: row.is_available === '1' || row.is_available === 1,
      availability: [{ day: 'Everyday', from: '08:00', to: '22:00' }],
    });
  });

  await User.insertMany(users, { validateBeforeSave: false });
  await Worker.insertMany(workerDocs);

  console.log(`✅ Done! ${rows.length} workers seeded from CSV.`);
  process.exit(0);
};

run().catch(err => {
  console.error('❌ Error:', err.message);
  process.exit(1);
});