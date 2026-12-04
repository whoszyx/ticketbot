export const COLORS = {
  background: '#080808',
  primary: '#7770D9',
  secondary: '#343B83',
  accent: '#A7A2FF',
  text: '#FFFFFF',
  muted: '#85859B',
  border: '#29283E',
  silver: '#D8D8E2'
};

export const DEFAULTS = {
  prefix: process.env.DEFAULT_PREFIX || '!',
  ticket_category_channel: null,
  support_role_id: null,
  staff_role_id: null,
  log_channel_id: null,
  transcript_channel_id: null,
  max_open_tickets: 3,
  auto_close_hours: 0,
  inactive_hours: 0,
  dm_on_close: true,
  delete_on_close: false,
  rating_enabled: true
};

export const PRIORITIES = {
  low: { label: 'Low', color: 0x6b7280 },
  normal: { label: 'Normal', color: 0x7770D9 },
  high: { label: 'High', color: 0xf59e0b },
  urgent: { label: 'Urgent', color: 0xef4444 }
};