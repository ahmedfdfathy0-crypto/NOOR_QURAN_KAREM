export function percent(done: number, goal: number) {
  if (goal <= 0) return 0;
  return Math.min(100, Math.round((done / goal) * 100));
}

export function progressLabel(done: number, goal: number, unit: string) {
  return `${done} من ${goal} ${unit}`;
}
