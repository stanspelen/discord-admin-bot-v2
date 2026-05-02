const { SlashCommandBuilder, PermissionFlagsBits, EmbedBuilder } = require('discord.js');
const fs = require('fs');
const path = require('path');

const FILE = path.join(__dirname, '../../data/custom_commands.json');

function load() {
  if (!fs.existsSync(FILE)) return {};
  return JSON.parse(fs.readFileSync(FILE, 'utf8'));
}
function save(data) {
  fs.mkdirSync(path.dirname(FILE), { recursive: true });
  fs.writeFileSync(FILE, JSON.stringify(data, null, 2));
}

module.exports = {
  data: new SlashCommandBuilder()
    .setName('customcmd')
    .setDescription('Beheer custom text-commando\'s')
    .addSubcommand(s =>
      s.setName('add')
        .setDescription('Voeg een custom commando toe')
        .addStringOption(o => o.setName('naam').setDescription('Naam van het commando').setRequired(true))
        .addStringOption(o => o.setName('reactie').setDescription('Wat de bot antwoordt').setRequired(true))
    )
    .addSubcommand(s =>
      s.setName('remove')
        .setDescription('Verwijder een custom commando')
        .addStringOption(o => o.setName('naam').setDescription('Naam van het commando').setRequired(true))
    )
    .addSubcommand(s => s.setName('list').setDescription('Bekijk alle custom commando\'s'))
    .addSubcommand(s =>
      s.setName('use')
        .setDescription('Gebruik een custom commando')
        .addStringOption(o => o.setName('naam').setDescription('Naam van het commando').setRequired(true))
    )
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild),

  async execute(interaction) {
    const sub = interaction.options.getSubcommand();
    const cmds = load();
    const gKey = interaction.guild.id;
    if (!cmds[gKey]) cmds[gKey] = {};

    if (sub === 'add') {
      const naam = interaction.options.getString('naam').toLowerCase();
      const reactie = interaction.options.getString('reactie');
      cmds[gKey][naam] = reactie;
      save(cmds);
      return interaction.reply({ content: `✅ Commando **!${naam}** toegevoegd.`, ephemeral: true });
    }

    if (sub === 'remove') {
      const naam = interaction.options.getString('naam').toLowerCase();
      if (!cmds[gKey][naam]) return interaction.reply({ content: '❌ Niet gevonden.', ephemeral: true });
      delete cmds[gKey][naam];
      save(cmds);
      return interaction.reply({ content: `✅ Commando **!${naam}** verwijderd.`, ephemeral: true });
    }

    if (sub === 'list') {
      const lijst = Object.keys(cmds[gKey] || {});
      const embed = new EmbedBuilder()
        .setColor(0x3498db)
        .setTitle('⚙️ Custom Commando\'s')
        .setDescription(lijst.length ? lijst.map(k => `• \`!${k}\``).join('\n') : 'Geen custom commando\'s.');
      return interaction.reply({ embeds: [embed], ephemeral: true });
    }

    if (sub === 'use') {
      const naam = interaction.options.getString('naam').toLowerCase();
      const reactie = cmds[gKey]?.[naam];
      if (!reactie) return interaction.reply({ content: '❌ Commando niet gevonden.', ephemeral: true });
      return interaction.reply(reactie);
    }
  },
};
