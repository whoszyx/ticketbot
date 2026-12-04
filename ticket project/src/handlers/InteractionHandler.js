import {
  ActionRowBuilder,
  ButtonBuilder,
  ButtonStyle,
  ModalBuilder,
  TextInputBuilder,
  TextInputStyle,
  EmbedBuilder,
  StringSelectMenuBuilder,
  ChannelType
} from 'discord.js';
import { openCategorySelect, handleCategorySelect, handleTicketModal } from '../systems/tickets/TicketCreator.js';
import { claimTicket, unclaimTicket } from '../systems/tickets/TicketClaimer.js';
import { promptClose, closeTicket, reopenTicket, deleteTicket } from '../systems/tickets/TicketCloser.js';
import { handleRate, handleFeedback } from '../systems/ratings/RatingManager.js';
import { TicketRepository } from '../database/repositories/TicketRepository.js';
import { CategoryRepository } from '../database/repositories/CategoryRepository.js';
import { PanelRepository } from '../database/repositories/PanelRepository.js';
import { GuildRepository } from '../database/repositories/GuildRepository.js';
import { renderTicketPanel } from '../canvas/renderers/TicketPanel.js';
import { COLORS } from '../config/defaults.js';
import { isStaff } from '../utils/permissions.js';
import { TranscriptManager } from '../systems/transcripts/TranscriptManager.js';
import setupCmd from '../commands/slash/setup/setup.js';
import { db } from '../database/database.js';

/* =========================================================
   COMPONENT (BUTTON / SELECT) ROUTER
   ========================================================= */
