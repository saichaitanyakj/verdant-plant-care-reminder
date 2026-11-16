import { Router } from 'express';
import Plant from '../models/Plant.js';
import Reminder from '../models/Reminder.js';
import CareLog from '../models/CareLog.js';
import { asyncHandler } from '../utils/asyncHandler.js';

const router = Router();
const startOfDay = (date) => new Date(date.getFullYear(), date.getMonth(), date.getDate());
const dayKey = (date) => date.toLocaleDateString('en-CA');

router.get('/', asyncHandler(async (req, res) => {
  const user = req.user._id;
  const now = new Date();
  const todayStart = startOfDay(now);
  const tomorrow = new Date(todayStart);
  tomorrow.setDate(tomorrow.getDate() + 1);
  const weekStart = new Date(todayStart);
  weekStart.setDate(weekStart.getDate() - 6);
  const monthStart = new Date(now.getFullYear(), now.getMonth() - 5, 1);
  const [plants, reminders, allActiveReminders, completedTasks, recentActivity, weeklyLogs, monthlyLogs] = await Promise.all([
    Plant.find({ user }).sort({ name: 1 }),
    Reminder.find({ user, status: { $in: ['upcoming', 'overdue'] }, scheduledAt: { $gte: todayStart } }).populate('plant', 'name image').sort({ scheduledAt: 1 }),
    Reminder.find({ user, status: { $in: ['upcoming', 'overdue'] } }).populate('plant', 'name image').sort({ scheduledAt: 1 }),
    CareLog.countDocuments({ user }),
    CareLog.find({ user }).sort({ completedAt: -1 }).limit(5),
    CareLog.find({ user, activity: 'Watering', completedAt: { $gte: weekStart } }).select('completedAt'),
    CareLog.find({ user, completedAt: { $gte: monthStart } }).select('completedAt activity'),
  ]);
  const wateringToday = plants.filter((plant) => plant.nextWateringDate && plant.nextWateringDate >= todayStart && plant.nextWateringDate < tomorrow).length;
  const week = Array.from({ length: 7 }, (_, index) => {
    const date = new Date(weekStart);
    date.setDate(date.getDate() + index);
    return { day: date.toLocaleDateString('en-US', { weekday: 'short' }), date: dayKey(date), count: weeklyLogs.filter((log) => dayKey(new Date(log.completedAt)) === dayKey(date)).length };
  });
  const monthChart = Array.from({ length: 6 }, (_, index) => {
    const date = new Date(now.getFullYear(), now.getMonth() - 5 + index, 1);
    return { month: date.toLocaleDateString('en-US', { month: 'short' }), count: monthlyLogs.filter((log) => {
      const completed = new Date(log.completedAt);
      return completed.getFullYear() === date.getFullYear() && completed.getMonth() === date.getMonth();
    }).length };
  });
  const todayTasks = reminders.filter((item) => item.status === 'overdue' || item.scheduledAt < tomorrow);
  const upcomingTasks = reminders.filter((item) => item.status === 'upcoming' && item.scheduledAt >= tomorrow);
  const doneRecent = await CareLog.countDocuments({ user, completedAt: { $gte: new Date(now.getTime() - 30 * 86400000) } });
  const totalActive = allActiveReminders.length;
  const completionRate = (doneRecent + totalActive) ? Math.round((doneRecent / (doneRecent + totalActive)) * 100) : 0;
  res.json({
    stats: { totalPlants: plants.length, wateringToday, upcomingReminders: upcomingTasks.length, completedTasks, overdueTasks: allActiveReminders.filter((item) => item.status === 'overdue').length },
    todayTasks,
    upcoming: upcomingTasks.slice(0, 6),
    recentActivity,
    charts: { weeklyWatering: week, monthlyCare: monthChart, completion: [{ name: 'Completed', value: completionRate }, { name: 'To do', value: 100 - completionRate }] },
  });
}));

export default router;
