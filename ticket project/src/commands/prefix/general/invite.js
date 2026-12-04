export default {
  name: 'invite',
  async execute(message) {
    const url = `https://discord.com/api/oauth2/authorize?client_id=${message.client.user.id}&permissions=8&scope=bot%20applications.commands`;
    message.reply(`🔗 **Invite:** ${url}`);
  }
};