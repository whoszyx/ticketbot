import fs from 'node:fs/promises';
import path from 'node:path';
import { TicketRepository } from '../../database/repositories/TicketRepository.js';
import { CategoryRepository } from '../../database/repositories/CategoryRepository.js';
import { db } from '../../database/database.js';
import { now } from '../../utils/time.js';
import { buildHTML } from './HTMLGenerator.js';
import { buildTXT } from './TXTGenerator.js';

export const TranscriptManager = {
  async generate(guild, ticket, format = 'html') {
    const messages = TicketRepository.getMessages(ticket.id);
    const category = ticket.category_id ? CategoryRepository.get(ticket.category_id) : null;
    const creator = await guild.client.users.fetch(ticket.user_id).catch(() => null);
    const staff = ticket.claimed_by ? await guild.client.users.fetch(ticket.claimed_by).catch(() => null) : null;

    const meta = {
      creator: creator ? creator.tag : ticket.user_id,
      staff: staff ? staff.tag : null,
      category: category?.name || null
    };

    const content =
      format === 'txt'
        ? buildTXT({ guild, ticket, messages, meta })
        : buildHTML({ guild, ticket, messages, meta });

    const filename = `ticket-${ticket.number}-${ticket.id}.${format}`;
    const filePath = path.join('storage', 'transcripts', filename);
    await fs.writeFile(filePath, content, 'utf8');

    db.prepare(
      `INSERT INTO ticket_transcripts (ticket_id, file_path, format, created_at) VALUES (?, ?, ?, ?)`
    ).run(ticket.id, filePath, format, now());

    return filePath;
  }
};