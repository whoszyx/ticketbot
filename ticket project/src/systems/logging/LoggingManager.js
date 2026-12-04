import { db } from '../../database/database.js';
import { now } from '../../utils/time.js';
import { GuildRepository } from '../../database/repositories/GuildRepository.js';
import { EmbedBuilder } from 'discord.js';
import { COLORS } from '../../config/defaults.js';

export const LoggingManager = {
  log(guild, action, ticket = null, actorId = null, details = '') {
    db.prepare(
      `INSERT INTO ticket_logs (guild_id, ticket_id, action, actor_id, details, created_at)
       VALUES (?, ?, ?, ?, ?, ?)`
    ).run(guild.id, ticket?.id ?? null, action, actorId, details, now());

    const s = GuildRepository.getSettings(guild.id);
    if (!s.log_channel_id) return;
    const ch = guild.channels.cache.get(s.log_channel_id);
    if (!ch?.isTextBased()) return;

    const embed = new EmbedBuilder()
      .setColor(COLORS.primary)
      .setTitle(`📋 ${action}`)
      .setDescription(details || '\u200b')
      .setTimestamp();
    if (ticket) embed.addFields({ name: 'Ticket', value: `#${ticket.number}`, inline: true });
    if (actorId) embed.addFields({ name: 'Actor', value: `<@${actorId}>`, inline: true });

    ch.send({ embeds: [embed] }).catch(() => {});
  }
};