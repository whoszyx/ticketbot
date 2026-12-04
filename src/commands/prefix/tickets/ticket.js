import { TicketRepository } from '../../../database/repositories/TicketRepository.js';
import { err, ok } from '../../../utils/embeds.js';
import { isStaff } from '../../../utils/permissions.js';
import { claimTicket, unclaimTicket } from '../../../systems/tickets/TicketClaimer.js';
import { promptClose, reopenTicket, deleteTicket } from '../../../systems/tickets/TicketCloser.js';
import { PRIORITIES } from '../../../config/defaults.js';

export default {
  name: 'ticket',
  aliases: ['t'],
  async execute(message, args) {
    const sub = (args[0] || '').toLowerCase();
    const ticket = TicketRepository.getByChannel(message.channel.id);
    if (!ticket && !['panel', 'maintenance', 'reset', 'forceclose', 'forceopen'].includes(sub))
      return message.reply({ embeds: [err('This is not a ticket channel.')] });

    switch (sub) {
      case 'close': return promptClose(message).catch(() => {});
      case 'reopen': return reopenTicket(message);
      case 'delete': return deleteTicket(message);
      case 'claim': return claimTicket(message);
      case 'unclaim': return unclaimTicket(message);
      case 'add': {
        if (!isStaff(message.member, message.guild.id)) return message.reply({ embeds: [err('Staff only.')] });
        const target = message.mentions.users.first();
        if (!target) return message.reply({ embeds: [err('Mention a user.')] });
        await message.channel.permissionOverwrites.edit(target.id, { ViewChannel: true, SendMessages: true, ReadMessageHistory: true });
        TicketRepository.addMember(ticket.id, target.id);
        return message.reply({ embeds: [ok(`Added <@${target.id}>.`)] });
      }
      case 'remove': {
        if (!isStaff(message.member, message.guild.id)) return message.reply({ embeds: [err('Staff only.')] });
        const target = message.mentions.users.first();
        if (!target) return message.reply({ embeds: [err('Mention a user.')] });
        await message.channel.permissionOverwrites.delete(target.id);
        TicketRepository.removeMember(ticket.id, target.id);
        return message.reply({ embeds: [ok(`Removed <@${target.id}>.`)] });
      }
      case 'rename': {
        if (!isStaff(message.member, message.guild.id)) return message.reply({ embeds: [err('Staff only.')] });
        const name = args.slice(1).join('-').toLowerCase().replace(/[^a-z0-9-]/g, '');
        if (!name) return message.reply({ embeds: [err('Provide a name.')] });
        await message.channel.setName(`ticket-${name}`.slice(0, 90));
        return message.reply({ embeds: [ok(`Renamed to \`${name}\`.`)] });
      }
      case 'priority': {
        if (!isStaff(message.member, message.guild.id)) return message.reply({ embeds: [err('Staff only.')] });
        const lvl = (args[1] || '').toLowerCase();
        if (!PRIORITIES[lvl]) return message.reply({ embeds: [err(`Priority must be: ${Object.keys(PRIORITIES).join(', ')}`)] });
        TicketRepository.update(ticket.id, { priority: lvl });
        return message.reply({ embeds: [ok(`Priority set to **${lvl}**.`)] });
      }
      case 'reason': {
        if (!isStaff(message.member, message.guild.id)) return message.reply({ embeds: [err('Staff only.')] });
        const reason = args.slice(1).join(' ');
        TicketRepository.update(ticket.id, { reason });
        return message.reply({ embeds: [ok('Reason updated.')] });
      }
      case 'note': {
        if (!isStaff(message.member, message.guild.id)) return message.reply({ embeds: [err('Staff only.')] });
        const note = args.slice(1).join(' ');
        TicketRepository.addNote(ticket.id, message.author.id, note);
        return message.reply({ embeds: [ok('Note added.')] });
      }
      case 'status': {
        return message.reply({
          embeds: [
            {
              color: 0x7770d9,
              title: `Ticket #${ticket.number}`,
              fields: [
                { name: 'Status', value: ticket.status, inline: true },
                { name: 'Priority', value: ticket.priority, inline: true },
                { name: 'Claimed by', value: ticket.claimed_by ? `<@${ticket.claimed_by}>` : 'Unclaimed', inline: true }
              ]
            }
          ]
        });
      }
      case 'maintenance': {
        if (!isStaff(message.member, message.guild.id)) return message.reply({ embeds: [err('Staff only.')] });
        const { GuildRepository } = await import('../../../database/repositories/GuildRepository.js');
        const s = GuildRepository.getSettings(message.guild.id);
        GuildRepository.updateSettings(message.guild.id, { maintenance: s.maintenance ? 0 : 1 });
        return message.reply({ embeds: [ok(`Maintenance ${s.maintenance ? 'OFF' : 'ON'}.`)] });
      }
      default:
        return message.reply({ embeds: [err('Unknown subcommand. Try `!help`.')] });
    }
  }
};