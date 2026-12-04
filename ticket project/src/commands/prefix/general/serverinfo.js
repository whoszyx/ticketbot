import { EmbedBuilder } from 'discord.js';
import { COLORS } from '../../../config/defaults.js';

export default {
  name: 'serverinfo',
  async execute(message) {
    const g = message.guild;
    const e = new EmbedBuilder()
      .setColor(COLORS.primary)
      .setTitle(g.name)
      .setThumbnail(g.iconURL())
      .addFields(
        { name: 'Members', value: String(g.memberCount), inline: true },
        { name: 'Owner', value: `<@${g.ownerId}>`, inline: true },
        { name: 'Created', value: g.createdAt.toUTCString(), inline: true }
      );
    message.reply({ embeds: [e] });
  }
};