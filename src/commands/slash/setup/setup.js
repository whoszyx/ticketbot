import {
  SlashCommandBuilder,
  PermissionFlagsBits,
  ActionRowBuilder,
  ButtonBuilder,
  ButtonStyle,
  EmbedBuilder,
  StringSelectMenuBuilder
} from 'discord.js';
import { COLORS } from '../../../config/defaults.js';
import { GuildRepository } from '../../../database/repositories/GuildRepository.js';
import { CategoryRepository } from '../../../database/repositories/CategoryRepository.js';

const BRAND = '◆  PREMIUM TICKETS';
const DIVIDER = '─────────────────────────────';

function statusDot(value) {
  return value ? '🟢' : '⚫';
}

function buildDashboard(guildId) {
  const s = GuildRepository.getSettings(guildId);
  const prefix = GuildRepository.getPrefix(guildId);
  const cats = CategoryRepository.list(guildId);

  const embed = new EmbedBuilder()
    .setColor(COLORS.primary)
    .setAuthor({ name: BRAND })
    .setTitle('Control Panel')
    .setDescription(
      `${DIVIDER}\n` +
        `Welcome to the **Premium Ticket** configuration hub.\n` +
        `Use the buttons below to shape every corner of your system.\n` +
        `${DIVIDER}`
    )
    .addFields(
      {
        name: 'Identity',
        value:
          `${statusDot(prefix)} **Prefix** · \`${prefix}\`\n` +
          `${statusDot(cats.length)} **Categories** · ${cats.length} configured`,
        inline: true
      },
      {
        name: 'Team',
        value:
          `${statusDot(s.support_role_id)} **Support** · ${s.support_role_id ? `<@&${s.support_role_id}>` : 'unset'}\n` +
          `${statusDot(s.staff_role_id)} **Staff** · ${s.staff_role_id ? `<@&${s.staff_role_id}>` : 'unset'}`,
        inline: true
      },
      {
        name: 'Channels',
        value:
          `${statusDot(s.ticket_parent_id)} **Location** · ${s.ticket_parent_id ? `<#${s.ticket_parent_id}>` : 'unset'}\n` +
          `${statusDot(s.log_channel_id)} **Logs** · ${s.log_channel_id ? `<#${s.log_channel_id}>` : 'unset'}`,
        inline: true
      },
      {
        name: 'Behavior',
        value:
          `• **Max open** · ${s.max_open_tickets}\n` +
          `• **Auto-close** · ${s.auto_close_hours ? `${s.auto_close_hours}h` : 'off'}\n` +
          `• **Inactivity** · ${s.inactive_hours ? `${s.inactive_hours}h` : 'off'}\n` +
          `• **Maintenance** · ${s.maintenance ? '🟠 ON' : '🟢 OFF'}`,
        inline: false
      }
    )
    .setFooter({ text: 'Premium Tickets · Configuration Suite' })
    .setTimestamp();

  const row1 = new ActionRowBuilder().addComponents(
    new ButtonBuilder().setCustomId('cfg_roles').setLabel('Roles').setEmoji('🎭').setStyle(ButtonStyle.Secondary),
    new ButtonBuilder().setCustomId('cfg_channels').setLabel('Channels').setEmoji('📡').setStyle(ButtonStyle.Secondary),
    new ButtonBuilder().setCustomId('cfg_limits').setLabel('Limits').setEmoji('⚖️').setStyle(ButtonStyle.Secondary),
    new ButtonBuilder().setCustomId('cfg_categories').setLabel('Categories').setEmoji('🗂️').setStyle(ButtonStyle.Secondary)
  );
  const row2 = new ActionRowBuilder().addComponents(
    new ButtonBuilder().setCustomId('cfg_panel').setLabel('Publish Panel').setEmoji('🚀').setStyle(ButtonStyle.Primary),
    new ButtonBuilder().setCustomId('cfg_behavior').setLabel('Behavior').setEmoji('⚙️').setStyle(ButtonStyle.Secondary),
    new ButtonBuilder().setCustomId('cfg_prefix').setLabel('Prefix').setEmoji('⌨️').setStyle(ButtonStyle.Secondary),
    new ButtonBuilder().setCustomId('cfg_danger').setLabel('Danger Zone').setEmoji('⚠️').setStyle(ButtonStyle.Danger)
  );

  return { embeds: [embed], components: [row1, row2] };
}

