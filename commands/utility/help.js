const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('help')
    .setDescription('Bekijk alle beschikbare commando\'s'),

  async execute(interaction) {
    const embed = new EmbedBuilder()
      .setColor(0x5865f2)
      .setTitle('📖 Commando Overzicht')
      .setDescription('Hier zijn alle beschikbare commando\'s:')
      .addFields(
        {
          name: '🛡️ Moderatie',
          value: '`/ban` `/kick` `/mute` `/warn add|list|clear`',
        },
        {
          name: '🎵 Muziek',
          value: '`/play <query>` `/skip` `/stop` `/queue`',
        },
        {
          name: '🎮 Fun',
          value: '`/8ball <vraag>` `/coinflip` `/rps`',
        },
        {
          name: '⚙️ Utility',
          value: '`/customcmd add|remove|list|use`\n`/help`',
        },
        {
          name: '🖥️ Dashboard',
          value: 'Ga naar het web-dashboard om berichten & embeds te sturen zonder te typen!',
        },
      )
      .setFooter({ text: 'Bot gemaakt met discord.js v14' });

    await interaction.reply({ embeds: [embed], ephemeral: true });
  },
};
