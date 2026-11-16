import mongoose from 'mongoose';

const notificationSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  reminder: { type: mongoose.Schema.Types.ObjectId, ref: 'Reminder' },
  plant: { type: mongoose.Schema.Types.ObjectId, ref: 'Plant' },
  title: { type: String, required: true },
  message: { type: String, required: true },
  scheduledAt: { type: Date },
  notificationPreference: { type: String, enum: ['in-app', 'browser', 'both'], default: 'both' },
  dedupeKey: { type: String, unique: true, sparse: true },
  readAt: { type: Date },
}, { timestamps: true });

export default mongoose.model('Notification', notificationSchema);
