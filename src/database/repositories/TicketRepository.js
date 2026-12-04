import { db, tx } from '../database.js';
import { now } from '../../utils/time.js';

const getByChannel = db.prepare(`SELECT * FROM tickets WHERE channel_id = ?`);
const getById = db.prepare(`SELECT * FROM tickets WHERE id = ?`);

export const TicketRepository = {
  nextNumber(guildId) {
    const row = db
      .prepare(`SELECT MAX(number) m FROM tickets WHERE guild_id = ?`)
      .get(guildId);
    return (row.m || 0) + 1;
  },
  create(data) {
    return tx(() => {
      const num = this.nextNumber(data.guild_id);
      const info = db
        .prepare(
          `INSERT INTO tickets (guild_id, channel_id, number, user_id, category_id, status, priority, reason, created_at, last_activity)
           VALUES (?, ?, ?, ?, ?, 'open', ?, ?, ?, ?)`
        )
        .run(
          data.guild_id,
          data.channel_id,
          num,
          data.user_id,
          data.category_id,
          data.priority || 'normal',
          data.reason || null,
          now(),
          now()
        );
      const id = info.lastInsertRowid;
      db.prepare(
        `INSERT INTO user_statistics (guild_id, user_id, tickets_opened) VALUES (?, ?, 1)
         ON CONFLICT(guild_id, user_id) DO UPDATE SET tickets_opened = tickets_opened + 1`
      ).run(data.guild_id, data.user_id);
      return getById.get(id);
    });
  },
  getByChannel(channelId) {
    return getByChannel.get(channelId);
  },
  getById(id) {
    return getById.get(id);
  },
  update(id, patch) {
    const keys = Object.keys(patch);
    if (!keys.length) return;
    const set = keys.map((k) => `${k} = ?`).join(', ');
    db.prepare(`UPDATE tickets SET ${set} WHERE id = ?`).run(
      ...keys.map((k) => patch[k]),
      id
    );
  },
  touch(channelId) {
    db.prepare(`UPDATE tickets SET last_activity = ? WHERE channel_id = ?`).run(
      now(),
      channelId
    );
  },
  addMember(ticketId, userId) {
    db.prepare(
      `INSERT OR IGNORE INTO ticket_members (ticket_id, user_id, added_at) VALUES (?, ?, ?)`
    ).run(ticketId, userId, now());
  },
  removeMember(ticketId, userId) {
    db.prepare(`DELETE FROM ticket_members WHERE ticket_id = ? AND user_id = ?`).run(
      ticketId,
      userId
    );
  },
  countOpen(guildId, userId = null) {
    if (userId) {
      return db
        .prepare(
          `SELECT COUNT(*) c FROM tickets WHERE guild_id = ? AND user_id = ? AND status = 'open'`
        )
        .get(guildId, userId).c;
    }
    return db
      .prepare(`SELECT COUNT(*) c FROM tickets WHERE guild_id = ? AND status = 'open'`)
      .get(guildId).c;
  },
  listUser(guildId, userId) {
    return db
      .prepare(
        `SELECT * FROM tickets WHERE guild_id = ? AND user_id = ? ORDER BY created_at DESC`
      )
      .all(guildId, userId);
  },
  listGuild(guildId, status = null) {
    if (status) {
      return db
        .prepare(`SELECT * FROM tickets WHERE guild_id = ? AND status = ? ORDER BY created_at DESC`)
        .all(guildId, status);
    }
    return db
      .prepare(`SELECT * FROM tickets WHERE guild_id = ? ORDER BY created_at DESC`)
      .all(guildId);
  },
  recordMessage(ticketId, msg) {
    db.prepare(
      `INSERT INTO ticket_messages (ticket_id, author_id, author_tag, author_avatar, content, attachments, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?)`
    ).run(
      ticketId,
      msg.author.id,
      msg.author.tag || msg.author.username,
      msg.author.displayAvatarURL?.({ extension: 'png' }) || null,
      msg.content || '',
      JSON.stringify(
        msg.attachments?.map((a) => ({ url: a.url, name: a.name })) || []
      ),
      Math.floor(msg.createdTimestamp / 1000)
    );
  },
  getMessages(ticketId) {
    return db
      .prepare(`SELECT * FROM ticket_messages WHERE ticket_id = ? ORDER BY created_at ASC`)
      .all(ticketId);
  },
  recordClaim(ticketId, staffId) {
    db.prepare(
      `INSERT INTO ticket_claims (ticket_id, staff_id, claimed_at) VALUES (?, ?, ?)`
    ).run(ticketId, staffId, now());
  },
  closeClaim(ticketId) {
    db.prepare(
      `UPDATE ticket_claims SET unclaimed_at = ? WHERE ticket_id = ? AND unclaimed_at IS NULL`
    ).run(now(), ticketId);
  },
  addNote(ticketId, authorId, note) {
    db.prepare(
      `INSERT INTO ticket_notes (ticket_id, author_id, note, created_at) VALUES (?, ?, ?, ?)`
    ).run(ticketId, authorId, note, now());
  }
};