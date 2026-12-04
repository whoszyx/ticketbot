import { logger } from '../utils/logger.js';
import { ActivityType, Events } from 'discord.js';

export default {
  name: Events.ClientReady,
  once: true,
  async execute(client) {
    logger.success(`Logged in as ${client.user.tag}`);
    logger.info(`Registered events: ${client.eventNames().join(', ')}`);
    logger.info(
      `interactionCreate listeners: ${client.listenerCount(Events.InteractionCreate)}`
    );

    client.user.setPresence({
      activities: [{ name: 'tickets', type: ActivityType.Watching }],
      status: 'online'
    });

    try {
      if (process.env.DEV_GUILD_ID) {
        const guild = client.guilds.cache.get(process.env.DEV_GUILD_ID);
        if (guild) await guild.commands.set(client.commandHandler.getSlashJSON());
      } else {
        await client.application.commands.set(client.commandHandler.getSlashJSON());
      }
      logger.success('Slash commands registered');
    } catch (e) {
      logger.error('Failed to register slash commands', e);
    }
  }
};