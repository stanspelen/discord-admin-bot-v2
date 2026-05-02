const { SlashCommandBuilder } = require('discord.js');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('stop')
    .setDescription('Stop de muziek en verlaat het kanaal'),
  async execute(interaction, client) {
    const queue = client.musicQueues.get(interaction.guild.id);
    if (!queue) return interaction.reply({ content: '❌ Er speelt niets.', ephemeral: true });
    queue.songs = [];
    if (queue.connection) queue.connection.destroy();
    client.musicQueues.delete(interaction.guild.id);
    await interaction.reply('⏹️ Muziek gestopt en kanaal verlaten.');
  },
};
