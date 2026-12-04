import {
  ActionRowBuilder,
  StringSelectMenuBuilder,
  ModalBuilder,
  TextInputBuilder,
  TextInputStyle,
  EmbedBuilder
} from 'discord.js';
import { RatingRepository } from '../../database/repositories/RatingRepository.js';
import { TicketRepository } from '../../database/repositories/TicketRepository.js';
import { COLORS } from '../../config/defaults.js';

export async function promptRating(channel, ticket) {
  if (RatingRepository.forTicket(ticket.id)) return;
  const menu = new StringSelectMenuBuilder()
    .setCustomId(`rate_${ticket.id}`)
    .setPlaceholder('Rate your support experience')
    .addOptions([
      { label: '5 — Excellent', value: '5' },
      { label: '4 — Good', value: '4' },
      { label: '3 — Okay', value: '3' },
      { label: '2 — Poor', value: '2' },
      { label: '1 — Bad', value: '1' }
    ]);
  await channel
    .send({
      embeds: [
        new EmbedBuilder()
          .setColor(COLORS.primary)
          .setTitle('Rate your ticket')
          .setDescription('Please rate the support you received below.')
      ],
      components: [new ActionRowBuilder().addComponents(menu)]
    })
    .catch(() => {});
}

export async function handleRate(interaction) {
  const rating = interaction.values[0];
  const ticketId = Number(interaction.customId.split('_')[1]);
  const ticket = TicketRepository.getById(ticketId);
  if (!ticket) return interaction.update({ content: 'Ticket not found', components: [] });
  if (ticket.user_id !== interaction.user.id)
    return interaction.reply({ content: 'Only the ticket creator can rate.', ephemeral: true });

  const modal = new ModalBuilder()
    .setCustomId(`feedback_${ticketId}_${rating}`)
    .setTitle('Feedback (optional)');
  const fb = new TextInputBuilder()
    .setCustomId('feedback')
    .setLabel('Your feedback')
    .setStyle(TextInputStyle.Paragraph)
    .setRequired(false)
    .setMaxLength(500);
  modal.addComponents(new ActionRowBuilder().addComponents(fb));
  await interaction.showModal(modal);
}

export async function handleFeedback(interaction) {
  const [, ticketIdStr, rating] = interaction.customId.split('_');
  const ticketId = Number(ticketIdStr);
  const feedback = interaction.fields.getTextInputValue('feedback') || null;
  const ticket = TicketRepository.getById(ticketId);
  if (!ticket) return interaction.reply({ content: 'Ticket not found', ephemeral: true });

  RatingRepository.add(ticket.id, interaction.user.id, ticket.claimed_by, Number(rating), feedback);
  await interaction.reply({ content: '⭐ Thank you for your feedback!', ephemeral: true });
}