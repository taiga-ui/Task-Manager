export type ReportSummary = {
  label: string;
  percentage: number;
};

export type CalendarDay = {
  date: string;
  percentage: number;
  isToday: boolean;
};

export type CalendarCell = {
  date: string | null;
  day: number | null;
  percentage: number;
  level: number;
  isToday: boolean;
  isCurrentMonth: boolean;
};

export type CalendarMonthData = {
  monthLabel: string;
  year: number;
  month: number;
  weekdays: string[];
  cells: CalendarCell[];
};

export type MonthOption = {
  year: number;
  month: number;
  label: string;
};

export type ReportStats = {
  totalWorkMinutes: number;
  totalCompletedCount: number;
};

export type TimelineLog = {
  id: string;
  dateLabel: string;
  timeLabel: string;
  taskName: string;
  workTimeLabel: string;
  comment?: string;
  dateKey: string;
};
