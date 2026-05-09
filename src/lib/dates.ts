import { WeekDay } from '@/types';

export function formatDate(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getWeekStart(date: Date): Date {
  const d = new Date(date);
  const day = d.getDay();
  const diff = day === 0 ? -6 : 1 - day;
  d.setDate(d.getDate() + diff);
  d.setHours(0, 0, 0, 0);
  return d;
}

export function getWeekDays(weekStart: Date): WeekDay[] {
  const days: WeekDay[] = [];
  const dayNames = ['Дш', 'Сш', 'Чш', 'Пш', 'Ҷм', 'Шн', 'Яш'];
  const today = formatDate(new Date());

  for (let i = 0; i < 7; i++) {
    const d = new Date(weekStart);
    d.setDate(weekStart.getDate() + i);
    const dateStr = formatDate(d);
    days.push({
      date: dateStr,
      label: String(d.getDate()),
      dayName: dayNames[i],
      isToday: dateStr === today,
    });
  }
  return days;
}

export function navigateWeek(current: Date, dir: 'prev' | 'next'): Date {
  const d = new Date(current);
  d.setDate(d.getDate() + (dir === 'next' ? 7 : -7));
  return d;
}

export function formatWeekRange(weekStart: Date): string {
  const end = new Date(weekStart);
  end.setDate(end.getDate() + 6);
  const months = ['Янв', 'Фев', 'Мар', 'Апр', 'Май', 'Июн', 'Июл', 'Авг', 'Сен', 'Окт', 'Ноя', 'Дек'];
  if (weekStart.getMonth() === end.getMonth()) {
    return `${weekStart.getDate()} - ${end.getDate()} ${months[end.getMonth()]}`;
  }
  return `${weekStart.getDate()} ${months[weekStart.getMonth()]} - ${end.getDate()} ${months[end.getMonth()]}`;
}
