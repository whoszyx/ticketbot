import { GuildRepository } from '../database/repositories/GuildRepository.js';
import { TicketRepository } from '../database/repositories/TicketRepository.js';

export default {
  name: 'messageCreate',
  async execute(message, client) {
    if (!message.guild || message.author.bot) return;

    // record ticket messages
    const ticket = TicketRepository.getByChannel(message.channel.id);
    if (ticket) {
      TicketRepository.recordMessage(ticket.id, message);
      TicketRepository.touch(message.channel.id);
    }

    const prefix = GuildRepository.getPrefix(message.guild.id);
    if (message.content.startsWith(prefix)) {
      client.commandHandler.handleMessage(message, prefix);
    }
  }
};