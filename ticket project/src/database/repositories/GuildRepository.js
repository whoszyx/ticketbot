import { db } from '../database.js';
import { DEFAULTS } from '../../config/defaults.js';
import { now } from '../../utils/time.js';

const ensureStmt = db.prepare(
  `INSERT OR IGNORE INTO guilds (guild_id, prefix, created_at) VALUES (?, ?, ?)`
);
const ensureSettings = db.prepare(
  `INSERT OR IGNORE INTO guild_settings (guild_id) VALUES (?)`
);
const getStmt = db.prepare(`SELECT * FROM guild_settings WHERE guild_id = ?`);
const getGuildStmt = db.prepare(`SELECT * FROM guilds WHERE guild_id = ?`);

export const GuildRepository = {
  ensure(guildId) {
    ensureStmt.run(guildId, DEFAULTS.prefix, now());
    ensureSettings.run(guildId);
    return getStmt.get(guildId);
  },
  getSettings(guildId) {
    this.ensure(guildId);
    return getStmt.get(guildId);
  },
  getGuild(guildId) {
    this.ensure(guildId);
    return getGuildStmt.get(guildId);
  },
  getPrefix(guildId) {
    return this.getGuild(guildId).prefix;
  },
  setPrefix(guildId, prefix) {
    db.prepare(`UPDATE guilds SET prefix = ? WHERE guild_id = ?`).run(prefix, guildId);
  },
  updateSettings(guildId, patch) {
    const keys = Object.keys(patch);
    if (!keys.length) return;
    const set = keys.map((k) => `${k} = ?`).join(', ');
    db.prepare(`UPDATE guild_settings SET ${set} WHERE guild_id = ?`).run(
      ...keys.map((k) => patch[k]),
      guildId
    );
  },
  reset(guildId) {
    db.prepare(`DELETE FROM guild_settings WHERE guild_id = ?`).run(guildId);
    this.ensureSettings.run(guildId);
  }
};