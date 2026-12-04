const ts = () => new Date().toISOString();
export const logger = {
  info: (m) => console.log(`[${ts()}] INFO  ${m}`),
  warn: (m) => console.warn(`[${ts()}] WARN  ${m}`),
  error: (m, e) => console.error(`[${ts()}] ERROR ${m}`, e ?? ''),
  success: (m) => console.log(`[${ts()}] OK    ${m}`)
};