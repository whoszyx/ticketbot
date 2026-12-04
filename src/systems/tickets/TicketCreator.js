import {
  ChannelType,
  ActionRowBuilder,
  ButtonBuilder,
  ButtonStyle,
  StringSelectMenuBuilder,
  ModalBuilder,
  TextInputBuilder,
  TextInputStyle
} from 'discord.js';
import { GuildRepository } from '../../database/repositories/GuildRepository.js';
import { CategoryRepository } from '../../database/repositories/CategoryRepository.js';
import { TicketRepository } from '../../database/repositories/TicketRepository.js';
import { BlacklistRepository } from '../../database/repositories/BlacklistRepository.js';
import { buildOverwrites } from './TicketPermissions.js';
import { ok, err } from '../../utils/embeds.js';
import { LoggingManager } from '../logging/LoggingManager.js';

export async function openCategorySelect(interaction, guildId) {
  const cats = CategoryRepository.list(guildId);
  if (!cats.length)
    return interaction.reply({
      embeds: [err('No ticket categories configured. Ask an admin to run `/setup` → **Categories**.')],
      ephemeral: true
    });

  const menu = new StringSelectMenuBuilder()
    .setCustomId('ticket_open_category')
    .setPlaceholder('Choose a category')
    .addOptions(
      cats.map((c) => ({
        label: c.name,
        value: String(c.id),
        description: c.description?.slice(0, 90) || undefined,
        emoji: c.emoji || '🎫'
      }))
    );

  await interaction.reply({
    content: '🎫 Select a ticket category:',
    components: [new ActionRowBuilder().addComponents(menu)],
    ephemeral: true
  });
}

export async function handleCategorySelect(interaction) {
  const categoryId = Number(interaction.values[0]);
  const category = CategoryRepository.get(categoryId);
  if (!category) return interaction.update({ content: '❌ Invalid category.', components: [] });

  // Early guard: the guild must have a ticket parent set, otherwise refuse before the modal.
  const s = GuildRepository.getSettings(interaction.guild.id);
  const parentId = category.discord_category_id || s.ticket_parent_id;
  if (!parentId) {
    return interaction.update({
      content:
        '⚠️ **No ticket channel location configured.**\n' +
        'An admin must open `/setup` → **Channels** → **Ticket Location** and set a category.',
      components: []
    });
  }
  const parent = interaction.guild.channels.cache.get(parentId);
  if (!parent || parent.type !== ChannelType.GuildCategory) {
    return interaction.update({
      content:
        `⚠️ The configured ticket location (<#${parentId}>) is not a valid category channel (it may have been deleted).\n` +
        'An admin must update it via `/setup` → **Channels** → **Ticket Location**.',
      components: []
    });
  }

  const modal = new ModalBuilder()
    .setCustomId(`ticket_modal_${categoryId}`)
    .setTitle(`Open ${category.name} Ticket`);
  modal.addComponents(
    new ActionRowBuilder().addComponents(
      new TextInputBuilder()
        .setCustomId('reason')
        .setLabel('Reason for opening')
        .setStyle(TextInputStyle.Paragraph)
        .setMaxLength(500)
        .setRequired(true)
    )
  );
  await interaction.showModal(modal);
}

export async function handleTicketModal(interaction, categoryId) {
  await interaction.deferReply({ ephemeral: true });
  const guild = interaction.guild;
  const user = interaction.user;
  const category = CategoryRepository.get(categoryId);
  if (!category) return interaction.editReply({ embeds: [err('Category no longer exists.')] });

  const settings = GuildRepository.getSettings(guild.id);
  if (settings.maintenance)
    return interaction.editReply({ embeds: [err('Tickets are currently in maintenance mode.')] });

  if (BlacklistRepository.get(guild.id, user.id))
    return interaction.editReply({ embeds: [err('You are blacklisted from opening tickets.')] });

  const openCount = TicketRepository.countOpen(guild.id, user.id);
  const limit = category.max_open || settings.max_open_tickets || 3;
  if (openCount >= limit)
    return interaction.editReply({
      embeds: [err(`You already have ${openCount} open ticket(s). Limit is ${limit}.`)]
    });

  // ---- STRICT PARENT RESOLUTION (this is the fix) ----
  const parentId = category.discord_category_id || settings.ticket_parent_id;
  if (!parentId) {
    return interaction.editReply({
      embeds: [
        err(
          'No ticket channel location configured.\nAn admin must open `/setup` → **Channels** → **Ticket Location**.'
        )
      ]
    });
  }
  const parent = guild.channels.cache.get(parentId);
  if (!parent || parent.type !== ChannelType.GuildCategory) {
    return interaction.editReply({
      embeds: [
        err(
          `Configured ticket location (<#${parentId}>) is missing or not a category.\nAn admin must reset it via \`/setup\`.`
        )
      ]
    });
  }
  // ---- end strict resolution ----

  const reason = interaction.fields.getTextInputValue('reason');
  const overwrites = buildOverwrites(guild, user.id, category);

  let channel;
  try {
    channel = await guild.channels.create({
      name: `ticket-${user.username}`.slice(0, 90),
      type: ChannelType.GuildText,
      parent, // <-- ALWAYS this now, never random
      permissionOverwrites: overwrites,
      topic: `Ticket for ${user.tag} | Category: ${category.name}`
    });
  } catch (e) {
    return interaction.editReply({ embeds: [err(`Failed to create channel: ${e.message}`)] });
  }

  const ticket = TicketRepository.create({
    guild_id: guild.id,
    channel_id: channel.id,
    user_id: user.id,
    category_id: category.id,
    priority: category.priority || 'normal',
    reason
  });

  LoggingManager.log(guild, 'Ticket Created', ticket, user.id, reason);

  const { renderTicketWelcome } = await import('../../canvas/renderers/TicketWelcome.js');
  const buffer = await renderTicketWelcome({
    number: ticket.number,
    username: user.username,
    avatarURL: user.displayAvatarURL({ extension: 'png', size: 256 }),
    category: category.name,
    createdAt: new Date(ticket.created_at * 1000).toISOString().slice(0, 16) + ' UTC'
  }).catch(() => null);

  const controls = new ActionRowBuilder().addComponents(
    new ButtonBuilder().setCustomId('t_close').setLabel('Close').setStyle(ButtonStyle.Danger),
    new ButtonBuilder().setCustomId('t_claim').setLabel('Claim').setStyle(ButtonStyle.Primary),
    new ButtonBuilder().setCustomId('t_unclaim').setLabel('Unclaim').setStyle(ButtonStyle.Secondary),
    new ButtonBuilder().setCustomId('t_add').setLabel('Add Member').setStyle(ButtonStyle.Secondary),
    new ButtonBuilder().setCustomId('t_transcript').setLabel('Transcript').setStyle(ButtonStyle.Secondary)
  );

  await channel.send({
    content: `<@${user.id}>${category.support_role_id ? ` <@&${category.support_role_id}>` : ''}`,
    files: buffer ? [{ attachment: buffer, name: 'welcome.png' }] : [],
    components: [controls]
  });

  await interaction.editReply({ embeds: [ok(`Ticket opened: <#${channel.id}>`)] });
}