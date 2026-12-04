import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { logger } from '../utils/logger.js';

export async function loadEvents(client) {
  const dir = 'src/events';
  for (const file of fs.readdirSync(dir).filter((f) => f.endsWith('.js'))) {
    const mod = await import(pathToFileURL(path.resolve(dir, file)).href);
    const ev = mod.default;
    if (!ev?.name) continue;
    if (ev.once) client.once(ev.name, (...a) => ev.execute(...a, client));
    else client.on(ev.name, (...a) => ev.execute(...a, client));
    logger.info(`Event registered: ${ev.name}`);
  }
}