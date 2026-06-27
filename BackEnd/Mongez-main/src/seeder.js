const mongoose = require('mongoose');
const dotenv = require('dotenv');
const User = require('./models/User');
const Worker = require('./models/Worker');

dotenv.config({ path: './config.env' });

const categories = ['Electrical', 'Plumbing', 'Cleaning', 'Painting', 'Carpentry', 'Appliance Repair'];

// مناطق متوافقة مع AI dataset
const areas = ['Maadi', 'Zamalek', 'Heliopolis', 'Nasr City', 'Dokki', 'Mohandessin', 'New Cairo', 'October', '6th of October'];

const firstNames = ['Ahmed', 'Mohamed', 'Omar', 'Karim', 'Hassan', 'Mona', 'Sara', 'Nada', 'Laila', 'Dina', 'Yassin', 'Tarek', 'Mahmoud', 'Khaled', 'Rami', 'Hana', 'Aya', 'Nour', 'Mariam', 'Youssef'];
const lastNames = ['Youssef', 'Ali', 'Hassan', 'Mahmoud', 'Ibrahim', 'Gamal', 'Mostafa', 'Awad', 'Adel', 'Hossam', 'Mabrouk', 'Fawzy', 'Zaki', 'Kamal', 'Amin', 'Bakr', 'Sami', 'Nasser', 'Sherif', 'Ragab'];

const importWorkers = async () => {
  try {
    await mongoose.connect(process.env.DATABASE_LOCAL || 'mongodb://localhost:27017/Mongez');
    console.log('DB connected');

    await User.deleteMany({ role: 'worker' });
    await Worker.deleteMany({});
    console.log('Old workers deleted');

    const users = [];
    const workers = [];

    for (let i = 0; i < 200; i++) {
      const firstName = firstNames[i % firstNames.length];
      const lastName = lastNames[Math.floor(i / firstNames.length) % lastNames.length];
      const fullName = `${firstName} ${lastName} ${i + 1}`;
      const area = areas[i % areas.length];
      const service = categories[i % categories.length];

      const user = new User({
        name: fullName,
        email: `worker${i + 1}@mongez.com`,
        password: 'password123',
        confirmPassword: 'password123',
        role: 'worker',
        location: area
      });
      users.push(user);

      workers.push({
        user: user._id,
        name: fullName,
        address: area,
        location: area,
        services: [service],
        pricePerService: Math.floor(Math.random() * 400) + 100,
        experienceYears: Math.floor(Math.random() * 15) + 1,
        ratingsAverage: parseFloat((Math.random() * (5 - 3.5) + 3.5).toFixed(1)),
        ratingsQuantity: Math.floor(Math.random() * 100) + 5,
        rating: parseFloat((Math.random() * (5 - 3.5) + 3.5).toFixed(1)),
        totalReviews: Math.floor(Math.random() * 100) + 5,
        isApproved: true,
        availability: [{ day: 'Everyday', from: '08:00', to: '22:00' }]
      });
    }

    await User.insertMany(users);
    await Worker.insertMany(workers);

    console.log('✅ Done! 200 workers seeded with AI-compatible areas.');
    process.exit();
  } catch (err) {
    console.error('❌ Error:', err.message);
    process.exit(1);
  }
};

importWorkers();