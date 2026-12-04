import { db } from '../database.js';
import { now } from '../../utils/time.js';

export const StatsRepository = {
  guild(guildId) {
    const total = db.prepare(`SELECT COUNT(*) c FROM tickets WHERE guild_id = ?`).get(guildId).c;
    const open = db.prepare(`SELECT COUNT(*) c FROM tickets WHERE guild_id = ? AND status = 'open'`).get(guildId).c;
    const closed = db.prepare(`SELECT COUNT(*) c FROM tickets WHERE guild_id = ? AND status = 'closed'`).get(guildId).c;
    const claimed = db.prepare(`SELECT COUNT(*) c FROM tickets WHERE guild_id = ? AND claimed_by IS NOT NULL`).get(guildId).c;
    const rating = db
      .prepare(
        `SELECT AVG(r.rating) a FROM ticket_ratings r JOIN tickets t ON t.id = r.ticket_id WHERE t.guild_id = ?`
      )
      .get(guildId).a;
    return { total, open, closed, claimed, avgRating: rating || 0 };
  },
  staff(guildId, staffId) {
    const row = db
      .prepare(`SELECT * FROM staff_statistics WHERE guild_id = ? AND staff_id = ?`)
      .get(guildId, staffId);
    return (
      row || {
        tickets_claimed: 0,
        tickets_closed: 0,
        total_response_time: 0,
        response_count: 0
      }
    );
  },
  leaderboard(guildId) {
    return db
      .prepare(
        `SELECT * FROM staff_statistics WHERE guild_id = ? ORDER BY tickets_closed DESC, tickets_claimed DESC LIMIT 10`
      )
      .all(guildId);
  },
  bumpStaff(guildId, staffId, field, delta = 1) {
    db.prepare(
      `INSERT INTO staff_statistics (guild_id, staff_id, ${field}) VALUES (?, ?, ?)
       ON CONFLICT(guild_id, staff_id) DO UPDATE SET ${field} = ${field} + ?`
    ).run(guildId, staffId, delta, delta);
  },
  bumpUser(guildId, userId, field, delta = 1) {
    db.prepare(
      `INSERT INTO user_statistics (guild_id, user_id, ${field}) VALUES (?, ?, ?)
       ON CONFLICT(guild_id, user_id) DO UPDATE SET ${field} = ${field} + ?`
    ).run(guildId, userId, delta, delta);
  },
  range(guildId, sinceTs) {
    return db
      .prepare(
        `SELECT COUNT(*) total,
                SUM(CASE WHEN status='closed' THEN 1 ELSE 0 END) closed
         FROM tickets WHERE guild_id = ? AND created_at >= ?`
      )
      .get(guildId, sinceTs);
  }
};