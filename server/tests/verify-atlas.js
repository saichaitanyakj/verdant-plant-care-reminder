import 'dotenv/config';
import dns from 'node:dns';
dns.setDefaultResultOrder('ipv4first');
import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import Plant from '../models/Plant.js';
import Reminder from '../models/Reminder.js';
import CareLog from '../models/CareLog.js';

async function verify() {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    console.error('MONGODB_URI is not set in server/.env');
    process.exit(1);
  }

  const maskedUri = uri.replace(/:([^:@]+)@/, ':****@');
  console.log('Connecting to:', maskedUri);

  if (uri.includes('<username>') || uri.includes('<password>') || uri.includes('<db_username>') || uri.includes('<db_password>') || uri.includes('xxxxxxx')) {
    console.log('NOTE: MONGODB_URI in server/.env still contains placeholder values (<db_username> or <db_password>).');
    console.log('Please enter your database username and password in server/.env and run this again.');
    process.exit(0);
  }

  let testUser = null;
  let testPlant = null;
  let testReminder = null;
  let testCareLog = null;

  try {
    await mongoose.connect(uri, { family: 4 });
    console.log('✅ Connected to MongoDB Atlas successfully! Database:', mongoose.connection.name);

    // 1. Test User Registration & Login
    const testEmail = `atlas_test_${Date.now()}@example.com`;
    const rawPassword = 'Password123!';
    const hashedPassword = await bcrypt.hash(rawPassword, 12);
    testUser = await User.create({ name: 'Atlas Test User', email: testEmail, password: hashedPassword });
    console.log('✅ Test user registered successfully:', testUser._id);

    const foundUser = await User.findOne({ email: testEmail }).select('+password');
    const validPassword = await bcrypt.compare(rawPassword, foundUser.password);
    if (!validPassword) throw new Error('Password comparison failed');
    const token = jwt.sign({ sub: testUser._id }, process.env.JWT_SECRET, { expiresIn: '1h' });
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    if (decoded.sub !== testUser._id.toString()) throw new Error('JWT verification failed');
    console.log('✅ User login and JWT authentication verified successfully.');

    // 2. Test Plant CRUD
    testPlant = await Plant.create({
      user: testUser._id,
      name: 'Monstera Deliciosa (Atlas Test)',
      category: 'Indoor Plants',
      wateringFrequencyDays: 7,
      nextWateringDate: new Date(Date.now() + 7 * 86400000),
    });
    console.log('✅ Plant created successfully:', testPlant._id);

    // 3. Test Reminder creation
    testReminder = await Reminder.create({
      user: testUser._id,
      plant: testPlant._id,
      activity: 'Watering',
      title: 'Watering Monstera (Atlas Test)',
      scheduledAt: new Date(),
      repeatFrequency: 'weekly',
    });
    console.log('✅ Reminder created successfully:', testReminder._id);

    // 4. Test CareLog creation
    testCareLog = await CareLog.create({
      user: testUser._id,
      plant: testPlant._id,
      reminder: testReminder._id,
      plantName: testPlant.name,
      activity: 'Watering',
      title: testReminder.title,
    });
    console.log('✅ CareLog created successfully:', testCareLog._id);

    console.log('🎉 All Atlas end-to-end database checks passed successfully!');
  } catch (err) {
    const safeMsg = (err.message || '').replace(/:([^:@]+)@/, ':****@');
    console.error('❌ Connection or verification failed:', safeMsg);
    process.exitCode = 1;
  } finally {
    // Strictly clean up ONLY the test records created above
    if (testCareLog?._id) await CareLog.deleteOne({ _id: testCareLog._id }).catch(() => {});
    if (testReminder?._id) await Reminder.deleteOne({ _id: testReminder._id }).catch(() => {});
    if (testPlant?._id) await Plant.deleteOne({ _id: testPlant._id }).catch(() => {});
    if (testUser?._id) await User.deleteOne({ _id: testUser._id }).catch(() => {});
    console.log('✅ Test record cleanup completed (only test records removed).');
    await mongoose.disconnect().catch(() => {});
  }
}

verify();
