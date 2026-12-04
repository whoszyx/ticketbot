import { logger } from '../utils/logger.js';

export default {
  name: 'guildDelete',
  async execute(guild) {
    logger.warn(`Bot removed from guild ${guild.name} (${guild.id})`);
  }
};