function buildRolesView(guildId) {
  const s = GuildRepository.getSettings(guildId);
  const embed = new EmbedBuilder()
    .setColor(COLORS.primary)
    .setAuthor({ name: BRAND })
    .setTitle('🎭  Team Roles')
    .setDescription(
      `${DIVIDER}\n` +
        `Support staff handle tickets. Staff can also manage and view analytics.\n` +
        `${DIVIDER}`
    )
    .addFields(
      { name: 'Support Role', value: s.support_role_id ? `<@&${s.support_role_id}>` : '`Not configured`', inline: true },
      { name: 'Staff Role', value: s.staff_role_id ? `<@&${s.staff_role_id}>` : '`Not configured`', inline: true }
    )
    .setFooter({ text: 'Click a role below to update it' });

  const row = new ActionRowBuilder().addComponents(
    new ButtonBuilder().setCustomId('role_set_support').setLabel('Support Role').setEmoji('🎧').setStyle(ButtonStyle.Primary),
    new ButtonBuilder().setCustomId('role_set_staff').setLabel('Staff Role').setEmoji('🛡️').setStyle(ButtonStyle.Primary),
    new ButtonBuilder().setCustomId('cfg_back').setLabel('Back').setEmoji('◀️').setStyle(ButtonStyle.Secondary)
  );

  return { embeds: [embed], components: [row] };
}

function buildChannelsView(guildId) {
  const s = GuildRepository.getSettings(guildId);
  const embed = new EmbedBuilder()
    .setColor(COLORS.primary)
    .setAuthor({ name: BRAND })
    .setTitle('📡  Channels & Location')
    .setDescription(
      `${DIVIDER}\n` +
        `**Ticket Location** is the Discord category where every new ticket is created.\n` +
        `**Logs** capture every ticket event. **Transcripts** receive closed-ticket archives.\n` +
        `${DIVIDER}`
    )
    .addFields(
      {
        name: 'Ticket Location',
        value: s.ticket_parent_id ? `<#${s.ticket_parent_id}>` : '`Not configured` ⚠️',
        inline: false
      },
      { name: 'Log Channel', value: s.log_channel_id ? `<#${s.log_channel_id}>` : '`Not configured`', inline: true },
      {
        name: 'Transcript Channel',
        value: s.transcript_channel_id ? `<#${s.transcript_channel_id}>` : '`Not configured`',
        inline: true
      }
    )
    .setFooter({ text: 'Click a channel type below to update it' });

  const row1 = new ActionRowBuilder().addComponents(
    new ButtonBuilder()
      .setCustomId('ch_set_parent')
      .setLabel('Ticket Location')
      .setEmoji('📂')
      .setStyle(s.ticket_parent_id ? ButtonStyle.Success : ButtonStyle.Danger),
    new ButtonBuilder().setCustomId('ch_set_log').setLabel('Log Channel').setEmoji('📋').setStyle(ButtonStyle.Primary),
    new ButtonBuilder()
      .setCustomId('ch_set_transcript')
      .setLabel('Transcript Channel')
      .setEmoji('📄')
      .setStyle(ButtonStyle.Primary)
  );
  const row2 = new ActionRowBuilder().addComponents(
    new ButtonBuilder().setCustomId('cfg_back').setLabel('Back').setEmoji('◀️').setStyle(ButtonStyle.Secondary)
  );

  return { embeds: [embed], components: [row1, row2] };
}

function buildLimitsView(guildId) {
  const s = GuildRepository.getSettings(guildId);
  const embed = new EmbedBuilder()
    .setColor(COLORS.primary)
    .setAuthor({ name: BRAND })
    .setTitle('⚖️  Limits & Automation')
    .setDescription(
      `${DIVIDER}\n` +
        `Control how many tickets each user may open, and when tickets close automatically.\n` +
        `${DIVIDER}`
    )
    .addFields(
      { name: 'Max Open', value: `\`${s.max_open_tickets}\` per user`, inline: true },
      { name: 'Auto-close', value: s.auto_close_hours ? `\`${s.auto_close_hours}h\`` : '`off`', inline: true },
      { name: 'Inactivity', value: s.inactive_hours ? `\`${s.inactive_hours}h\`` : '`off`', inline: true }
    )
    .setFooter({ text: 'Click below to edit limits' });

  const row = new ActionRowBuilder().addComponents(
    new ButtonBuilder().setCustomId('lim_edit').setLabel('Edit Limits').setEmoji('✏️').setStyle(ButtonStyle.Primary),
    new ButtonBuilder().setCustomId('cfg_back').setLabel('Back').setEmoji('◀️').setStyle(ButtonStyle.Secondary)
  );

  return { embeds: [embed], components: [row] };
}

function buildCategoriesView(guildId) {
  const cats = CategoryRepository.list(guildId);
  const embed = new EmbedBuilder()
    .setColor(COLORS.primary)
    .setAuthor({ name: BRAND })
    .setTitle('🗂️  Ticket Categories')
    .setDescription(
      `${DIVIDER}\n` +
        (cats.length
          ? cats
              .map(
                (c, i) =>
                  `**${i + 1}.** ${c.emoji} **${c.name}** · max \`${c.max_open}\` · ${
                    c.description ? `*${c.description.slice(0, 60)}*` : '`no description`'
                  }`
              )
              .join('\n')
          : '_No categories yet. Create your first below._') +
        `\n${DIVIDER}`
    )
    .setFooter({ text: `${cats.length} categor${cats.length === 1 ? 'y' : 'ies'} configured` });

  const row = new ActionRowBuilder().addComponents(
    new ButtonBuilder().setCustomId('cat_new').setLabel('New Category').setEmoji('➕').setStyle(ButtonStyle.Success),
    new ButtonBuilder()
      .setCustomId('cat_remove')
      .setLabel('Remove')
      .setEmoji('🗑️')
      .setStyle(ButtonStyle.Danger)
      .setDisabled(!cats.length),
    new ButtonBuilder().setCustomId('cfg_back').setLabel('Back').setEmoji('◀️').setStyle(ButtonStyle.Secondary)
  );

  return { embeds: [embed], components: [row] };
}

