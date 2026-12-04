export function isValidId(id) {
  return typeof id === 'string' && /^\d{17,20}$/.test(id);
}
export function clamp(n, min, max) {
  return Math.min(Math.max(n, min), max);
}
export function sanitizeName(name) {
  return name.replace(/[^a-zA-Z0-9-]/g, '-').slice(0, 90).toLowerCase();
}