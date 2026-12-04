import { EmbedBuilder } from 'discord.js';
import { StatsRepository } from '../../../database/repositories/StatsRepository.js';
import { COLORS } from '../../../config/defaults.js';

export default {
  name: 'stats',
  aliases: ['ticketstats'],
  async execute(message, args) {
    const gid = message.guild.id;
    const s = StatsRepository.guild(gid);
    const e = new EmbedBuilder()
      .setColor(COLORS.primary)
      .setTitle('📊 Ticket Statistics')
      .addFields(
        { name: 'Total', value: String(s.total), inline: true },
        { name: 'Open', value: String(s.open), inline: true },
        { name: 'Closed', value: String(s.closed), inline: true },
        { name: 'Claimed', value: String(s.claimed), inline: true },
        { name: 'Avg Rating', value: s.avgRating ? s.avgRating.toFixed(2) : '—', inline: true }
      );
    message.reply({ embeds: [e] });
  }
};