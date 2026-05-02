const { SlashCommandBuilder, PermissionFlagsBits, EmbedBuilder } = require('discord.js');

const DURATIONS = {
  '60s': 60_000,
  '5m': 300_000,
  '10m': 600_000,
  '1h': 3_600_000,
  '1d': 86_400_000,
  '1w': 604_800_000,
};

module.exports = {
  data: new SlashCommandBuilder()
    .setName('mute')
    .setDescription('Geef een gebruiker een timeout')
    .addUserOption(o => o.setName('gebruiker').setDescription('De gebruiker om te muten').setRequired(true))
    .addStringOption(o =>
      o.setName('duur')
        .setDescription('Hoe lang')
        .setRequired(true)
        .addChoices(
          { name: '60 seconden', value: '60s' },
          { name: '5 minuten', value: '5m' },
          { name: '10 minuten', value: '10m' },
          { name: '1 uur', value: '1h' },
          { name: '1 dag', value: '1d' },
          { name: '1 week', value: '1w' },
        )
    )
    .addStringOption(o => o.setName('reden').setDescription('Reden'))
    .setDefaultMemberPermissions(PermissionFlagsBits.ModerateMembers),

  async execute(interaction) {
    const target = interaction.options.getMember('gebruiker');
    const duurKey = interaction.options.getString('duur');
    const reden = interaction.options.getString('reden') ?? 'Geen reden opgegeven';
    const ms = DURATIONS[duurKey];

    if (!target) return interaction.reply({ content: '❌ Gebruiker niet gevonden.', ephemeral: true });

    await target.timeout(ms, reden);

    const embed = new EmbedBuilder()
      .setColor(0xf1c40f)
      .setTitle('🔇 Gebruiker Gemute')
      .addFields(
        { name: 'Gebruiker', value: target.user.tag, inline: true },
        { name: 'Duur', value: duurKey, inline: true },
        { name: 'Moderator', value: interaction.user.tag, inline: true },
        { name: 'Reden', value: reden },
      )
      .setTimestamp();

    await interaction.reply({ embeds: [embed] });
    const logCh = interaction.guild.channels.cache.find(c => c.name === (process.env.LOG_CHANNEL_NAME || 'mod-logs'));
    if (logCh) await logCh.send({ embeds: [embed] });
  },
};
