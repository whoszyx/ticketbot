import { PermissionsBitField } from 'discord.js';
import { GuildRepository } from '../database/repositories/GuildRepository.js';

export function isAdmin(member) {
  return member.permissions.has(PermissionsBitField.Flags.Administrator);
}
export function isOwner(guild, userId) {
  return guild.ownerId === userId;
}
export function isStaff(member, guildId) {
  if (!member) return false;
  if (isAdmin(member) || isOwner(member.guild, member.id)) return true;
  const s = GuildRepository.getSettings(guildId);
  const roles = [s.support_role_id, s.staff_role_id].filter(Boolean);
  return roles.some((r) => member.roles.cache.has(r));
}
export function isTicketManager(member, guildId) {
  return isAdmin(member) || isOwner(member.guild, member.id);
}