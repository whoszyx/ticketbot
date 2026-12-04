import { EmbedBuilder } from 'discord.js';
import { TicketRepository } from '../../../database/repositories/TicketRepository.js';
import { COLORS } from '../../../config/defaults.js';

export default {
  name: 'mytickets',
  async execute(message) {
    const list = TicketRepository.listUser(message.guild.id, message.author.id).slice(0, 10);
    const e = new EmbedBuilder()
      .setColor(COLORS.primary)
      .setTitle('🎫 Your Tickets')
      .setDescription(list.length ? list.map((t) => `#${t.number} — ${t.status} — <#${t.channel_id}>`).join('\n') : 'You have no tickets.');
    message.reply({ embeds: [e] });
  }
};