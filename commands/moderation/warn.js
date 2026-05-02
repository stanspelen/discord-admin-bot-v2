const { SlashCommandBuilder, PermissionFlagsBits, EmbedBuilder } = require('discord.js');
const fs = require('fs');
const path = require('path');

const WARNS_FILE = path.join(__dirname, '../../data/warnings.json');

function loadWarns() {
  if (!fs.existsSync(WARNS_FILE)) return {};
  return JSON.parse(fs.readFileSync(WARNS_FILE, 'utf8'));
}

function saveWarns(data) {
  fs.mkdirSync(path.dirname(WARNS_FILE), { recursive: true });
  fs.writeFileSync(WARNS_FILE, JSON.stringify(data, null, 2));
}

module.exports = {
  data: new SlashCommandBuilder()
    .setName('warn')
    .setDescription('Waarschuw een gebruiker of bekijk waarschuwingen')
    .addSubcommand(s =>
      s.setName('add')
        .setDescription('Geef een waarschuwing')
        .addUserOption(o => o.setName('gebruiker').setDescription('Gebruiker').setRequired(true))
        .addStringOption(o => o.setName('reden').setDescription('Reden').setRequired(true))
    )
    .addSubcommand(s =>
      s.setName('list')
        .setDescription('Bekijk waarschuwingen van een gebruiker')
        .addUserOption(o => o.setName('gebruiker').setDescription('Gebruiker').setRequired(true))
    )
    .addSubcommand(s =>
      s.setName('clear')
        .setDescription('Verwijder alle waarschuwingen van een gebruiker')
        .addUserOption(o => o.setName('gebruiker').setDescription('Gebruiker').setRequired(true))
    )
    .setDefaultMemberPermissions(PermissionFlagsBits.ModerateMembers),

  async execute(interaction) {
    const sub = interaction.options.getSubcommand();
    const target = interaction.options.getUser('gebruiker');
    const warns = loadWarns();
    const key = `${interaction.guild.id}-${target.id}`;

    if (sub === 'add') {
      const reden = interaction.options.getString('reden');
      if (!warns[key]) warns[key] = [];
      warns[key].push({ reden, door: interaction.user.tag, datum: new Date().toISOString() });
      saveWarns(warns);

      const embed = new EmbedBuilder()
        .setColor(0xe67e22)
        .setTitle('⚠️ Waarschuwing Gegeven')
        .addFields(
          { name: 'Gebruiker', value: target.tag, inline: true },
          { name: 'Totaal warns', value: `${warns[key].length}`, inline: true },
          { name: 'Reden', value: reden },
        )
        .setTimestamp();
      return interaction.reply({ embeds: [embed] });
    }

    if (sub === 'list') {
      const list = warns[key] || [];
      const embed = new EmbedBuilder()
        .setColor(0x3498db)
        .setTitle(`📋 Waarschuwingen voor ${target.tag}`)
        .setDescription(
          list.length === 0
            ? 'Geen waarschuwingen.'
            : list.map((w, i) => `**${i + 1}.** ${w.reden} — _${w.door}_ (${w.datum.slice(0, 10)})`).join('\n')
        );
      return interaction.reply({ embeds: [embed], ephemeral: true });
    }

    if (sub === 'clear') {
      delete warns[key];
      saveWarns(warns);
      return interaction.reply({ content: `✅ Alle waarschuwingen van **${target.tag}** verwijderd.`, ephemeral: true });
    }
  },
};
