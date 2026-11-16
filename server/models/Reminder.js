import mongoose from 'mongoose';

export const activities = ['Watering', 'Fertilizing', 'Pruning', 'Repotting', 'Cleaning Leaves', 'Soil Checking', 'Pest Inspection', 'Sunlight Checking', 'Custom Activity'];
export const frequencies = ['no-repeat', 'daily', 'every-2-days', 'weekly', 'every-2-weeks', 'monthly', 'custom'];

const reminderSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  plant: { type: mongoose.Schema.Types.ObjectId, ref: 'Plant', required: true },
  activity: { type: String, enum: activities, required: true },
  title: { type: String, required: true, trim: true, maxlength: 120 },
  description: { type: String, default: '' },
  scheduledAt: { type: Date, required: true, index: true },
  repeatFrequency: { type: String, enum: frequencies, default: 'no-repeat' },
  customIntervalDays: { type: Number, min: 1 },
  notificationPreference: { type: String, enum: ['in-app', 'browser', 'both'], default: 'both' },
  notes: { type: String, default: '' },
  status: { type: String, enum: ['upcoming', 'overdue', 'completed', 'cancelled'], default: 'upcoming', index: true },
  lastNotifiedAt: { type: Date },
}, { timestamps: true });

reminderSchema.index({ user: 1, scheduledAt: 1, status: 1 });
export default mongoose.model('Reminder', reminderSchema);
