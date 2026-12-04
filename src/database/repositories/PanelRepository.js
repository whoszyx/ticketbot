import { db } from '../database.js';
import { now } from '../../utils/time.js';

export const PanelRepository = {
  create(guildId, channelId, title, description) {
    const info = db
      .prepare(
        `INSERT INTO ticket_panels (guild_id, channel_id, title, description, created_at)
         VALUES (?, ?, ?, ?, ?)`
      )
      .run(guildId, channelId, title, description, now());
    return info.lastInsertRowid;
  },
  setMessage(panelId, messageId) {
    db.prepare(`UPDATE ticket_panels SET message_id = ? WHERE id = ?`).run(messageId, panelId);
  },
  getByChannel(channelId) {
    return db.prepare(`SELECT * FROM ticket_panels WHERE channel_id = ?`).get(channelId);
  },
  list(guildId) {
    return db.prepare(`SELECT * FROM ticket_panels WHERE guild_id = ?`).all(guildId);
  },
  remove(id) {
    db.prepare(`DELETE FROM ticket_panels WHERE id = ?`).run(id);
  }
};