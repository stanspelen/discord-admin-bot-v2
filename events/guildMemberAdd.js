const { Events, EmbedBuilder } = require('discord.js');

module.exports = {
  name: Events.GuildMemberAdd,
  async execute(member, client) {
    const channelName = process.env.WELCOME_CHANNEL_NAME || 'welcome';
    const channel = member.guild.channels.cache.find(
      c => c.name === channelName && c.isTextBased()
    );
    if (!channel) return;

    const embed = new EmbedBuilder()
      .setColor(0x5865f2)
      .setTitle('👋 Welkom op de server!')
      .setDescription(
        `Hey ${member}, welkom bij **${member.guild.name}**!\n` +
        `Je bent lid nummer **${member.guild.memberCount}**. Veel plezier! 🎉`
      )
      .setThumbnail(member.user.displayAvatarURL({ dynamic: true }))
      .setTimestamp();

    await channel.send({ embeds: [embed] });
  },
};
