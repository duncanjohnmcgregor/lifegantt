import { ZoomLevel } from '../types';

export const formatDate = (date: Date): string => {
  return date.toISOString().split('T')[0];
};

export const parseDate = (dateStr: string): Date => {
  return new Date(dateStr + 'T00:00:00');
};

export const addDays = (date: Date, days: number): Date => {
  const result = new Date(date);
  result.setDate(result.getDate() + days);
  return result;
};

export const addMonths = (date: Date, months: number): Date => {
  const result = new Date(date);
  result.setMonth(result.getMonth() + months);
  return result;
};

export const addYears = (date: Date, years: number): Date => {
  const result = new Date(date);
  result.setFullYear(result.getFullYear() + years);
  return result;
};

export const startOfMonth = (date: Date): Date => {
  return new Date(date.getFullYear(), date.getMonth(), 1);
};

export const startOfYear = (date: Date): Date => {
  return new Date(date.getFullYear(), 0, 1);
};

export const daysBetween = (start: Date, end: Date): number => {
  const msPerDay = 24 * 60 * 60 * 1000;
  return Math.round((end.getTime() - start.getTime()) / msPerDay);
};

export const getTimelineRange = (events: { startDate: string; endDate?: string }[]): { start: Date; end: Date } => {
  const today = new Date();

  if (events.length === 0) {
    // Default: 5 years ago to 5 years from now
    return {
      start: addYears(today, -5),
      end: addYears(today, 5),
    };
  }

  const dates = events.flatMap(e => [
    parseDate(e.startDate),
    e.endDate ? parseDate(e.endDate) : parseDate(e.startDate),
  ]);

  const minDate = new Date(Math.min(...dates.map(d => d.getTime())));
  const maxDate = new Date(Math.max(...dates.map(d => d.getTime())));

  // Add padding: 1 year before earliest, 2 years after latest
  return {
    start: addYears(startOfYear(minDate), -1),
    end: addYears(startOfYear(maxDate), 2),
  };
};

export const getPixelsPerDay = (zoomLevel: ZoomLevel): number => {
  switch (zoomLevel) {
    case 'week':
      return 20;
    case 'month':
      return 4;
    case 'year':
      return 1;
  }
};

export const getMonthName = (month: number, short = false): string => {
  const date = new Date(2000, month, 1);
  return date.toLocaleString('en-US', { month: short ? 'short' : 'long' });
};

export const isToday = (date: Date): boolean => {
  const today = new Date();
  return (
    date.getDate() === today.getDate() &&
    date.getMonth() === today.getMonth() &&
    date.getFullYear() === today.getFullYear()
  );
};

export const isFuture = (dateStr: string): boolean => {
  const date = parseDate(dateStr);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return date > today;
};
