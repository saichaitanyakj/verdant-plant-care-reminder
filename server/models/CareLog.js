import mongoose from 'mongoose';

const careLogSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  plant: { type: mongoose.Schema.Types.ObjectId, ref: 'Plant' },
  reminder: { type: mongoose.Schema.Types.ObjectId, ref: 'Reminder' },
  plantName: { type: String, required: true },
  activity: { type: String, required: true },
  title: { type: String, required: true },
  completedAt: { type: Date, default: Date.now },
}, { timestamps: true });

export default mongoose.model('CareLog', careLogSchema);
