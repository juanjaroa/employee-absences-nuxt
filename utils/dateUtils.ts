export function generateDates(year: number): string[] {
  const dates: string[] = [];
  const start = new Date(year, 0, 1);
  const end = new Date(year, 11, 31);

  for (let d = new Date(start); d <= end; d.setDate(d.getDate() + 1)) {
    dates.push(d.toISOString().slice(0, 10));
  }

  return dates;
}

export function datesBetween(startIso: string, endIso: string): string[] {
  const res: string[] = []
  const cur = new Date(startIso)
  const end = new Date(endIso)
  for (let d = new Date(cur); d <= end; d.setDate(d.getDate() + 1)) {
    res.push(new Date(d).toISOString().slice(0, 10))
  }
  return res
}

export function isWeekend(isoDate: string): boolean {
  const [year, month, day] = isoDate.split('-').map(Number);
  if (!year || !month || !day) return false;
  const d = new Date(Date.UTC(year, month - 1, day));
  const dayOfWeek = d.getUTCDay();
  return dayOfWeek === 0 || dayOfWeek === 6;
}