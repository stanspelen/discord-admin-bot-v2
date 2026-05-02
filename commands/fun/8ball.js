const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');

const ANTWOORDEN = [
  'Zeker weten! ✅', 'Het is zo!', 'Zonder twijfel.', 'Ja, absoluut!', 'Je kunt erop rekenen.',
  'Zoals ik het zie, ja.', 'Waarschijnlijk wel.', 'Vooruitzichten zien goed uit.',
  'Ja.', 'De tekenen zijn positief.',
  'Heroverweeg later.', 'Niet nu voorspellen.', 'Niet te zeggen nu.',
  'Antwoord onduidelijk, probeer opnieuw.', 'Concentreer je en vraag opnieuw.',
  'Reken er niet op. ❌', 'Mijn antwoord is nee.', 'Mijn bronnen zeggen nee.', 'Vooruitzichten slecht.', 'Zeer twijfelachtig.',
];

module.exports = {
  data: new SlashCommandBuilder()
    .setName('8ball')
    .setDescription('Stel de magische 8-ball een vraag')
    .addStringOption(o => o.setName('vraag').setDescription('Jouw vraag').setRequired(true)),

  async execute(interaction) {
    const vraag = interaction.options.getString('vraag');
    const antwoord = ANTWOORDEN[Math.floor(Math.random() * ANTWOORDEN.length)];
    const embed = new EmbedBuilder()
      .setColor(0x9b59b6)
      .setTitle('🎱 Magische 8-Ball')
      .addFields(
        { name: '❓ Vraag', value: vraag },
        { name: '🎱 Antwoord', value: antwoord },
      );
    await interaction.reply({ embeds: [embed] });
  },
};