export async function handleComponent(interaction) {
  const id = interaction.customId;

  /* ---------- SETUP DASHBOARD NAVIGATION ---------- */
  if (id === 'cfg_back')
    return interaction.update(setupCmd.buildDashboard(interaction.guild.id));
  if (id === 'cfg_roles') return interaction.update(setupCmd.buildRolesView(interaction.guild.id));
  if (id === 'cfg_channels') return interaction.update(setupCmd.buildChannelsView(interaction.guild.id));
  if (id === 'cfg_limits') return interaction.update(setupCmd.buildLimitsView(interaction.guild.id));
  if (id === 'cfg_categories') return interaction.update(setupCmd.buildCategoriesView(interaction.guild.id));
  if (id === 'cfg_behavior') return interaction.update(setupCmd.buildBehaviorView(interaction.guild.id));
  if (id === 'cfg_danger') return interaction.update(setupCmd.buildDangerView());

  if (id === 'cfg_prefix') {
    const modal = new ModalBuilder().setCustomId('prefix_modal').setTitle('Change Prefix');
    modal.addComponents(
      new ActionRowBuilder().addComponents(
        new TextInputBuilder()
          .setCustomId('prefix')
          .setLabel('New prefix (1–3 characters)')
          .setStyle(TextInputStyle.Short)
          .setRequired(true)
          .setMaxLength(3)
          .setValue(GuildRepository.getPrefix(interaction.guild.id))
      )
    );
    return interaction.showModal(modal);
  }

  if (id === 'cfg_panel') {
    const cats = CategoryRepository.list(interaction.guild.id);
    if (!cats.length)
      return interaction.reply({
        content: '⚠️ Create at least one category before publishing a panel.',
        ephemeral: true
      });
    const buffer = renderTicketPanel({
      title: 'Support Tickets',
      description: 'Choose a category below to open a ticket. Our team is on the way.',
      guildName: interaction.guild.name,
      categories: cats
    });
    const row = new ActionRowBuilder().addComponents(
      new ButtonBuilder()
        .setCustomId('ticket_open')
        .setLabel('Open Ticket')
        .setEmoji('🎫')
        .setStyle(ButtonStyle.Primary)
    );
    const msg = await interaction.channel.send({
      files: [{ attachment: buffer, name: 'panel.png' }],
      components: [row]
    });
    const pid = PanelRepository.create(
      interaction.guild.id,
      interaction.channel.id,
      'Support Tickets',
      ''
    );
    PanelRepository.setMessage(pid, msg.id);
    return interaction.reply({ content: '🚀 Panel published in this channel.', ephemeral: true });
  }

  /* ---------- ROLES ---------- */
  if (id === 'role_set_support' || id === 'role_set_staff') {
    const isSupport = id === 'role_set_support';
    const modal = new ModalBuilder()
      .setCustomId(isSupport ? 'role_modal_support' : 'role_modal_staff')
      .setTitle(`Set ${isSupport ? 'Support' : 'Staff'} Role`);
    modal.addComponents(
      new ActionRowBuilder().addComponents(
        new TextInputBuilder()
          .setCustomId('role_id')
          .setLabel('Role ID (right-click role → Copy ID)')
          .setStyle(TextInputStyle.Short)
          .setRequired(true)
          .setMinLength(17)
          .setMaxLength(20)
      )
    );
    return interaction.showModal(modal);
  }

  /* ---------- CHANNELS (parent / log / transcript) ---------- */
  if (id === 'ch_set_parent' || id === 'ch_set_log' || id === 'ch_set_transcript') {
    const isParent = id === 'ch_set_parent';
    const isLog = id === 'ch_set_log';
    const title = isParent
      ? 'Set Ticket Location'
      : isLog
      ? 'Set Log Channel'
      : 'Set Transcript Channel';
    const label = isParent
      ? 'Category ID (right-click category → Copy ID)'
      : 'Channel ID (right-click channel → Copy ID)';

    const modal = new ModalBuilder()
      .setCustomId(
        isParent ? 'channel_modal_parent' : isLog ? 'channel_modal_log' : 'channel_modal_transcript'
      )
      .setTitle(title);
    modal.addComponents(
      new ActionRowBuilder().addComponents(
        new TextInputBuilder()
          .setCustomId('channel_id')
          .setLabel(label)
          .setStyle(TextInputStyle.Short)
          .setRequired(true)
          .setMinLength(17)
          .setMaxLength(20)
      )
    );
    return interaction.showModal(modal);
  }

  /* ---------- LIMITS ---------- */
  if (id === 'lim_edit') {
    const s = GuildRepository.getSettings(interaction.guild.id);
    const modal = new ModalBuilder().setCustomId('limits_modal').setTitle('Edit Limits');
    modal.addComponents(
      new ActionRowBuilder().addComponents(
        new TextInputBuilder()
          .setCustomId('max_open')
          .setLabel('Max open tickets per user')
          .setStyle(TextInputStyle.Short)
          .setRequired(true)
          .setMaxLength(3)
          .setValue(String(s.max_open_tickets ?? 3))
      ),
      new ActionRowBuilder().addComponents(
        new TextInputBuilder()
          .setCustomId('auto_close')
          .setLabel('Auto-close hours (0 = off)')
          .setStyle(TextInputStyle.Short)
          .setRequired(false)
          .setMaxLength(4)
          .setValue(String(s.auto_close_hours ?? 0))
      ),
      new ActionRowBuilder().addComponents(
        new TextInputBuilder()
          .setCustomId('inactive')
          .setLabel('Inactivity hours (0 = off)')
          .setStyle(TextInputStyle.Short)
          .setRequired(false)
          .setMaxLength(4)
          .setValue(String(s.inactive_hours ?? 0))
      )
    );
    return interaction.showModal(modal);
  }

  /* ---------- BEHAVIOR TOGGLES ---------- */
  if (id === 'beh_dm' || id === 'beh_delete' || id === 'beh_rating' || id === 'beh_maint') {
    const s = GuildRepository.getSettings(interaction.guild.id);
    const map = {
      beh_dm: ['dm_on_close', s.dm_on_close],
      beh_delete: ['delete_on_close', s.delete_on_close],
      beh_rating: ['rating_enabled', s.rating_enabled],
      beh_maint: ['maintenance', s.maintenance]
    };
    const [field, current] = map[id];
    GuildRepository.updateSettings(interaction.guild.id, { [field]: current ? 0 : 1 });
    return interaction.update(setupCmd.buildBehaviorView(interaction.guild.id));
  }

  /* ---------- CATEGORIES ---------- */
  if (id === 'cat_new') {
    const modal = new ModalBuilder().setCustomId('category_create').setTitle('New Ticket Category');
    modal.addComponents(
      new ActionRowBuilder().addComponents(
        new TextInputBuilder()
          .setCustomId('name')
          .setLabel('Category name')
          .setStyle(TextInputStyle.Short)
          .setRequired(true)
          .setMaxLength(80)
      ),
      new ActionRowBuilder().addComponents(
        new TextInputBuilder()
          .setCustomId('emoji')
          .setLabel('Emoji (optional)')
          .setStyle(TextInputStyle.Short)
          .setRequired(false)
          .setMaxLength(4)
      ),
      new ActionRowBuilder().addComponents(
        new TextInputBuilder()
          .setCustomId('description')
          .setLabel('Description (optional)')
          .setStyle(TextInputStyle.Paragraph)
          .setRequired(false)
          .setMaxLength(200)
      ),
      new ActionRowBuilder().addComponents(
        new TextInputBuilder()
          .setCustomId('max_open')
          .setLabel('Max open per user')
          .setStyle(TextInputStyle.Short)
          .setRequired(false)
          .setMaxLength(3)
          .setValue('3')
      )
    );
    return interaction.showModal(modal);
  }

  if (id === 'cat_remove') {
    const cats = CategoryRepository.list(interaction.guild.id);
    if (!cats.length) return interaction.reply({ content: 'No categories to remove.', ephemeral: true });
    const menu = new StringSelectMenuBuilder()
      .setCustomId('cat_remove_select')
      .setPlaceholder('Select a category to remove')
      .addOptions(
        cats.slice(0, 25).map((c) => ({
          label: c.name.slice(0, 100),
          value: String(c.id),
          description: c.description?.slice(0, 90) || undefined,
          emoji: c.emoji || '🎫'
        }))
      );
    return interaction.reply({
      embeds: [new EmbedBuilder().setColor(0xef4444).setTitle('🗑️ Remove Category').setDescription('Choose one below.')],
      components: [new ActionRowBuilder().addComponents(menu)],
      ephemeral: true
    });
  }

  if (id === 'cat_remove_select') {
    const catId = Number(interaction.values[0]);
    CategoryRepository.remove(catId);
    return interaction.update(setupCmd.buildCategoriesView(interaction.guild.id));
  }

  /* ---------- DANGER ZONE ---------- */
  if (id === 'danger_reset') {
    return interaction.reply({
      embeds: [
        new EmbedBuilder()
          .setColor(0xef4444)
          .setTitle('Confirm Reset')
          .setDescription('Reset all settings to defaults? Categories are kept.')
      ],
      components: [
        new ActionRowBuilder().addComponents(
          new ButtonBuilder().setCustomId('confirm_reset').setLabel('Yes, reset').setStyle(ButtonStyle.Danger),
          new ButtonBuilder().setCustomId('cfg_back').setLabel('Cancel').setStyle(ButtonStyle.Secondary)
        )
      ],
      ephemeral: true
    });
  }

  if (id === 'confirm_reset') {
    GuildRepository.reset(interaction.guild.id);
    return interaction.update(setupCmd.buildDashboard(interaction.guild.id));
  }

  if (id === 'danger_wipe') {
    return interaction.reply({
      embeds: [
        new EmbedBuilder()
          .setColor(0xef4444)
          .setTitle('Confirm Wipe')
          .setDescription('This deletes ALL categories, panels, tickets, stats, and settings for this server. Cannot be undone.')
      ],
      components: [
        new ActionRowBuilder().addComponents(
          new ButtonBuilder().setCustomId('confirm_wipe').setLabel('Wipe forever').setStyle(ButtonStyle.Danger),
          new ButtonBuilder().setCustomId('cfg_back').setLabel('Cancel').setStyle(ButtonStyle.Secondary)
        )
      ],
      ephemeral: true
    });
  }

  if (id === 'confirm_wipe') {
    const gid = interaction.guild.id;
    const wipe = db.transaction(() => {
      db.prepare(`DELETE FROM ticket_messages WHERE ticket_id IN (SELECT id FROM tickets WHERE guild_id = ?)`).run(gid);
      db.prepare(`DELETE FROM ticket_claims WHERE ticket_id IN (SELECT id FROM tickets WHERE guild_id = ?)`).run(gid);
      db.prepare(`DELETE FROM ticket_members WHERE ticket_id IN (SELECT id FROM tickets WHERE guild_id = ?)`).run(gid);
      db.prepare(`DELETE FROM ticket_ratings WHERE ticket_id IN (SELECT id FROM tickets WHERE guild_id = ?)`).run(gid);
      db.prepare(`DELETE FROM ticket_notes WHERE ticket_id IN (SELECT id FROM tickets WHERE guild_id = ?)`).run(gid);
      db.prepare(`DELETE FROM ticket_transcripts WHERE ticket_id IN (SELECT id FROM tickets WHERE guild_id = ?)`).run(gid);
      db.prepare(`DELETE FROM tickets WHERE guild_id = ?`).run(gid);
      db.prepare(`DELETE FROM ticket_categories WHERE guild_id = ?`).run(gid);
      db.prepare(`DELETE FROM ticket_panels WHERE guild_id = ?`).run(gid);
      db.prepare(`DELETE FROM staff_statistics WHERE guild_id = ?`).run(gid);
      db.prepare(`DELETE FROM user_statistics WHERE guild_id = ?`).run(gid);
      db.prepare(`DELETE FROM blacklists WHERE guild_id = ?`).run(gid);
      db.prepare(`DELETE FROM guild_settings WHERE guild_id = ?`).run(gid);
      db.prepare(`DELETE FROM guilds WHERE guild_id = ?`).run(gid);
    });
    wipe();
    GuildRepository.ensure(gid);
    return interaction.update(setupCmd.buildDashboard(gid));
  }

  /* ---------- TICKET PANEL / CREATION ---------- */
  if (id === 'ticket_open') return openCategorySelect(interaction, interaction.guild.id);
  if (id === 'ticket_open_category') return handleCategorySelect(interaction);

  /* ---------- TICKET CONTROLS ---------- */
  if (id === 't_claim') return claimTicket(interaction);
  if (id === 't_unclaim') return unclaimTicket(interaction);
  if (id === 't_close') return promptClose(interaction);
  if (id === 't_reopen') return reopenTicket(interaction);
  if (id === 't_delete') return deleteTicket(interaction);

  if (id === 't_transcript') {
    const t = TicketRepository.getByChannel(interaction.channel.id);
    if (!t || !isStaff(interaction.member, interaction.guild.id))
      return interaction.reply({ content: 'Not allowed.', ephemeral: true });
    await interaction.deferReply();
    const p = await TranscriptManager.generate(interaction.guild, t);
    return interaction.editReply({ files: [{ attachment: p, name: p.split('/').pop() }] });
  }

  if (id === 't_add') {
    const modal = new ModalBuilder().setCustomId('add_member_modal').setTitle('Add Member');
    modal.addComponents(
      new ActionRowBuilder().addComponents(
        new TextInputBuilder()
          .setCustomId('user_id')
          .setLabel('User ID')
          .setStyle(TextInputStyle.Short)
          .setRequired(true)
          .setMinLength(17)
          .setMaxLength(20)
      )
    );
    return interaction.showModal(modal);
  }

  /* ---------- RATINGS ---------- */
  if (id.startsWith('rate_')) return handleRate(interaction);

  /* ---------- LEGACY PUBLISH PANEL ---------- */
  if (id === 'publish_panel') {
    return interaction.reply({ content: 'Use `/setup` → **Publish Panel** instead.', ephemeral: true });
  }

  /* ---------- FALLBACK ---------- */
  return interaction.reply({ content: 'Unknown interaction.', ephemeral: true }).catch(() => {});
}

