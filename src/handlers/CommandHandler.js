import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { logger } from '../utils/logger.js';

export class CommandHandler {
  constructor(client) {
    this.client = client;
    this.prefixCommands = new Map();
    this.aliases = new Map();
    this.slashCommands = new Map();
  }

  async load() {
    await this.loadPrefix('src/commands/prefix');
    await this.loadSlash('src/commands/slash');
    logger.success(`Loaded ${this.prefixCommands.size} prefix, ${this.slashCommands.size} slash commands`);
  }

  async loadPrefix(dir) {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const p = path.join(dir, entry.name);
      if (entry.isDirectory()) await this.loadPrefix(p);
      else if (entry.name.endsWith('.js')) {
        const mod = await import(pathToFileURL(path.resolve(p)).href);
        const cmd = mod.default;
        if (cmd?.name) {
          this.prefixCommands.set(cmd.name, cmd);
          (cmd.aliases || []).forEach((a) => this.aliases.set(a, cmd.name));
        }
      }
    }
  }

  async loadSlash(dir) {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const p = path.join(dir, entry.name);
      if (entry.isDirectory()) await this.loadSlash(p);
      else if (entry.name.endsWith('.js')) {
        const mod = await import(pathToFileURL(path.resolve(p)).href);
        const cmd = mod.default;
        if (cmd?.data) this.slashCommands.set(cmd.data.name, cmd);
      }
    }
  }

  getSlashJSON() {
    return [...this.slashCommands.values()].map((c) => c.data.toJSON());
  }

  async handleMessage(message, prefix) {
    if (!message.content.startsWith(prefix)) return;
    const [raw, ...args] = message.content.slice(prefix.length).trim().split(/\s+/);
    const name = raw.toLowerCase();
    const resolved = this.aliases.get(name) || name;
    const cmd = this.prefixCommands.get(resolved);
    if (!cmd) return;
    try {
      await cmd.execute(message, args);
    } catch (e) {
      logger.error(`Prefix cmd ${name} failed`, e);
      message.reply('❌ An error occurred.').catch(() => {});
    }
  }

  async handleSlash(interaction) {
    const cmd = this.slashCommands.get(interaction.commandName);
    if (!cmd) return;
    try {
      await cmd.execute(interaction);
    } catch (e) {
      logger.error(`Slash cmd ${interaction.commandName} failed`, e);
      const reply = { content: '❌ An error occurred.', ephemeral: true };
      if (interaction.replied || interaction.deferred) interaction.followUp(reply).catch(() => {});
      else interaction.reply(reply).catch(() => {});
    }
  }
}