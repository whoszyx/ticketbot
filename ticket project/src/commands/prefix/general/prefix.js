import { GuildRepository } from '../../../database/repositories/GuildRepository.js';
import { err, ok } from '../../../utils/embeds.js';
import { isAdmin } from '../../../utils/permissions.js';

export default {
  name: 'prefix',
  async execute(message, args) {
    if (!isAdmin(message.member))
      return message.reply({ embeds: [err('Admin only.')] });
    const newPrefix = args[0];
    if (!newPrefix || newPrefix.length > 3)
      return message.reply({ embeds: [err('Provide a prefix of 1-3 characters.')] });
    GuildRepository.setPrefix(message.guild.id, newPrefix);
    message.reply({ embeds: [ok(`Prefix set to \`${newPrefix}\``)] });
  }
};