/* =========================================================
   MODAL SUBMIT ROUTER
   ========================================================= */
export async function handleModal(interaction) {
  const id = interaction.customId;

  /* ---------- PREFIX ---------- */
  if (id === 'prefix_modal') {
    const p = interaction.fields.getTextInputValue('prefix').trim();
    if (!p || p.length > 3)
      return interaction.reply({ content: '❌ Prefix must be 1–3 characters.', ephemeral: true });
    GuildRepository.setPrefix(interaction.guild.id, p);
    return interaction.reply({
      embeds: [
        new EmbedBuilder().setColor(0x22c55e).setTitle('✅ Prefix updated').setDescription(`New prefix: \`${p}\``)
      ],
      ephemeral: true
    });
  }

  /* ---------- ROLE MODALS ---------- */
  if (id === 'role_modal_support' || id === 'role_modal_staff') {
    const roleId = interaction.fields.getTextInputValue('role_id').trim();
    if (!/^\d{17,20}$/.test(roleId))
      return interaction.reply({ content: '❌ Invalid role ID format.', ephemeral: true });
    const role = interaction.guild.roles.cache.get(roleId);
    if (!role) return interaction.reply({ content: `❌ Role \`${roleId}\` not found in this server.`, ephemeral: true });

    const field = id === 'role_modal_support' ? 'support_role_id' : 'staff_role_id';
    GuildRepository.updateSettings(interaction.guild.id, { [field]: roleId });

    return interaction.reply({
      embeds: [
        new EmbedBuilder()
          .setColor(0x22c55e)
          .setTitle(`✅ ${id === 'role_modal_support' ? 'Support' : 'Staff'} role set`)
          .setDescription(`Now using <@&${roleId}>`)
      ],
      ephemeral: true
    });
  }

  /* ---------- CHANNEL MODALS (parent / log / transcript) ---------- */
  if (
    id === 'channel_modal_parent' ||
    id === 'channel_modal_log' ||
    id === 'channel_modal_transcript'
  ) {
    const isParent = id === 'channel_modal_parent';
    const channelId = interaction.fields.getTextInputValue('channel_id').trim();

    if (!/^\d{17,20}$/.test(channelId))
      return interaction.reply({ content: '❌ Invalid ID format.', ephemeral: true });

    const ch = interaction.guild.channels.cache.get(channelId);

    if (isParent) {
      if (!ch || ch.type !== ChannelType.GuildCategory) {
        return interaction.reply({
          content: `❌ No **category** channel found with ID \`${channelId}\`. Make sure you're copying a category's ID, not a text channel's.`,
          ephemeral: true
        });
      }
      GuildRepository.updateSettings(interaction.guild.id, { ticket_parent_id: channelId });
      return interaction.reply({
        embeds: [
          new EmbedBuilder()
            .setColor(0x22c55e)
            .setTitle('✅ Ticket location set')
            .setDescription(`New tickets will be created inside **${ch.name}**`)
        ],
        ephemeral: true
      });
    }

    if (!ch?.isTextBased())
      return interaction.reply({ content: `❌ Text channel \`${channelId}\` not found.`, ephemeral: true });

    const field = id === 'channel_modal_log' ? 'log_channel_id' : 'transcript_channel_id';
    GuildRepository.updateSettings(interaction.guild.id, { [field]: channelId });

    return interaction.reply({
      embeds: [
        new EmbedBuilder()
          .setColor(0x22c55e)
          .setTitle(`✅ ${id === 'channel_modal_log' ? 'Log' : 'Transcript'} channel set`)
          .setDescription(`Now using <#${channelId}>`)
      ],
      ephemeral: true
    });
  }

  /* ---------- LIMITS ---------- */
  if (id === 'limits_modal') {
    const maxOpen = parseInt(interaction.fields.getTextInputValue('max_open'), 10);
    const auto = parseInt(interaction.fields.getTextInputValue('auto_close') || '0', 10);
    const inact = parseInt(interaction.fields.getTextInputValue('inactive') || '0', 10);
    if (isNaN(maxOpen) || maxOpen < 1 || maxOpen > 100)
      return interaction.reply({ content: '❌ Max open must be 1–100.', ephemeral: true });

    GuildRepository.updateSettings(interaction.guild.id, {
      max_open_tickets: maxOpen,
      auto_close_hours: isNaN(auto) ? 0 : Math.max(0, auto),
      inactive_hours: isNaN(inact) ? 0 : Math.max(0, inact)
    });

    return interaction.reply({
      embeds: [
        new EmbedBuilder()
          .setColor(0x22c55e)
          .setTitle('✅ Limits updated')
          .addFields(
            { name: 'Max open', value: `\`${maxOpen}\``, inline: true },
            { name: 'Auto-close', value: `\`${isNaN(auto) ? 0 : auto}h\``, inline: true },
            { name: 'Inactivity', value: `\`${isNaN(inact) ? 0 : inact}h\``, inline: true }
          )
      ],
      ephemeral: true
    });
  }

  /* ---------- CATEGORY CREATE ---------- */
  if (id === 'category_create') {
    const name = interaction.fields.getTextInputValue('name').trim();
    const emoji = interaction.fields.getTextInputValue('emoji')?.trim() || '🎫';
    const description = interaction.fields.getTextInputValue('description')?.trim() || '';
    const max = parseInt(interaction.fields.getTextInputValue('max_open') || '3', 10) || 3;

    const cat = CategoryRepository.create({
      guild_id: interaction.guild.id,
      name,
      emoji,
      description,
      max_open: max
    });

    return interaction.reply({
      embeds: [
        new EmbedBuilder()
          .setColor(0x22c55e)
          .setTitle('✅ Category created')
          .setDescription(`${cat.emoji} **${cat.name}** · max \`${cat.max_open}\``)
      ],
      ephemeral: true
    });
  }

  /* ---------- ADD MEMBER ---------- */
  if (id === 'add_member_modal') {
    const uid = interaction.fields.getTextInputValue('user_id').trim();
    if (!/^\d{17,20}$/.test(uid))
      return interaction.reply({ content: '❌ Invalid user ID.', ephemeral: true });
    const ticket = TicketRepository.getByChannel(interaction.channel.id);
    if (!ticket) return interaction.reply({ content: 'Not a ticket.', ephemeral: true });
    await interaction.channel.permissionOverwrites.edit(uid, {
      ViewChannel: true,
      SendMessages: true,
      ReadMessageHistory: true
    });
    TicketRepository.addMember(ticket.id, uid);
    return interaction.reply({ content: `✅ Added <@${uid}>.`, ephemeral: true });
  }

  /* ---------- CLOSE MODAL ---------- */
  if (id === 'close_modal') return closeTicket(interaction);

  /* ---------- RATING FEEDBACK ---------- */
  if (id.startsWith('feedback_')) return handleFeedback(interaction);

  /* ---------- TICKET CREATION MODAL ---------- */
  if (id.startsWith('ticket_modal_')) {
    const catId = Number(id.split('_').pop());
    return handleTicketModal(interaction, catId);
  }

  /* ---------- FALLBACK ---------- */
  return interaction.reply({ content: 'Unknown modal.', ephemeral: true }).catch(() => {});
}