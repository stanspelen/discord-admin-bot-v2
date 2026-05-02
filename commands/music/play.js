const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const { joinVoiceChannel, createAudioPlayer, createAudioResource, AudioPlayerStatus, VoiceConnectionStatus } = require('@discordjs/voice');
const ytdl = require('ytdl-core');
const YouTubeSearch = require('youtube-sr').default;

function getQueue(client, guildId) {
  if (!client.musicQueues.has(guildId)) {
    client.musicQueues.set(guildId, { connection: null, player: null, songs: [], playing: false });
  }
  return client.musicQueues.get(guildId);
}

async function playSong(queue, song, interaction) {
  if (!song) {
    queue.playing = false;
    if (queue.connection) queue.connection.destroy();
    return;
  }

  const stream = ytdl(song.url, { filter: 'audioonly', highWaterMark: 1 << 25 });
  const resource = createAudioResource(stream);
  queue.player.play(resource);
  queue.playing = true;

  queue.player.once(AudioPlayerStatus.Idle, () => {
    queue.songs.shift();
    playSong(queue, queue.songs[0], interaction);
  });
}

module.exports = {
  data: new SlashCommandBuilder()
    .setName('play')
    .setDescription('Speel een nummer af via YouTube')
    .addStringOption(o => o.setName('query').setDescription('Naam of YouTube URL').setRequired(true)),

  async execute(interaction, client) {
    const voiceChannel = interaction.member.voice.channel;
    if (!voiceChannel) return interaction.reply({ content: '❌ Ga eerst in een spraakkanaal zitten!', ephemeral: true });

    await interaction.deferReply();
    const query = interaction.options.getString('query');

    let songInfo;
    try {
      if (ytdl.validateURL(query)) {
        const info = await ytdl.getInfo(query);
        songInfo = { title: info.videoDetails.title, url: query, duration: info.videoDetails.lengthSeconds };
      } else {
        const result = await YouTubeSearch.searchOne(query);
        if (!result) return interaction.editReply('❌ Geen resultaten gevonden.');
        songInfo = { title: result.title, url: result.url, duration: result.duration / 1000 };
      }
    } catch (e) {
      return interaction.editReply('❌ Kon het nummer niet ophalen.');
    }

    const queue = getQueue(client, interaction.guild.id);
    queue.songs.push(songInfo);

    if (!queue.connection) {
      queue.connection = joinVoiceChannel({
        channelId: voiceChannel.id,
        guildId: interaction.guild.id,
        adapterCreator: interaction.guild.voiceAdapterCreator,
      });
      queue.player = createAudioPlayer();
      queue.connection.subscribe(queue.player);

      queue.connection.on(VoiceConnectionStatus.Disconnected, () => {
        queue.songs = [];
        queue.playing = false;
        client.musicQueues.delete(interaction.guild.id);
      });

      playSong(queue, queue.songs[0], interaction);
    }

    const mins = Math.floor(songInfo.duration / 60);
    const secs = String(songInfo.duration % 60).padStart(2, '0');
    const embed = new EmbedBuilder()
      .setColor(0x1db954)
      .setTitle(queue.songs.length === 1 ? '🎵 Nu aan het spelen' : '➕ Toegevoegd aan wachtrij')
      .setDescription(`**[${songInfo.title}](${songInfo.url})**`)
      .addFields(
        { name: 'Duur', value: `${mins}:${secs}`, inline: true },
        { name: 'Positie in wachtrij', value: `${queue.songs.length}`, inline: true },
      )
      .setTimestamp();

    await interaction.editReply({ embeds: [embed] });
  },
};
