const { Events, ActivityType } = require('discord.js');

module.exports = {
  name: Events.ClientReady,
  once: true,
  execute(client) {
    console.log(`✅ Bot is online als ${client.user.tag}`);
    client.user.setPresence({
      activities: [{ name: '/help | Dashboard: localhost:3000', type: ActivityType.Watching }],
      status: 'online',
    });
  },
};
