import { db } from '../database.js';

const listStmt = db.prepare(
  `SELECT * FROM ticket_categories WHERE guild_id = ? ORDER BY position ASC, id ASC`
);
const getStmt = db.prepare(`SELECT * FROM ticket_categories WHERE id = ?`);
const insertStmt = db.prepare(
  `INSERT INTO ticket_categories (guild_id, name, emoji, description, discord_category_id, support_role_id, max_open, welcome_message, priority, position)
   VALUES (@guild_id, @name, @emoji, @description, @discord_category_id, @support_role_id, @max_open, @welcome_message, @priority, @position)`
);

export const CategoryRepository = {
  list(guildId) {
    return listStmt.all(guildId);
  },
  get(id) {
    return getStmt.get(id);
  },
  create(data) {
    const pos = db
      .prepare(`SELECT COUNT(*) c FROM ticket_categories WHERE guild_id = ?`)
      .get(data.guild_id).c;
    const info = insertStmt.run({
      guild_id: data.guild_id,
      name: data.name,
      emoji: data.emoji || '🎫',
      description: data.description || '',
      discord_category_id: data.discord_category_id || null,
      support_role_id: data.support_role_id || null,
      max_open: data.max_open ?? 3,
      welcome_message: data.welcome_message || '',
      priority: data.priority || 'normal',
      position: pos
    });
    return this.get(info.lastInsertRowid);
  },
  update(id, patch) {
    const keys = Object.keys(patch);
    if (!keys.length) return;
    const set = keys.map((k) => `${k} = ?`).join(', ');
    db.prepare(`UPDATE ticket_categories SET ${set} WHERE id = ?`).run(
      ...keys.map((k) => patch[k]),
      id
    );
  },
  remove(id) {
    db.prepare(`DELETE FROM ticket_categories WHERE id = ?`).run(id);
  }
};