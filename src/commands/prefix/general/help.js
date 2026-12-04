import { EmbedBuilder } from 'discord.js';
import { COLORS } from '../../../config/defaults.js';
import { GuildRepository } from '../../../database/repositories/GuildRepository.js';

export default {
  name: 'help',
  async execute(message) {
    const prefix = GuildRepository.getPrefix(message.guild.id);
    const e = new EmbedBuilder()
      .setColor(COLORS.primary)
      .setTitle('🎫 Ticket Bot — Commands')
      .setDescription(`Prefix: \`${prefix}\``)
      .addFields(
        { name: 'General', value: `\`${prefix}ping\` \`${prefix}help\` \`${prefix}stats\` \`${prefix}prefix\`` },
        { name: 'Tickets', value: `\`${prefix}ticket close\` \`${prefix}ticket claim\` \`${prefix}ticket add @user\` \`${prefix}ticket rename <name>\` \`${prefix}ticket priority <level>\`` },
        { name: 'Staff', value: `\`${prefix}staff stats @user\` \`${prefix}staff leaderboard\`` },
        { name: 'User', value: `\`${prefix}mytickets\` \`${prefix}ticketstats\`` },
        { name: 'Admin', value: `\`${prefix}blacklist add @user reason\` \`${prefix}ticket maintenance\`` }
      )
      .setFooter({ text: 'Setup: use /setup' });
    message.reply({ embeds: [e] });
  }
};