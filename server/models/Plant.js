import mongoose from 'mongoose';

const plantSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  name: { type: String, required: true, trim: true, maxlength: 100 },
  scientificName: { type: String, trim: true, default: '' },
  category: { type: String, enum: ['Indoor Plants', 'Outdoor Plants', 'Succulents', 'Flowering Plants', 'Herbs', 'Vegetables', 'Trees', 'Other'], default: 'Indoor Plants' },
  image: { type: String, default: '' },
  wateringFrequencyDays: { type: Number, min: 1, default: 7 },
  nextWateringDate: { type: Date },
  sunlight: { type: String, default: '' },
  soilType: { type: String, default: '' },
  fertilizingFrequency: { type: String, default: '' },
  plantedAt: { type: Date },
  description: { type: String, default: '' },
  notes: { type: String, default: '' },
  healthStatus: { type: String, enum: ['Thriving', 'Needs attention', 'Recovering'], default: 'Thriving' },
}, { timestamps: true });

export default mongoose.model('Plant', plantSchema);
