import { mockLogs, mockTasks } from "@/src/mock/data";
import {
  CalendarCell,
  CalendarDay,
  CalendarMonthData,
  MonthOption,
  ReportStats,
  ReportSummary,
  TimelineLog,
} from "@/src/types/report";

const DAY_NAMES = ["日", "月", "火", "水", "木", "金", "土"];

const startOfDay = (date: Date) =>
  new Date(date.getFullYear(), date.getMonth(), date.getDate());

const isSameDay = (a: Date, b: Date) =>
  a.getFullYear() === b.getFullYear() &&
  a.getMonth() === b.getMonth() &&
  a.getDate() === b.getDate();

const startOfWeek = (date: Date) => {
  const base = startOfDay(date);
  const day = base.getDay();
  const diff = (day + 6) % 7;
  base.setDate(base.getDate() - diff);
  return base;
};

const startOfMonth = (date: Date) =>
  new Date(date.getFullYear(), date.getMonth(), 1);

const endOfMonth = (date: Date) =>
  new Date(date.getFullYear(), date.getMonth() + 1, 0);

const formatYearMonthLabel = (date: Date) =>
  `${date.getFullYear()}年${date.getMonth() + 1}月`;

const formatDateLabel = (date: Date) =>
  `${date.getMonth() + 1}/${date.getDate()} (${DAY_NAMES[date.getDay()]})`;

