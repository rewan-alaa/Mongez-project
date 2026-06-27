const mongoose = require('mongoose');

mongoose.connect('mongodb://127.0.0.1:52182/test').then(async () => {
  await mongoose.connection.db.dropDatabase();
  console.log('DB cleared!');
  process.exit(0);
}).catch(err => {
  console.log('Error:', err);
  process.exit(1);
});