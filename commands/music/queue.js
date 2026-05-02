const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('queue')
    .setDescription('Bekijk de muziekwachtrij'),
  async execute(interaction, client) {
    const queue = client.musicQueues.get(interaction.guild.id);
    if (!queue || queue.songs.length === 0)
      return interaction.reply({ content: '❌ De wachtrij is leeg.', ephemeral: true });

    const list = queue.songs
      .map((s, i) => `${i === 0 ? '▶️' : `${i}.`} **${s.title}**`)
      .slice(0, 15)
      .join('\n');

    const embed = new EmbedBuilder()
      .setColor(0x1db954)
      .setTitle('🎶 Muziekwachtrij')
      .setDescription(list + (queue.songs.length > 15 ? `\n_...en ${queue.songs.length - 15} meer_` : ''))
      .setFooter({ text: `${queue.songs.length} nummer(s) in de wachtrij` });

    await interaction.reply({ embeds: [embed] });
  },
};
