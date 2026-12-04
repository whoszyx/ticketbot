import { EmbedBuilder } from 'discord.js';
import { COLORS } from '../../../config/defaults.js';

export default {
  name: 'botinfo',
  async execute(message) {
    const c = message.client;
    const e = new EmbedBuilder()
      .setColor(COLORS.primary)
      .setTitle('Premium Ticket Bot')
      .addFields(
        { name: 'Servers', value: String(c.guilds.cache.size), inline: true },
        { name: 'Ping', value: `${c.ws.ping}ms`, inline: true },
        { name: 'Uptime', value: `${Math.floor(c.uptime / 60000)} min`, inline: true }
      );
    message.reply({ embeds: [e] });
  }
};