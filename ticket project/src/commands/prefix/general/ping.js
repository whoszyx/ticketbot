export default {
  name: 'ping',
  aliases: ['p'],
  async execute(message) {
    const sent = await message.reply('🏓 Pinging...');
    const ws = message.client.ws.ping;
    await sent.edit(`🏓 **Pong!**\nWebSocket: \`${ws}ms\`\nRoundtrip: \`${sent.createdTimestamp - message.createdTimestamp}ms\``);
  }
};