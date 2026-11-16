import { Router } from 'express';
import multer from 'multer';
import path from 'node:path';
import { randomUUID } from 'node:crypto';
import { mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import Plant from '../models/Plant.js';
import Reminder from '../models/Reminder.js';
import CareLog from '../models/CareLog.js';
import { asyncHandler } from '../utils/asyncHandler.js';

const router = Router();
const uploadDirectory = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../uploads');
mkdirSync(uploadDirectory, { recursive: true });
const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, uploadDirectory),
  filename: (_req, file, cb) => cb(null, `${randomUUID()}${path.extname(file.originalname).toLowerCase()}`),
});
const upload = multer({ storage, limits: { fileSize: 5 *  1024 * 1024 }, fileFilter: (_req, file, cb) => {
  cb(null, /^image\/(jpeg|png|webp|gif)$/.test(file.mimetype));
} });
const dateAfterDays = (days) => new Date(Date.now() + days * 24 * 60 * 60 * 1000);

router.get('/', asyncHandler(async (req, res) => {
  const { search = '', category, sort = 'name' } = req.query;
  const filter = { user: req.user._id };
  if (search) filter.name = { $regex: search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), $options: 'i' };
  if (category && category !== 'All plants') filter.category = category;
  const sortField = sort === 'createdAt' ? 'createdAt' : 'name';
  const sortDirection = req.query.order === 'asc' ? 1 : (sort === 'createdAt' ? -1 : 1);
  const plants = await Plant.find(filter).sort({ [sortField]: sortDirection });
  res.json({ plants });
}));

router.post('/upload', upload.single('image'), (req, res) => {
  if (!req.file) return res.status(400).json({ message: 'Choose a JPG, PNG, GIF, or WebP image under 5 MB.' });
  res.status(201).json({ image: `/uploads/${req.file.filename}` });
});

router.post('/', asyncHandler(async (req, res) => {
  const plantData = { ...req.body, user: req.user._id };
  if (!plantData.nextWateringDate && plantData.wateringFrequencyDays) plantData.nextWateringDate = dateAfterDays(Number(plantData.wateringFrequencyDays));
  const plant = await Plant.create(plantData);
  res.status(201).json({ plant });
}));

router.get('/:id', asyncHandler(async (req, res) => {
  const plant = await Plant.findOne({ _id: req.params.id, user: req.user._id });
  if (!plant) return res.status(404).json({ message: 'Plant not found.' });
  const [reminders, history] = await Promise.all([
    Reminder.find({ plant: plant._id, user: req.user._id }).sort({ scheduledAt: 1 }).limit(12),
    CareLog.find({ plant: plant._id, user: req.user._id }).sort({ completedAt: -1 }).limit(12),
  ]);
  res.json({ plant, reminders, history });
}));

router.put('/:id', asyncHandler(async (req, res) => {
  const fields = ['name', 'scientificName', 'category', 'image', 'wateringFrequencyDays', 'nextWateringDate', 'sunlight', 'soilType', 'fertilizingFrequency', 'plantedAt', 'description', 'notes', 'healthStatus'];
  const updates = Object.fromEntries(fields.filter((field) => req.body[field] !== undefined).map((field) => [field, req.body[field]]));
  const plant = await Plant.findOneAndUpdate({ _id: req.params.id, user: req.user._id }, updates, { new: true, runValidators: true });
  if (!plant) return res.status(404).json({ message: 'Plant not found.' });
  res.json({ plant });
}));

router.delete('/:id', asyncHandler(async (req, res) => {
  const plant = await Plant.findOneAndDelete({ _id: req.params.id, user: req.user._id });
  if (!plant) return res.status(404).json({ message: 'Plant not found.' });
  await Promise.all([
    Reminder.updateMany({ plant: plant._id, user: req.user._id, status: { $in: ['upcoming', 'overdue'] } }, { status: 'cancelled' }),
  ]);
  res.json({ message: 'Plant deleted.' });
}));

export default router;
