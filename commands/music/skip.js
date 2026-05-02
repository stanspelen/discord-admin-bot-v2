const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('skip')
    .setDescription('Sla het huidige nummer over'),
  async execute(interaction, client) {
    const queue = client.musicQueues.get(interaction.guild.id);
    if (!queue || !queue.playing) return interaction.reply({ content: '❌ Er speelt niets.', ephemeral: true });
    queue.player.stop();
    await interaction.reply('⏭️ Overgeslagen!');
  },
};
