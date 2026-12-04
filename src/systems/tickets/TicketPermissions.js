import { PermissionsBitField } from 'discord.js';
import { GuildRepository } from '../../database/repositories/GuildRepository.js';

export function buildOverwrites(guild, userId, category) {
  const s = GuildRepository.getSettings(guild.id);
  const ow = [
    {
      id: guild.roles.everyone.id,
      deny: [PermissionsBitField.Flags.ViewChannel]
    },
    {
      id: userId,
      allow: [
        PermissionsBitField.Flags.ViewChannel,
        PermissionsBitField.Flags.SendMessages,
        PermissionsBitField.Flags.ReadMessageHistory,
        PermissionsBitField.Flags.AttachFiles
      ]
    },
    {
      id: guild.members.me.id,
      allow: [
        PermissionsBitField.Flags.ViewChannel,
        PermissionsBitField.Flags.SendMessages,
        PermissionsBitField.Flags.ManageChannels,
        PermissionsBitField.Flags.ReadMessageHistory
      ]
    }
  ];
  const roles = new Set(
    [category?.support_role_id, s.support_role_id, s.staff_role_id].filter(Boolean)
  );
  for (const rid of roles) {
    ow.push({
      id: rid,
      allow: [
        PermissionsBitField.Flags.ViewChannel,
        PermissionsBitField.Flags.SendMessages,
        PermissionsBitField.Flags.ReadMessageHistory
      ]
    });
  }
  return ow;
}