function buildBehaviorView(guildId) {
  const s = GuildRepository.getSettings(guildId);
  const embed = new EmbedBuilder()
    .setColor(COLORS.primary)
    .setAuthor({ name: BRAND })
    .setTitle('⚙️  Behavior')
    .setDescription(`${DIVIDER}\nToggle how the bot behaves across tickets.\n${DIVIDER}`)
    .addFields(
      { name: 'DM on Close', value: s.dm_on_close ? '🟢 Enabled' : '⚫ Disabled', inline: true },
      { name: 'Delete on Close', value: s.delete_on_close ? '🟠 Enabled' : '⚫ Disabled', inline: true },
      { name: 'Ratings', value: s.rating_enabled ? '🟢 Enabled' : '⚫ Disabled', inline: true },
      { name: 'Maintenance', value: s.maintenance ? '🟠 ON' : '🟢 OFF', inline: true }
    )
    .setFooter({ text: 'Click to toggle each behavior' });

  const row = new ActionRowBuilder().addComponents(
    new ButtonBuilder()
      .setCustomId('beh_dm')
      .setLabel(`DM ${s.dm_on_close ? 'ON' : 'OFF'}`)
      .setEmoji('✉️')
      .setStyle(s.dm_on_close ? ButtonStyle.Success : ButtonStyle.Secondary),
    new ButtonBuilder()
      .setCustomId('beh_delete')
      .setLabel(`Delete ${s.delete_on_close ? 'ON' : 'OFF'}`)
      .setEmoji('🧹')
      .setStyle(s.delete_on_close ? ButtonStyle.Success : ButtonStyle.Secondary),
    new ButtonBuilder()
      .setCustomId('beh_rating')
      .setLabel(`Ratings ${s.rating_enabled ? 'ON' : 'OFF'}`)
      .setEmoji('⭐')
      .setStyle(s.rating_enabled ? ButtonStyle.Success : ButtonStyle.Secondary),
    new ButtonBuilder()
      .setCustomId('beh_maint')
      .setLabel(`Maintenance ${s.maintenance ? 'ON' : 'OFF'}`)
      .setEmoji('🛠️')
      .setStyle(s.maintenance ? ButtonStyle.Danger : ButtonStyle.Secondary)
  );
  const row2 = new ActionRowBuilder().addComponents(
    new ButtonBuilder().setCustomId('cfg_back').setLabel('Back').setEmoji('◀️').setStyle(ButtonStyle.Secondary)
  );

  return { embeds: [embed], components: [row, row2] };
}

function buildDangerView() {
  const embed = new EmbedBuilder()
    .setColor(0xef4444)
    .setAuthor({ name: BRAND })
    .setTitle('⚠️  Danger Zone')
    .setDescription(
      `${DIVIDER}\n` +
        `These actions are destructive and cannot be undone.\n` +
        `Proceed only if you fully understand them.\n` +
        `${DIVIDER}`
    )
    .addFields(
      { name: 'Reset Configuration', value: 'Restore all settings to defaults (keeps categories).', inline: false },
      { name: 'Wipe Everything', value: 'Delete all categories, panels, tickets, and stats for this server.', inline: false }
    )
    .setFooter({ text: 'Requires confirmation' });

  const row = new ActionRowBuilder().addComponents(
    new ButtonBuilder().setCustomId('danger_reset').setLabel('Reset Config').setEmoji('♻️').setStyle(ButtonStyle.Danger),
    new ButtonBuilder().setCustomId('danger_wipe').setLabel('Wipe Server Data').setEmoji('💥').setStyle(ButtonStyle.Danger),
    new ButtonBuilder().setCustomId('cfg_back').setLabel('Back').setEmoji('◀️').setStyle(ButtonStyle.Secondary)
  );

  return { embeds: [embed], components: [row] };
}

export default {
  data: new SlashCommandBuilder()
    .setName('setup')
    .setDescription('Open the Premium Tickets configuration dashboard')
    .setDefaultMemberPermissions(PermissionFlagsBits.Administrator),

  async execute(interaction) {
    await interaction.reply({ ...buildDashboard(interaction.guild.id), ephemeral: true });
  },

  // Exported sub-view builders so the interaction router can call them
  buildDashboard,
  buildRolesView,
  buildChannelsView,
  buildLimitsView,
  buildCategoriesView,
  buildBehaviorView,
  buildDangerView
};