import cron from 'node-cron';
import Reminder from '../models/Reminder.js';
import Notification from '../models/Notification.js';

export async function processDueReminders() {
  const now = new Date();
  const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const due = await Reminder.find({ status: { $in: ['upcoming', 'overdue'] }, scheduledAt: { $lte: now } }).populate('plant', 'name');
  for (const reminder of due) {
    const scheduledAt = reminder.scheduledAt;
    const dedupeKey = `${reminder._id}:${scheduledAt.getTime()}`;
    await Notification.updateOne({ dedupeKey }, { $setOnInsert: {
      user: reminder.user,
      reminder: reminder._id,
      plant: reminder.plant?._id,
      title: `${reminder.activity} reminder`,
      message: `${reminder.plant?.name || 'A plant'} is ready for ${reminder.activity.toLowerCase()}.`,
      scheduledAt,
      notificationPreference: reminder.notificationPreference,
      dedupeKey,
    } }, { upsert: true });
    reminder.status = scheduledAt < todayStart ? 'overdue' : 'upcoming';
    reminder.lastNotifiedAt = now;
    await reminder.save();
  }
  return due.length;
}

export function startReminderScheduler() {
  cron.schedule('* * * * *', () => processDueReminders().catch((error) => console.error('Reminder scheduler failed:', error)));
  processDueReminders().catch((error) => console.error('Initial reminder check failed:', error));
}
