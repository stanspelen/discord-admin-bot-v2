const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');

const KEUZES = ['steen', 'papier', 'schaar'];
const EMOJI = { steen: '🪨', papier: '📄', schaar: '✂️' };

function bepaalWinnaar(speler, bot) {
  if (speler === bot) return 'gelijkspel';
  if ((speler === 'steen' && bot === 'schaar') ||
      (speler === 'papier' && bot === 'steen') ||
      (speler === 'schaar' && bot === 'papier')) return 'speler';
  return 'bot';
}

module.exports = {
  data: new SlashCommandBuilder()
    .setName('rps')
    .setDescription('Speel steen-papier-schaar tegen de bot')
    .addStringOption(o =>
      o.setName('keuze').setDescription('Jouw keuze').setRequired(true)
        .addChoices(
          { name: '🪨 Steen', value: 'steen' },
          { name: '📄 Papier', value: 'papier' },
          { name: '✂️ Schaar', value: 'schaar' },
        )
    ),

  async execute(interaction) {
    const speler = interaction.options.getString('keuze');
    const bot = KEUZES[Math.floor(Math.random() * 3)];
    const resultaat = bepaalWinnaar(speler, bot);

    const kleur = resultaat === 'speler' ? 0x2ecc71 : resultaat === 'bot' ? 0xe74c3c : 0x95a5a6;
    const titel = resultaat === 'speler' ? '🏆 Jij wint!' : resultaat === 'bot' ? '🤖 Bot wint!' : '🤝 Gelijkspel!';

    const embed = new EmbedBuilder()
      .setColor(kleur)
      .setTitle(titel)
      .addFields(
        { name: 'Jouw keuze', value: `${EMOJI[speler]} ${speler}`, inline: true },
        { name: 'Bot keuze', value: `${EMOJI[bot]} ${bot}`, inline: true },
      );

    await interaction.reply({ embeds: [embed] });
  },
};
