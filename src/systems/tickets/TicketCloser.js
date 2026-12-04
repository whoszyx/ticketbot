import {
  ActionRowBuilder,
  ButtonBuilder,
  ButtonStyle,
  ModalBuilder,
  TextInputBuilder,
  TextInputStyle,
  EmbedBuilder
} from 'discord.js';
import { TicketRepository } from '../../database/repositories/TicketRepository.js';
import { StatsRepository } from '../../database/repositories/StatsRepository.js';
import { GuildRepository } from '../../database/repositories/GuildRepository.js';
import { LoggingManager } from '../logging/LoggingManager.js';
import { TranscriptManager } from '../transcripts/TranscriptManager.js';
import { ok, err } from '../../utils/embeds.js';
import { COLORS } from '../../config/defaults.js';

export async function promptClose(interaction) {
  const ticket = TicketRepository.getByChannel(interaction.channel.id);
  if (!ticket) return interaction.reply({ embeds: [err('Not a ticket channel.')], ephemeral: true });

  const modal = new ModalBuilder().setCustomId('close_modal').setTitle('Close Ticket');
  const reason = new TextInputBuilder()
    .setCustomId('close_reason')
    .setLabel('Reason for closing')
    .setStyle(TextInputStyle.Paragraph)
    .setRequired(false)
    .setMaxLength(400);
  modal.addComponents(new ActionRowBuilder().addComponents(reason));
  await interaction.showModal(modal);
}

export async function closeTicket(interaction) {
  const reason = interaction.fields?.getTextInputValue?.('close_reason') || 'No reason provided';
  await interaction.deferReply();
  const guild = interaction.guild;
  const ticket = TicketRepository.getByChannel(interaction.channel.id);
  if (!ticket) return interaction.editReply({ embeds: [err('Not a ticket channel.')] });

  const settings = GuildRepository.getSettings(guild.id);
  const transcriptPath = await TranscriptManager.generate(guild, ticket).catch(() => null);

  TicketRepository.update(ticket.id, {
    status: 'closed',
    closed_at: Math.floor(Date.now() / 1000),
    closed_by: interaction.user.id,
    close_reason: reason
  });
  TicketRepository.closeClaim(ticket.id);
  StatsRepository.bumpUser(guild.id, ticket.user_id, 'tickets_closed');
  if (ticket.claimed_by) StatsRepository.bumpStaff(guild.id, ticket.claimed_by, 'tickets_closed');

  LoggingManager.log(guild, 'Ticket Closed', ticket, interaction.user.id, reason);

  // Send to transcript channel
  if (settings.transcript_channel_id && transcriptPath) {
    const ch = guild.channels.cache.get(settings.transcript_channel_id);
    if (ch?.isTextBased()) {
      await ch
        .send({
          embeds: [
            new EmbedBuilder()
              .setColor(COLORS.primary)
              .setTitle(`Transcript — Ticket #${ticket.number}`)
              .addFields(
                { name: 'User', value: `<@${ticket.user_id}>`, inline: true },
                { name: 'Closed by', value: `<@${interaction.user.id}>`, inline: true },
                { name: 'Reason', value: reason }
              )
          ],
          files: [{ attachment: transcriptPath, name: `ticket-${ticket.number}.html` }]
        })
        .catch(() => {});
    }
  }

  // DM
  if (settings.dm_on_close) {
    const user = await guild.client.users.fetch(ticket.user_id).catch(() => null);
    if (user) {
      await user
        .send({
          embeds: [
            new EmbedBuilder()
              .setColor(COLORS.primary)
              .setTitle(`Your ticket #${ticket.number} was closed`)
              .setDescription(`Reason: ${reason}`)
          ]
        })
        .catch(() => {});
    }
  }

  const row = new ActionRowBuilder().addComponents(
    new ButtonBuilder().setCustomId('t_reopen').setLabel('Reopen').setStyle(ButtonStyle.Success),
    new ButtonBuilder().setCustomId('t_delete').setLabel('Delete').setStyle(ButtonStyle.Danger)
  );

  await interaction.editReply({
    embeds: [
      new EmbedBuilder()
        .setColor(0xef4444)
        .setTitle('🔒 Ticket Closed')
        .setDescription(`Closed by <@${interaction.user.id}>\n**Reason:** ${reason}`)
    ],
    components: [row]
  });

  if (settings.delete_on_close) {
    setTimeout(() => interaction.channel.delete().catch(() => {}), 5000);
  }
}

export async function reopenTicket(interaction) {
  const ticket = TicketRepository.getByChannel(interaction.channel.id);
  if (!ticket) return interaction.reply({ embeds: [err('Not a ticket.')], ephemeral: true });
  TicketRepository.update(ticket.id, {
    status: 'open',
    reopened_at: Math.floor(Date.now() / 1000),
    closed_at: null
  });
  LoggingManager.log(interaction.guild, 'Ticket Reopened', ticket, interaction.user.id);
  await interaction.reply({ embeds: [ok('Ticket reopened.')] });
}

export async function deleteTicket(interaction) {
  const ticket = TicketRepository.getByChannel(interaction.channel.id);
  if (!ticket) return interaction.reply({ embeds: [err('Not a ticket.')], ephemeral: true });
  TicketRepository.update(ticket.id, { deleted_at: Math.floor(Date.now() / 1000) });
  LoggingManager.log(interaction.guild, 'Ticket Deleted', ticket, interaction.user.id);
  await interaction.reply({ embeds: [ok('Deleting channel in 3s...')] });
  setTimeout(() => interaction.channel.delete().catch(() => {}), 3000);
}