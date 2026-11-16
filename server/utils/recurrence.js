export function nextOccurrence(from, frequency, customDays = 1) {
  const next = new Date(from);
  const day = next.getDate();
  if (frequency === 'daily') next.setDate(day + 1);
  else if (frequency === 'every-2-days') next.setDate(day + 2);
  else if (frequency === 'weekly') next.setDate(day + 7);
  else if (frequency === 'every-2-weeks') next.setDate(day + 14);
  else if (frequency === 'custom') next.setDate(day + Number(customDays || 1));
  else if (frequency === 'monthly') {
    const month = next.getMonth() + 1;
    next.setDate(1);
    next.setMonth(month);
    const lastDay = new Date(next.getFullYear(), next.getMonth() + 1, 0).getDate();
    next.setDate(Math.min(day, lastDay));
  }
  return next;
}
