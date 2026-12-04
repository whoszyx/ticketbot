export const now = () => Math.floor(Date.now() / 1000);
export function formatDuration(seconds) {
  if (seconds <= 0) return '0s';
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = seconds % 60;
  return [h && `${h}h`, m && `${m}m`, s && `${s}s`].filter(Boolean).join(' ');
}
export const formatDate = (unix) =>
  new Date(unix * 1000).toISOString().replace('T', ' ').slice(0, 16) + ' UTC';