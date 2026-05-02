require('dotenv').config();
const express = require('express');
const session = require('express-session');
const passport = require('passport');
const DiscordStrategy = require('passport-discord').Strategy;
const flash = require('connect-flash');
const path = require('path');

module.exports = function startDashboard(client) {
  const app = express();
  app.set('view engine', 'ejs');
  app.set('views', path.join(__dirname, 'views'));
  app.use(express.static(path.join(__dirname, 'public')));
  app.use(express.json());
  app.use(express.urlencoded({ extended: true }));

  app.use(session({
    secret: process.env.SESSION_SECRET || 'supersecret',
    resave: false,
    saveUninitialized: false,
    cookie: { maxAge: 60000 * 60 * 24 }, // 24 hours
  }));

  app.use(flash());
  app.use(passport.initialize());
  app.use(passport.session());

  // ── Passport Discord strategy ───────────────────────────────────────────────
  passport.use(new DiscordStrategy(
    {
      clientID: process.env.CLIENT_ID,
      clientSecret: process.env.CLIENT_SECRET,
      callbackURL: process.env.CALLBACK_URL || 'http://localhost:3000/auth/discord/callback',
      scope: ['identify', 'guilds'],
    },
    (accessToken, refreshToken, profile, done) => done(null, profile)
  ));

  passport.serializeUser((user, done) => done(null, user));
  passport.deserializeUser((user, done) => done(null, user));

  // ── Auth middleware ─────────────────────────────────────────────────────────
  function isAdmin(req, res, next) {
    if (!req.isAuthenticated()) return res.redirect('/login');
    // Check if user is admin in at least one mutual guild
    const botGuilds = client.guilds.cache;
    const userGuilds = req.user.guilds || [];
    const mutualAdminGuild = userGuilds.find(g => {
      const perm = BigInt(g.permissions);
      return botGuilds.has(g.id) && (perm & BigInt(0x8)) === BigInt(0x8); // ADMINISTRATOR
    });
    if (!mutualAdminGuild) return res.status(403).render('error', { message: 'Geen toegang: je hebt geen adminrechten in een server met de bot.' });
    next();
  }

  // ── Routes ──────────────────────────────────────────────────────────────────
  app.get('/', (req, res) => res.redirect(req.isAuthenticated() ? '/dashboard' : '/login'));

  app.get('/login', (req, res) => res.render('login', { flash: req.flash('error') }));

  app.get('/auth/discord', passport.authenticate('discord'));
  app.get('/auth/discord/callback',
    passport.authenticate('discord', { failureRedirect: '/login', failureFlash: 'Login mislukt.' }),
    (req, res) => res.redirect('/dashboard')
  );

  app.get('/logout', (req, res) => {
    req.logout(() => res.redirect('/login'));
  });

  // Dashboard home — list guilds
  app.get('/dashboard', isAdmin, (req, res) => {
    const botGuilds = client.guilds.cache;
    const userGuilds = (req.user.guilds || []).filter(g => {
      const perm = BigInt(g.permissions);
      return botGuilds.has(g.id) && (perm & BigInt(0x8)) === BigInt(0x8);
    });
    res.render('dashboard', { user: req.user, guilds: userGuilds });
  });

  // Guild message panel
  app.get('/dashboard/:guildId', isAdmin, async (req, res) => {
    const guild = client.guilds.cache.get(req.params.guildId);
    if (!guild) return res.status(404).render('error', { message: 'Server niet gevonden.' });
    const channels = guild.channels.cache.filter(c => c.isTextBased()).map(c => ({ id: c.id, name: c.name }));
    res.render('guild', { user: req.user, guild: { id: guild.id, name: guild.name }, channels });
  });

  // API: send a message or embed
  app.post('/api/send', isAdmin, async (req, res) => {
    try {
      const { guildId, channelId, type, content, embed } = req.body;
      const guild = client.guilds.cache.get(guildId);
      if (!guild) return res.status(404).json({ ok: false, error: 'Server niet gevonden' });
      const channel = guild.channels.cache.get(channelId);
      if (!channel) return res.status(404).json({ ok: false, error: 'Kanaal niet gevonden' });

      if (type === 'text') {
        await channel.send(content);
      } else if (type === 'embed') {
        const { EmbedBuilder } = require('discord.js');
        const e = new EmbedBuilder();
        if (embed.title) e.setTitle(embed.title);
        if (embed.description) e.setDescription(embed.description);
        if (embed.color) e.setColor(parseInt(embed.color.replace('#', ''), 16));
        if (embed.footer) e.setFooter({ text: embed.footer });
        if (embed.image) e.setImage(embed.image);
        if (embed.thumbnail) e.setThumbnail(embed.thumbnail);
        if (embed.fields && Array.isArray(embed.fields)) {
          embed.fields.forEach(f => { if (f.name && f.value) e.addFields({ name: f.name, value: f.value, inline: !!f.inline }); });
        }
        e.setTimestamp();
        await channel.send({ embeds: [e] });
      }

      res.json({ ok: true });
    } catch (err) {
      console.error(err);
      res.status(500).json({ ok: false, error: err.message });
    }
  });

  // API: get channels for a guild (AJAX)
  app.get('/api/channels/:guildId', isAdmin, (req, res) => {
    const guild = client.guilds.cache.get(req.params.guildId);
    if (!guild) return res.status(404).json({ error: 'Niet gevonden' });
    const channels = guild.channels.cache.filter(c => c.isTextBased()).map(c => ({ id: c.id, name: c.name }));
    res.json(channels);
  });

  const PORT = process.env.DASHBOARD_PORT || 3000;
  app.listen(PORT, () => console.log(`🖥️  Dashboard draait op http://localhost:${PORT}`));
};
