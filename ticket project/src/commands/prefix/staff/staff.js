import { EmbedBuilder } from 'discord.js';
import { StatsRepository } from '../../../database/repositories/StatsRepository.js';
import { COLORS } from '../../../config/defaults.js';
import { formatDuration } from '../../../utils/time.js';
import { err } from '../../../utils/embeds.js';

export default {
  name: 'staff',
  async execute(message, args) {
    const sub = (args[0] || '').toLowerCase();
    if (sub === 'leaderboard') {
      const lb = StatsRepository.leaderboard(message.guild.id);
      if (!lb.length) return message.reply({ embeds: [err('No staff stats yet.')] });
      const e = new EmbedBuilder()
        .setColor(COLORS.primary)
        .setTitle('🏆 Staff Leaderboard')
        .setDescription(lb.map((r, i) => `**${i + 1}.** <@${r.staff_id}> — ${r.tickets_closed} closed / ${r.tickets_claimed} claimed`).join('\n'));
      return message.reply({ embeds: [e] });
    }
    if (sub === 'stats') {
      const target = message.mentions.users.first();
      if (!target) return message.reply({ embeds: [err('Mention a user.')] });
      const s = StatsRepository.staff(message.guild.id, target.id);
      const avg = s.response_count ? formatDuration(Math.floor(s.total_response_time / s.response_count)) : '—';
      const e = new EmbedBuilder()
        .setColor(COLORS.primary)
        .setTitle(`Staff Stats — ${target.username}`)
        .addFields(
          { name: 'Claimed', value: String(s.tickets_claimed), inline: true },
          { name: 'Closed', value: String(s.tickets_closed), inline: true },
          { name: 'Avg Response', value: avg, inline: true }
        );
      return message.reply({ embeds: [e] });
    }
    return message.reply({ embeds: [err('Use `staff leaderboard` or `staff stats @user`.')] });
  }
};