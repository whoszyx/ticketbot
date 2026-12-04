import { BlacklistRepository } from '../../../database/repositories/BlacklistRepository.js';
import { err, ok } from '../../../utils/embeds.js';
import { isAdmin } from '../../../utils/permissions.js';

export default {
  name: 'blacklist',
  async execute(message, args) {
    if (!isAdmin(message.member)) return message.reply({ embeds: [err('Admin only.')] });
    const sub = (args[0] || '').toLowerCase();
    if (sub === 'add') {
      const target = message.mentions.users.first();
      if (!target) return message.reply({ embeds: [err('Mention a user.')] });
      const reason = args.slice(2).join(' ') || 'No reason';
      BlacklistRepository.add(message.guild.id, target.id, reason, message.author.id);
      return message.reply({ embeds: [ok(`Blacklisted <@${target.id}>.`)] });
    }
    if (sub === 'remove') {
      const target = message.mentions.users.first();
      if (!target) return message.reply({ embeds: [err('Mention a user.')] });
      BlacklistRepository.remove(message.guild.id, target.id);
      return message.reply({ embeds: [ok(`Unblacklisted <@${target.id}>.`)] });
    }
    if (sub === 'list') {
      const list = BlacklistRepository.list(message.guild.id);
      return message.reply(`**Blacklisted:**\n${list.map((b) => `<@${b.user_id}> — ${b.reason}`).join('\n') || 'None'}`);
    }
    return message.reply({ embeds: [err('Use `blacklist add/remove/list`.')] });
  }
};