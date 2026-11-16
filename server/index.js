import 'dotenv/config';
import dns from 'node:dns';
dns.setDefaultResultOrder('ipv4first');
import express from 'express';
import mongoose from 'mongoose';
import cors from 'cors';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import authRoutes from './routes/auth.js';
import plantRoutes from './routes/plants.js';
import reminderRoutes from './routes/reminders.js';
import notificationRoutes from './routes/notifications.js';
import dashboardRoutes from './routes/dashboard.js';
import authenticate from './middleware/auth.js';
import { startReminderScheduler } from './services/reminderScheduler.js';

const app = express();
const port = process.env.PORT || 5000;
const directory = path.dirname(fileURLToPath(import.meta.url));

app.use(cors({ origin: process.env.CLIENT_ORIGIN || 'http://localhost:5173' }));
app.use(express.json({ limit: '1mb' }));
app.use('/uploads', express.static(path.join(directory, 'uploads')));
app.get('/api/health', (_req, res) => res.json({ status: 'ok' }));
app.use('/api/auth', authRoutes);
app.use('/api/plants', authenticate, plantRoutes);
app.use('/api/reminders', authenticate, reminderRoutes);
app.use('/api/notifications', authenticate, notificationRoutes);
app.use('/api/dashboard', authenticate, dashboardRoutes);
app.use((error, _req, res, _next) => {
  console.error(error);
  if (error.code === 'LIMIT_FILE_SIZE') return res.status(400).json({ message: 'Images must be 5 MB or smaller.' });
  if (error.code === 11000) return res.status(409).json({ message: 'This record already exists.' });
  if (error.name === 'ValidationError') return res.status(400).json({ message: Object.values(error.errors)[0].message });
  if (error.name === 'CastError') return res.status(400).json({ message: 'Invalid record identifier.' });
  res.status(500).json({ message: 'Something went wrong. Please try again.' });
});

if (!process.env.MONGODB_URI || !process.env.JWT_SECRET) {
  console.error('Set MONGODB_URI and JWT_SECRET in server/.env before starting the API.');
  process.exit(1);
}

mongoose.connect(process.env.MONGODB_URI, { family: 4 }).then(() => {
  console.log('Connected to MongoDB');
  app.listen(port, () => console.log(`Plant care API listening on http://localhost:${port}`));
  startReminderScheduler();
}).catch((error) => {
  const safeMsg = (error.message || '').replace(/:([^:@]+)@/, ':****@');
  console.error('Could not connect to MongoDB:', safeMsg);
  process.exit(1);
});