const formatMonthDayKey = (date: Date) =>
  `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;

const formatTime = (date: Date) =>
  `${String(date.getHours()).padStart(2, "0")}:${String(date.getMinutes()).padStart(2, "0")}`;

const formatWorkTime = (minutes: number) => {
  if (minutes < 60) {
    return `${minutes}分`;
  }

  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  return rest === 0 ? `${hours}時間` : `${hours}時間${rest}分`;
};

const percentageFromMinutes = (minutes: number, baseMinutes: number) => {
  if (baseMinutes <= 0) {
    return 0;
  }

  return Math.min(100, Math.round((minutes / baseMinutes) * 100));
};

const levelFromPercentage = (percentage: number) => {
  if (percentage <= 0) return 0;
  if (percentage < 20) return 1;
  if (percentage < 40) return 2;
  if (percentage < 60) return 3;
  if (percentage < 80) return 4;
  return 5;
};

const resolveTaskTitle = (taskId: string) =>
  mockTasks.find((task) => task.id === taskId)?.title ?? "タスク";

export const getReportSummaries = (): ReportSummary[] => {
  const today = startOfDay(new Date());
  const weekStart = startOfWeek(today);
  const monthStart = startOfMonth(today);

  const todayMinutes = mockLogs
    .filter((log) => isSameDay(new Date(log.createdAt), today))
    .reduce((sum, log) => sum + log.actualTime, 0);

  const weekMinutes = mockLogs
    .filter((log) => {
      const date = new Date(log.createdAt);
      return (
        date >= weekStart &&
        date < new Date(weekStart.getTime() + 7 * 24 * 60 * 60 * 1000)
      );
    })
    .reduce((sum, log) => sum + log.actualTime, 0);

  const monthMinutes = mockLogs
    .filter((log) => new Date(log.createdAt) >= monthStart)
    .reduce((sum, log) => sum + log.actualTime, 0);

  return [
    { label: "今日", percentage: percentageFromMinutes(todayMinutes, 150) },
    { label: "今週", percentage: percentageFromMinutes(weekMinutes, 600) },
    { label: "今月", percentage: percentageFromMinutes(monthMinutes, 2400) },
  ];
};

export const getReportStats = (): ReportStats => {
  return {
    totalWorkMinutes: mockLogs.reduce((sum, log) => sum + log.actualTime, 0),
    totalCompletedCount: mockLogs.length,
  };
};

export const getStreakDays = () => {
  const today = startOfDay(new Date());
  const logDays = new Set(
    mockLogs.map((log) => formatMonthDayKey(new Date(log.createdAt))),
  );
  let streak = 0;

  for (let offset = 0; offset < 365; offset += 1) {
    const current = new Date(today);
    current.setDate(today.getDate() - offset);
    const key = formatMonthDayKey(current);
    if (logDays.has(key)) {
      streak += 1;
    } else {
      break;
    }
  }

  return streak;
};

export const getContributionDays = (dayCount = 49): CalendarDay[] => {
  const today = startOfDay(new Date());
  return Array.from({ length: dayCount }, (_, index) => {
    const date = new Date(today);
    date.setDate(today.getDate() - (dayCount - 1 - index));
    const totalMinutes = mockLogs
      .filter((log) => isSameDay(new Date(log.createdAt), date))
      .reduce((sum, log) => sum + log.actualTime, 0);

    return {
      date: formatMonthDayKey(date),
      percentage: percentageFromMinutes(totalMinutes, 120),
      isToday: isSameDay(date, today),
    };
  });
};

export const getCalendarMonthOptions = (): MonthOption[] => {
  const current = new Date();
  const startYear = current.getFullYear() - 2;
  const endYear = current.getFullYear() + 2;
  const options: MonthOption[] = [];

  for (let year = startYear; year <= endYear; year += 1) {
    for (let month = 1; month <= 12; month += 1) {
      const date = new Date(year, month - 1, 1);
      options.push({
        year,
        month,
        label: formatYearMonthLabel(date),
      });
    }
  }

  return options;
};

export const getCalendarMonthData = (monthDate: Date): CalendarMonthData => {
  const start = startOfMonth(monthDate);
  const end = endOfMonth(monthDate);
  const prefixEmptyCount = start.getDay();
  const totalDays = end.getDate();
  const today = startOfDay(new Date());

  const byDate = new Map<string, number>();
  mockLogs.forEach((log) => {
    const date = new Date(log.createdAt);
    const key = formatMonthDayKey(date);
    byDate.set(key, (byDate.get(key) ?? 0) + log.actualTime);
  });

  const cells: CalendarCell[] = [];

  for (let index = 0; index < prefixEmptyCount; index += 1) {
    cells.push({
      date: null,
      day: null,
      percentage: 0,
      level: 0,
      isToday: false,
      isCurrentMonth: false,
    });
  }

  for (let day = 1; day <= totalDays; day += 1) {
    const date = new Date(start.getFullYear(), start.getMonth(), day);
    const key = formatMonthDayKey(date);
    const minutes = byDate.get(key) ?? 0;
    const percentage = percentageFromMinutes(minutes, 120);
    cells.push({
      date: key,
      day,
      percentage,
      level: levelFromPercentage(percentage),
      isToday: isSameDay(date, today),
      isCurrentMonth: true,
    });
  }

  const suffixEmptyCount = (7 - (cells.length % 7)) % 7;
  for (let index = 0; index < suffixEmptyCount; index += 1) {
    cells.push({
      date: null,
      day: null,
      percentage: 0,
      level: 0,
      isToday: false,
      isCurrentMonth: false,
    });
  }

  return {
    monthLabel: formatYearMonthLabel(start),
    year: start.getFullYear(),
    month: start.getMonth() + 1,
    weekdays: ["日", "月", "火", "水", "木", "金", "土"],
    cells,
  };
};

export const getTimelineLogs = (): TimelineLog[] => {
  return [...mockLogs]
    .sort(
      (a, b) =>
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
    )
    .map((log) => {
      const date = new Date(log.createdAt);
      return {
        id: log.id,
        dateLabel: formatDateLabel(date),
        timeLabel: formatTime(date),
        taskName: resolveTaskTitle(log.taskId),
        workTimeLabel: formatWorkTime(log.actualTime),
        comment: log.comment,
        dateKey: formatMonthDayKey(date),
      };
    });
};
