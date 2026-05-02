const { SlashCommandBuilder, PermissionFlagsBits, EmbedBuilder } = require('discord.js');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('kick')
    .setDescription('Kick een gebruiker van de server')
    .addUserOption(o => o.setName('gebruiker').setDescription('De gebruiker om te kicken').setRequired(true))
    .addStringOption(o => o.setName('reden').setDescription('Reden voor de kick'))
    .setDefaultMemberPermissions(PermissionFlagsBits.KickMembers),

  async execute(interaction) {
    const target = interaction.options.getMember('gebruiker');
    const reden = interaction.options.getString('reden') ?? 'Geen reden opgegeven';

    if (!target) return interaction.reply({ content: '❌ Gebruiker niet gevonden.', ephemeral: true });
    if (!target.kickable) return interaction.reply({ content: '❌ Ik kan deze gebruiker niet kicken.', ephemeral: true });

    await target.kick(reden);

    const embed = new EmbedBuilder()
      .setColor(0xe67e22)
      .setTitle('👢 Gebruiker Gekickt')
      .addFields(
        { name: 'Gebruiker', value: target.user.tag, inline: true },
        { name: 'Moderator', value: interaction.user.tag, inline: true },
        { name: 'Reden', value: reden },
      )
      .setTimestamp();

    await interaction.reply({ embeds: [embed] });
    const logCh = interaction.guild.channels.cache.find(c => c.name === (process.env.LOG_CHANNEL_NAME || 'mod-logs'));
    if (logCh) await logCh.send({ embeds: [embed] });
  },
};
