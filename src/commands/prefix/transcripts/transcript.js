import { TicketRepository } from '../../../database/repositories/TicketRepository.js';
import { TranscriptManager } from '../../../systems/transcripts/TranscriptManager.js';
import { err } from '../../../utils/embeds.js';
import { isStaff } from '../../../utils/permissions.js';

export default {
  name: 'transcript',
  async execute(message, args) {
    const ticket = TicketRepository.getByChannel(message.channel.id);
    if (!ticket) return message.reply({ embeds: [err('Not a ticket channel.')] });
    if (!isStaff(message.member, message.guild.id)) return message.reply({ embeds: [err('Staff only.')] });
    await message.channel.sendTyping();
    const p = await TranscriptManager.generate(message.guild, ticket, (args[0] || 'html').toLowerCase() === 'txt' ? 'txt' : 'html');
    message.reply({ content: '📄 Transcript generated', files: [{ attachment: p, name: p.split('/').pop() }] });
  }
};