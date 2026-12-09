export function completionPercent(complete: number, total: number): number | null {
  if (!Number.isFinite(complete) || !Number.isFinite(total) || total <= 0) return null;
  return Math.round(Math.max(0, Math.min(complete, total)) / total * 100);
}

export function recentHeartbeat(heartbeat?: string | null, now = Date.now()): boolean {
  if (!heartbeat) return false;
  const age = now - Date.parse(heartbeat);
  return Number.isFinite(age) && age >= -30000 && age <= 90000;
}
