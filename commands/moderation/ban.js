const { SlashCommandBuilder, PermissionFlagsBits, EmbedBuilder } = require('discord.js');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('ban')
    .setDescription('Ban een gebruiker van de server')
    .addUserOption(o => o.setName('gebruiker').setDescription('De gebruiker om te bannen').setRequired(true))
    .addStringOption(o => o.setName('reden').setDescription('Reden voor de ban'))
    .addIntegerOption(o => o.setName('dagen').setDescription('Verwijder berichten van afgelopen X dagen (0-7)').setMinValue(0).setMaxValue(7))
    .setDefaultMemberPermissions(PermissionFlagsBits.BanMembers),

  async execute(interaction) {
    const target = interaction.options.getMember('gebruiker');
    const reden = interaction.options.getString('reden') ?? 'Geen reden opgegeven';
    const dagen = interaction.options.getInteger('dagen') ?? 0;

    if (!target) return interaction.reply({ content: '❌ Gebruiker niet gevonden.', ephemeral: true });
    if (!target.bannable) return interaction.reply({ content: '❌ Ik kan deze gebruiker niet bannen.', ephemeral: true });

    await target.ban({ deleteMessageDays: dagen, reason: reden });

    const embed = new EmbedBuilder()
      .setColor(0xe74c3c)
      .setTitle('🔨 Gebruiker Gebanned')
      .addFields(
        { name: 'Gebruiker', value: `${target.user.tag}`, inline: true },
        { name: 'Moderator', value: `${interaction.user.tag}`, inline: true },
        { name: 'Reden', value: reden },
      )
      .setTimestamp();

    await interaction.reply({ embeds: [embed] });
    await logAction(interaction.guild, embed);
  },
};

async function logAction(guild, embed) {
  const logCh = guild.channels.cache.find(c => c.name === (process.env.LOG_CHANNEL_NAME || 'mod-logs'));
  if (logCh) await logCh.send({ embeds: [embed] });
}
