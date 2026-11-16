import { Router } from 'express';
import Reminder, { activities, frequencies } from '../models/Reminder.js';
import Plant from '../models/Plant.js';
import CareLog from '../models/CareLog.js';
import Notification from '../models/Notification.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { nextOccurrence } from '../utils/recurrence.js';

const router = Router();
const toDate = (date, time) => new Date(`${date}T${time || '09:00'}`);
const serializeFilter = (req) => {
  const filter = { user: req.user._id };
  if (req.query.activity && activities.includes(req.query.activity)) filter.activity = req.query.activity;
  if (req.query.status && ['upcoming', 'overdue', 'completed', 'cancelled'].includes(req.query.status)) filter.status = req.query.status;
  if (req.query.plant) filter.plant = req.query.plant;
  if (req.query.from || req.query.to) filter.scheduledAt = { ...(req.query.from ? { $gte: new Date(req.query.from) } : {}), ...(req.query.to ? { $lte: new Date(`${req.query.to}T23:59:59`) } : {}) };
  return filter;
};

router.get('/', asyncHandler(async (req, res) => {
  const { search = '' } = req.query;
  const filter = serializeFilter(req);
  const reminders = await Reminder.find(filter).populate('plant', 'name image category').sort({ scheduledAt: 1 });
  const filtered = search ? reminders.filter((reminder) => reminder.plant?.name.toLowerCase().includes(search.toLowerCase())) : reminders;
  res.json({ reminders: filtered });
}));

router.post('/', asyncHandler(async (req, res) => {
  const plant = await Plant.findOne({ _id: req.body.plant, user: req.user._id });
  if (!plant) return res.status(400).json({ message: 'Choose one of your plants.' });
  if (!activities.includes(req.body.activity) || !frequencies.includes(req.body.repeatFrequency || 'no-repeat')) return res.status(400).json({ message: 'Choose a valid activity and repeat frequency.' });
  const scheduledAt = req.body.scheduledAt ? new Date(req.body.scheduledAt) : toDate(req.body.date, req.body.time);
  if (Number.isNaN(scheduledAt.getTime())) return res.status(400).json({ message: 'Choose a valid reminder date and time.' });
  const reminder = await Reminder.create({ ...req.body, scheduledAt, user: req.user._id, title: req.body.title || `${req.body.activity} ${plant.name}` });
  res.status(201).json({ reminder: await reminder.populate('plant', 'name image category') });
}));

router.put('/:id', asyncHandler(async (req, res) => {
  const fields = ['plant', 'activity', 'title', 'description', 'scheduledAt', 'repeatFrequency', 'customIntervalDays', 'notificationPreference', 'notes'];
  const updates = Object.fromEntries(fields.filter((field) => req.body[field] !== undefined).map((field) => [field, req.body[field]]));
  if (updates.date) updates.scheduledAt = toDate(updates.date, updates.time);
  delete updates.date;
  delete updates.time;
  if (updates.plant && !(await Plant.exists({ _id: updates.plant, user: req.user._id }))) return res.status(400).json({ message: 'Choose one of your plants.' });
  const reminder = await Reminder.findOneAndUpdate({ _id: req.params.id, user: req.user._id, status: { $nin: ['completed', 'cancelled'] } }, updates, { new: true, runValidators: true }).populate('plant', 'name image category');
  if (!reminder) return res.status(404).json({ message: 'Reminder not found or no longer editable.' });
  res.json({ reminder });
}));

router.post('/:id/complete', asyncHandler(async (req, res) => {
  const reminder = await Reminder.findOne({ _id: req.params.id, user: req.user._id }).populate('plant', 'name wateringFrequencyDays');
  if (!reminder || ['cancelled', 'completed'].includes(reminder.status)) return res.status(404).json({ message: 'Reminder is not active.' });
  const completedAt = new Date();
  await CareLog.create({ user: req.user._id, plant: reminder.plant?._id, reminder: reminder._id, plantName: reminder.plant?.name || 'Plant', activity: reminder.activity, title: reminder.title, completedAt });
  if (reminder.repeatFrequency !== 'no-repeat') {
    let nextDate = nextOccurrence(reminder.scheduledAt, reminder.repeatFrequency, reminder.customIntervalDays);
    while (nextDate <= completedAt) nextDate = nextOccurrence(nextDate, reminder.repeatFrequency, reminder.customIntervalDays);
    reminder.scheduledAt = nextDate;
    reminder.status = 'upcoming';
    reminder.lastNotifiedAt = undefined;
  } else {
    reminder.status = 'completed';
  }
  await reminder.save();
  await Notification.updateMany({ reminder: reminder._id, user: req.user._id, readAt: null }, { readAt: completedAt });
  if (reminder.activity === 'Watering' && reminder.plant) {
    await Plant.updateOne({ _id: reminder.plant._id, user: req.user._id }, { nextWateringDate: new Date(completedAt.getTime() + reminder.plant.wateringFrequencyDays * 86400000) });
    const freq = Number(reminder.plant.wateringFrequencyDays) || 7;
    await Plant.updateOne({ _id: reminder.plant._id, user: req.user._id }, { nextWateringDate: new Date(completedAt.getTime() + freq * 86400000) });
  }
  res.json({ reminder });
}));

router.post('/:id/cancel', asyncHandler(async (req, res) => {
  const reminder = await Reminder.findOneAndUpdate({ _id: req.params.id, user: req.user._id, status: { $in: ['upcoming', 'overdue'] } }, { status: 'cancelled' }, { new: true });
  if (!reminder) return res.status(404).json({ message: 'Active reminder not found.' });
  res.json({ reminder });
}));

router.delete('/:id', asyncHandler(async (req, res) => {
  const reminder = await Reminder.findOneAndDelete({ _id: req.params.id, user: req.user._id });
  if (!reminder) return res.status(404).json({ message: 'Reminder not found.' });
  res.json({ message: 'Reminder deleted.' });
}));

export default router;
