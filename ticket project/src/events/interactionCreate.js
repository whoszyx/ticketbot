import { handleComponent, handleModal } from '../handlers/InteractionHandler.js';

export default {
  name: 'interactionCreate',
  async execute(interaction, client) {
    try {
      if (interaction.isChatInputCommand()) {
        return await client.commandHandler.handleSlash(interaction);
      }
      if (interaction.isButton() || interaction.isStringSelectMenu()) {
        return await handleComponent(interaction);
      }
      if (interaction.isModalSubmit()) {
        return await handleModal(interaction);
      }
    } catch (err) {
      console.error('[interaction error]', err);
      const reply = { content: '❌ Interaction error.', ephemeral: true };
      if (interaction.replied || interaction.deferred) {
        interaction.followUp(reply).catch(() => {});
      } else {
        interaction.reply(reply).catch(() => {});
      }
    }
  }
};