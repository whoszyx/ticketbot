import { TicketRepository } from '../../database/repositories/TicketRepository.js';
import { StatsRepository } from '../../database/repositories/StatsRepository.js';
import { LoggingManager } from '../logging/LoggingManager.js';
import { ok, err } from '../../utils/embeds.js';
import { isStaff } from '../../utils/permissions.js';

export async function claimTicket(interaction) {
  const ticket = TicketRepository.getByChannel(interaction.channel.id);
  if (!ticket) return interaction.reply({ embeds: [err('Not a ticket channel.')], ephemeral: true });
  if (!isStaff(interaction.member, interaction.guild.id))
    return interaction.reply({ embeds: [err('Only staff can claim tickets.')], ephemeral: true });
  if (ticket.claimed_by)
    return interaction.reply({ embeds: [err(`Already claimed by <@${ticket.claimed_by}>.`)], ephemeral: true });

  TicketRepository.update(ticket.id, { claimed_by: interaction.user.id, claimed_at: Math.floor(Date.now() / 1000) });
  TicketRepository.recordClaim(ticket.id, interaction.user.id);
  StatsRepository.bumpStaff(interaction.guild.id, interaction.user.id, 'tickets_claimed');
  LoggingManager.log(interaction.guild, 'Ticket Claimed', ticket, interaction.user.id);
  await interaction.reply({ embeds: [ok(`Ticket claimed by <@${interaction.user.id}>.`)] });
}

export async function unclaimTicket(interaction) {
  const ticket = TicketRepository.getByChannel(interaction.channel.id);
  if (!ticket) return interaction.reply({ embeds: [err('Not a ticket channel.')], ephemeral: true });
  if (!ticket.claimed_by)
    return interaction.reply({ embeds: [err('Not claimed.')], ephemeral: true });
  if (ticket.claimed_by !== interaction.user.id && !isStaff(interaction.member, interaction.guild.id))
    return interaction.reply({ embeds: [err('You cannot unclaim this ticket.')], ephemeral: true });

  TicketRepository.update(ticket.id, { claimed_by: null, claimed_at: null });
  TicketRepository.closeClaim(ticket.id);
  LoggingManager.log(interaction.guild, 'Ticket Unclaimed', ticket, interaction.user.id);
  await interaction.reply({ embeds: [ok('Ticket unclaimed.')] });
}