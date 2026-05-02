const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('coinflip')
    .setDescription('Gooi een munt op'),
  async execute(interaction) {
    const result = Math.random() < 0.5 ? '🪙 Kop!' : '🪙 Munt!';
    await interaction.reply(result);
  },
};
