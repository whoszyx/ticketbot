import { EmbedBuilder } from 'discord.js';
import { COLORS } from '../config/defaults.js';

export const ok = (desc, title = 'Success') =>
  new EmbedBuilder().setColor(0x22c55e).setTitle(`✅ ${title}`).setDescription(desc);
export const err = (desc, title = 'Error') =>
  new EmbedBuilder().setColor(0xef4444).setTitle(`❌ ${title}`).setDescription(desc);
export const info = (desc, title = 'Info') =>
  new EmbedBuilder().setColor(COLORS.primary).setTitle(title).setDescription(desc);
export const base = () =>
  new EmbedBuilder().setColor(COLORS.primary).setTimestamp();