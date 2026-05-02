# 🤖 Discord Bot met Web Dashboard

Een complete Discord bot met:
- 🛡️ **Moderatie** — ban, kick, mute (timeout), warn
- 🎵 **Muziek** — YouTube via `/play`, skip, stop, queue
- 🎮 **Fun** — 8ball, coinflip, steen-papier-schaar
- ⚙️ **Custom commands** — sla eigen tekst-reacties op
- 🖥️ **Web Dashboard** — stuur berichten/embeds vanuit de browser

---

## 📦 Installatie

### 1. Vereisten
- Node.js 18 of hoger
- FFmpeg (voor muziek)

**FFmpeg installeren:**
```bash
# Windows: download van https://ffmpeg.org/download.html en voeg toe aan PATH
# Linux:
sudo apt install ffmpeg
# Mac:
brew install ffmpeg
```

### 2. Afhankelijkheden installeren
```bash
npm install
```

### 3. Discord bot aanmaken
1. Ga naar https://discord.com/developers/applications
2. Klik **New Application** → geef een naam
3. Ga naar **Bot** tab → klik **Add Bot**
4. Kopieer het **Token** (bewaar dit geheim!)
5. Zet alle **Privileged Gateway Intents** aan (Server Members, Message Content)
6. Ga naar **OAuth2 → General**:
   - Voeg redirect toe: `http://localhost:3000/auth/discord/callback`
   - Kopieer **Client ID** en **Client Secret**

### 4. Bot toevoegen aan server
Ga naar **OAuth2 → URL Generator**:
- Scopes: `bot`, `applications.commands`
- Permissions: `Administrator` (of specifieke rechten)
- Open de gegenereerde link en voeg de bot toe

### 5. .env bestand aanmaken
```bash
cp .env.example .env
```
Vul in `.env` in:
```
DISCORD_TOKEN=jouw_bot_token
CLIENT_ID=jouw_application_id
CLIENT_SECRET=jouw_client_secret
SESSION_SECRET=een_willekeurige_lange_string
DASHBOARD_PORT=3000
CALLBACK_URL=http://localhost:3000/auth/discord/callback
```

### 6. Starten
```bash
npm start
# of voor development (auto-herstart):
npm run dev
```

---

## 🖥️ Dashboard gebruiken

1. Ga naar `http://localhost:3000`
2. Log in met Discord
3. Kies je server
4. Stuur tekst of embed-berichten met de visuele builder

### Dashboard functies:
- **Kanaal kiezen** uit alle tekstkanalen
- **Tekst bericht** sturen met formatting shortcuts
- **Embed builder** met:
  - Titel, beschrijving, kleur
  - Thumbnail en afbeelding
  - Meerdere velden (inline of niet)
  - Footer tekst
- **Live voorbeeld** van hoe je embed eruit ziet
- **Snelkoppelingen**: ⏰ huidige tijd, 📅 datum, vet, cursief, etc.

---

## 📋 Slash commando's

| Commando | Beschrijving |
|---|---|
| `/play <query>` | Speel muziek af (YouTube naam of link) |
| `/skip` | Sla huidig nummer over |
| `/stop` | Stop muziek en verlaat kanaal |
| `/queue` | Bekijk de wachtrij |
| `/ban @user [reden]` | Ban een gebruiker |
| `/kick @user [reden]` | Kick een gebruiker |
| `/mute @user <duur> [reden]` | Geef timeout |
| `/warn add @user <reden>` | Geef waarschuwing |
| `/warn list @user` | Bekijk waarschuwingen |
| `/warn clear @user` | Verwijder waarschuwingen |
| `/8ball <vraag>` | Magische 8-ball |
| `/coinflip` | Gooi een munt |
| `/rps` | Steen-papier-schaar |
| `/customcmd add <naam> <reactie>` | Voeg custom commando toe |
| `/customcmd use <naam>` | Gebruik custom commando |
| `/customcmd list` | Bekijk alle custom commando's |
| `/help` | Overzicht van alle commando's |

---

## 📁 Projectstructuur

```
discord-bot/
├── index.js              # Hoofdbestand
├── .env                  # Configuratie (aanmaken via .env.example)
├── commands/
│   ├── moderation/       # ban, kick, mute, warn
│   ├── music/            # play, skip, stop, queue
│   ├── fun/              # 8ball, coinflip, rps
│   └── utility/          # help, customcmd
├── events/               # ready, interactionCreate, guildMemberAdd
├── data/                 # JSON opslag (warnings, custom commands)
└── dashboard/
    ├── server.js          # Express server + OAuth2
    ├── views/             # EJS templates
    └── public/css/        # Styling
```

---

## 🔒 Veiligheid
- Sla je `.env` bestand **nooit** op in Git — voeg `.env` toe aan `.gitignore`
- Het dashboard is alleen toegankelijk voor server-admins die de bot hebben
