import { TicketRepository } from '../database/repositories/TicketRepository.js';
import { db } from '../database/database.js';

export default {
  name: 'channelDelete',
  async execute(channel) {
    if (!channel.guild) return;
    const ticket = TicketRepository.getByChannel(channel.id);
    if (!ticket) return;
    if (!ticket.deleted_at) {
      db.prepare(`UPDATE tickets SET deleted_at = ? WHERE id = ?`).run(
        Math.floor(Date.now() / 1000),
        ticket.id
      );
    }
  }
};