import { format, subDays } from "date-fns";

export function calculateStreak(logs: any[]) {
  if (!logs || logs.length === 0) return 0;

  // Group logs by date and count successful prayers
  const prayersPerDay = logs.reduce((acc: Record<string, number>, log) => {
    if (log.status === 1) {
      acc[log.date] = (acc[log.date] || 0) + 1;
    }
    return acc;
  }, {});

  // A day only counts if all 5 prayers are completed
  const completedDates = Object.keys(prayersPerDay).filter(
    (date) => prayersPerDay[date] === 5
  ).sort((a, b) => b.localeCompare(a));

  if (completedDates.length === 0) return 0;

  let streak = 0;
  let currentDate = new Date();
  const todayStr = format(currentDate, "yyyy-MM-dd");
  const yesterdayStr = format(subDays(currentDate, 1), "yyyy-MM-dd");

  // Streak continues if today is completed OR if yesterday was completed (giving user time to finish today)
  if (!completedDates.includes(todayStr) && !completedDates.includes(yesterdayStr)) {
    return 0;
  }

  let checkDate = completedDates.includes(todayStr) ? currentDate : subDays(currentDate, 1);
  
  while (true) {
    const checkDateStr = format(checkDate, "yyyy-MM-dd");
    if (completedDates.includes(checkDateStr)) {
      streak++;
      checkDate = subDays(checkDate, 1);
    } else {
      break;
    }
  }

  return streak;
}
