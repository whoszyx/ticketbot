import 'dotenv/config';
import { createClient } from './client.js';
import { CommandHandler } from './handlers/CommandHandler.js';
import { loadEvents } from './handlers/EventHandler.js';
import { logger } from './utils/logger.js';

const token = process.env.DISCORD_TOKEN;
if (!token) {
  logger.error('DISCORD_TOKEN missing in .env');
  process.exit(1);
}

const client = createClient();
client.commandHandler = new CommandHandler(client);

process.on('unhandledRejection', (e) => logger.error('Unhandled rejection', e));
process.on('uncaughtException', (e) => logger.error('Uncaught exception', e));

(async () => {
  await client.commandHandler.load();
  await loadEvents(client);
  await client.login(token);
})();

const shutdown = async () => {
  logger.warn('Shutting down...');
  await client.destroy();
  process.exit(0);
};
process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);