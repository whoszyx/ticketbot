<div align="center">

# 🎫 Premium Ticket Bot

**A production-grade Discord ticket system with a luxury-dark visual identity.**

Canvas-generated graphics · SQLite persistence · Slash-command setup · Prefix command suite

[![Node.js](https://img.shields.io/badge/Node.js-%E2%89%A520-339933?style=flat-square&logo=node.js&logoColor=white)](https://nodejs.org)
[![discord.js](https://img.shields.io/badge/discord.js-v14-5865F2?style=flat-square&logo=discord&logoColor=white)](https://discord.js.org)
[![better-sqlite3](https://img.shields.io/badge/SQLite-better--sqlite3-003B57?style=flat-square&logo=sqlite&logoColor=white)](https://github.com/WiseLibs/better-sqlite3)
[![License](https://img.shields.io/badge/license-MIT-7770D9?style=flat-square)](LICENSE)

[Features](#-features) · [Installation](#-installation) · [Setup Guide](#-setup-guide) · [Commands](#-commands) · [Troubleshooting](#-troubleshooting)

</div>

 <p align="center">
  <img src="./bnner.jpg" alt="random.exe — Pull the feed. Own the file." width="100%">
</p>

---

## ✨ Features

### 🎨 Visual Identity
- **Canvas-rendered graphics** — no external image APIs, everything is drawn programmatically
  - Ticket panels with server branding and metallic decorative elements
  - Welcome images for each new ticket (avatar, ticket number, category)
  - Statistics dashboards with performance metrics
  - Transcript covers and rating cards
- **Luxury dark theme** — pure black backgrounds, indigo gradients, glassmorphism panels, floating metallic coins
- **Consistent design system** — every embed and every image shares the same palette and typography

### 🎫 Ticket Engine
- Multiple ticket categories, each with independent settings
- Personalized welcome messages + welcome images
- Automatic ticket numbering (`#1`, `#2`, …)
- Interactive control panel (Close · Claim · Unclaim · Add Member · Transcript · Reopen)
- Ticket priorities (`low` · `normal` · `high` · `urgent`)
- Internal staff notes and per-ticket reasons
- Member add/remove, channel rename, ticket transfer
- Ticket reopening and deletion
- Cooldowns, user limits, staff limits
- Blacklist system
- Automatic inactivity detection & auto-close (configurable)

### 🖥️ Configuration
- **One `/setup` command** opens a beautiful dashboard with interactive buttons
- Roles · Channels · Limits · Categories · Behavior · Prefix · Panels · Danger Zone
- Every submenu navigable with **Back** buttons
- Modals for every input, with validation and helpful error messages
- **Danger zone** for reset & full wipe (with confirmation buttons)
- Ephemeral responses so configuration never clutters channels

### 📄 Transcripts & Logging
- **HTML transcripts** — dark-themed, styled to match the bot's identity
- **TXT transcripts** — plain text for lightweight archiving
- Auto-generated on ticket close, saved to `storage/transcripts/`
- Metadata stored in SQLite
- Configurable log channel for every ticket event

### 📊 Analytics
- Ticket statistics (total, open, closed, claimed, average rating)
- Staff leaderboard and per-staff performance
- User ticket history
- Rating system (1–5 stars with optional feedback)
- Daily / weekly / monthly aggregations

### 🔒 Security
- Centralized permission system (owner · admin · manager · support · user)
- All actions gated by Discord permissions + role checks
- Strict input validation for all IDs and arguments
- No trust of user-supplied values
- Transactions for critical database operations
- Graceful error handling on every interaction

### ⚡ Reliability
- **better-sqlite3** with WAL mode for fast, safe concurrent access
- Prepared statements everywhere
- Automatic migrations
- Foreign keys enforced
- Graceful shutdown on SIGINT/SIGTERM
- Unhandled rejection / exception logging
- No blocking operations on the event loop

---

## 📋 Requirements

| Requirement | Version |
|---|---|
| Node.js | ≥ 20 (tested on Node 24) |
| npm | ≥ 9 |
| Discord bot token | [Create one →](https://discord.com/developers/applications) |
| OS | Windows / Linux / macOS |

---

## 🚀 Installation

### 1. Clone the repository

```bash
git clone https://github.com/whoszyx/ticketbot.git
cd ticketbot
```

### 2. Install dependencies

```bash
npm install
```

> `better-sqlite3` and `@napi-rs/canvas` ship prebuilt binaries for most platforms. If installation fails, install build tools:
> - **Windows**: `npm install --global windows-build-tools` (or use Visual Studio Build Tools)
> - **Debian/Ubuntu**: `sudo apt install build-essential python3`
> - **macOS**: `xcode-select --install`

### 3. Configure environment variables

```bash
cp .env.example .env
```

Edit `.env`:

```env
# Required
DISCORD_TOKEN=your_bot_token_here
CLIENT_ID=your_application_id_here

# Optional — use during development to register slash commands instantly
# in a single guild instead of waiting for global propagation
DEV_GUILD_ID=

# Optional — change the default command prefix
DEFAULT_PREFIX=!
```

### 4. Start the bot

```bash
npm start
```

Or for development with auto-reload:

```bash
npm run dev
```

You should see:

```
[2025-…] OK    Database migrated
[2025-…] OK    Loaded N prefix, 1 slash commands
[2025-…] INFO  Event registered: interactionCreate
[2025-…] OK    Logged in as YourBot#0000
[2025-…] OK    Slash commands registered
```

---

## ⚙️ Discord Developer Portal Setup

### 1. Create the application

1. Go to [discord.com/developers/applications](https://discord.com/developers/applications)
2. Click **New Application** → name it → **Create**
3. Go to **Bot** → **Add Bot**

### 2. Enable required intents

On the **Bot** page, under **Privileged Gateway Intents**, enable:

- ✅ **Message Content Intent** *(required for prefix commands)*
- ✅ **Server Members Intent** *(required for permission checks)*

### 3. Copy your credentials

- **Bot Token** → **Bot** → **Reset Token** → copy into `.env` as `DISCORD_TOKEN`
- **Application ID** → **General Information** → **Application ID** → copy into `.env` as `CLIENT_ID`

### 4. Invite the bot

Replace `YOUR_CLIENT_ID` with your Application ID:

```
https://discord.com/api/oauth2/authorize?client_id=YOUR_CLIENT_ID&permissions=8&scope=bot%20applications.commands
```

### Required Bot Permissions

| Permission | Why |
|---|---|
| **Manage Channels** | Create/delete ticket channels |
| **Manage Roles** | Set ticket channel permission overwrites |
| **View Channels** | See configured channels |
| **Send Messages** | Respond to commands |
| **Embed Links** | Send embeds |
| **Attach Files** | Upload Canvas images & transcripts |
| **Read Message History** | Record ticket messages for transcripts |
| **Manage Messages** | (optional) Clean up bot messages |

> **Administrator (8)** covers all of the above. You can remove it later once the bot is set up.

---

## 🎯 Setup Guide

Once the bot is invited, run these steps **in order** inside your server.

### Step 1 — Open the dashboard

```
/setup
```

You'll see a premium configuration panel with buttons for every subsystem.

### Step 2 — Create a ticket category channel

In Discord:
1. Right-click your server → **Create Category**
2. Name it something like `Tickets`
3. **Right-click the category → Copy ID** *(enable Developer Mode first: User Settings → Advanced → Developer Mode)*

### Step 3 — Configure ticket location

```
/setup → Channels → Ticket Location
```

Paste the category ID. This is where **every new ticket will be created**.

> ⚠️ **Required before publishing panels** — the bot will refuse to open tickets until this is set.

### Step 4 — Set log & transcript channels *(optional but recommended)*

```
/setup → Channels → Log Channel
/setup → Channels → Transcript Channel
```

Paste a **text channel ID** for each.

### Step 5 — Set support & staff roles

```
/setup → Roles → Support Role
/setup → Roles → Staff Role
```

Right-click each role → **Copy Role ID** → paste in the modal.

| Role | Permissions |
|---|---|
| **Support** | Can claim, close, and view tickets |
| **Staff** | All of the above + manage and view analytics |

### Step 6 — Create a ticket category

```
/setup → Categories → New Category
```

Fill in:
- **Name** — e.g. `General Support`
- **Emoji** — e.g. `🛠️`
- **Description** — shown in the panel
- **Max open** — per-user limit (default 3)

### Step 7 — Publish the panel

```
/setup → Publish Panel
```

Choose a channel from the dropdown → click **Publish Panel**. A Canvas-rendered panel with an **Open Ticket** button appears.

### Step 8 — Test it

Click **Open Ticket** → select a category → fill in the reason → your ticket channel is created inside the configured category.

> 🎉 **You're live.**

---

## 📖 Commands

### Slash Commands — Setup Only

| Command | Description |
|---|---|
| `/setup` | Open the configuration dashboard |

### Prefix Commands — Default prefix `!`

> Change with `/setup → Prefix` or `!prefix <new>`

#### General
| Command | Description |
|---|---|
| `!help` | Show all available commands |
| `!ping` | WebSocket & roundtrip latency |
| `!botinfo` | Bot stats and uptime |
| `!serverinfo` | Server info |
| `!invite` | Generate bot invite link |
| `!stats` | Ticket statistics |
| `!prefix <new>` | Change server prefix (admin) |

#### Ticket Management *(inside ticket channels)*
| Command | Description |
|---|---|
| `!ticket claim` | Claim the current ticket |
| `!ticket unclaim` | Unclaim the ticket |
| `!ticket close` | Close with a reason (modal) |
| `!ticket reopen` | Reopen a closed ticket |
| `!ticket delete` | Delete the channel |
| `!ticket add @user` | Add a member |
| `!ticket remove @user` | Remove a member |
| `!ticket rename <name>` | Rename the channel |
| `!ticket priority <level>` | `low` · `normal` · `high` · `urgent` |
| `!ticket reason <text>` | Update the ticket reason |
| `!ticket note <text>` | Add an internal note |
| `!ticket status` | Show ticket details |
| `!ticket maintenance` | Toggle maintenance mode |

#### Staff
| Command | Description |
|---|---|
| `!staff leaderboard` | Top staff by tickets closed |
| `!staff stats @user` | Per-staff performance |

#### Transcripts
| Command | Description |
|---|---|
| `!transcript [html\|txt]` | Generate a transcript of the current ticket |

#### User
| Command | Description |
|---|---|
| `!mytickets` | List your tickets |

#### Administration
| Command | Description |
|---|---|
| `!blacklist add @user [reason]` | Prevent a user from opening tickets |
| `!blacklist remove @user` | Unblacklist |
| `!blacklist list` | Show blacklisted users |

---

## 🗄️ Database

The bot uses **better-sqlite3** with **WAL mode** for fast, safe access.

- **Location**: `storage/data.db` (configurable via `DB_PATH`)
- **Migrations**: automatic on startup — safe to run against existing databases

### Schema Overview

| Table | Purpose |
|---|---|
| `guilds` | Per-guild core settings (prefix) |
| `guild_settings` | Extended settings (roles, channels, limits, toggles) |
| `ticket_panels` | Published panels |
| `ticket_categories` | Ticket categories |
| `tickets` | Ticket records |
| `ticket_members` | Added members per ticket |
| `ticket_claims` | Claim history |
| `ticket_messages` | Messages archived per ticket |
| `ticket_transcripts` | Transcript file metadata |
| `ticket_ratings` | User ratings & feedback |
| `ticket_notes` | Internal staff notes |
| `ticket_logs` | Event log |
| `staff_statistics` | Per-staff performance |
| `user_statistics` | Per-user ticket counts |
| `blacklists` | Blacklisted users per guild |

### Backup

```bash
cp storage/data.db storage/data.db.backup
cp storage/data.db-wal storage/data.db-wal.backup
cp storage/data.db-shm storage/data.db-shm.backup
```

To restore, stop the bot, copy the three files back, and restart.

---

## 📁 Project Structure

```
ticketbot/
├── src/
│   ├── index.js                # Entry point
│   ├── client.js               # Discord client factory
│   ├── config/defaults.js      # Colors, defaults, priorities
│   ├── commands/
│   │   ├── prefix/             # Prefix commands
│   │   └── slash/setup/        # The single /setup command
│   ├── events/                 # ready, messageCreate, interactionCreate, …
│   ├── systems/
│   │   ├── tickets/            # Creator, Claimer, Closer, Permissions
│   │   ├── transcripts/        # HTML & TXT generators
│   │   ├── ratings/
│   │   ├── statistics/
│   │   └── logging/
│   ├── canvas/
│   │   ├── CanvasManager.js    # Drawing primitives
│   │   └── renderers/          # Panel, Welcome, Statistics, Rating, Cover
│   ├── database/
│   │   ├── database.js         # Connection + migrations
│   │   └── repositories/       # Typed query helpers per domain
│   ├── handlers/               # Command, Event, Interaction routers
│   └── utils/                  # permissions, embeds, logger, validators, time
├── storage/
│   ├── data.db                 # SQLite database
│   ├── transcripts/            # Generated transcript files
│   └── cache/
├── .env.example
├── .gitignore
├── package.json
└── README.md
```

---

## 🛠️ Troubleshooting

### `SyntaxError: The requested module '…' does not provide an export named 'db'`

Your `src/database/database.js` is missing the `export const db = new Database(...)` line, or is a leftover stub. Replace it with the full version from the repo.

### Slash commands not appearing

- Ensure the bot was invited with the `applications.commands` scope
- Global commands can take **up to 1 hour** to propagate
- For instant registration during development, set `DEV_GUILD_ID` in `.env`

### Prefix commands not working

- **Message Content Intent** must be enabled in the Discord Developer Portal → Bot
- Check the prefix with `/setup → Prefix` or type `!help`
- Bot must have **Read Messages** in the channel

### `Unknown interaction` error when clicking buttons

- Usually means **two bot processes** are running. Kill all node processes:
  - Windows: `Get-Process node | Stop-Process -Force`
  - macOS/Linux: `pkill -f node`
- Restart `npm start` **once**
- Also check you didn't run the bot from two terminals / two hosts with the same token

### Tickets are created in random channels

- You haven't set **Ticket Location**. Run `/setup → Channels → Ticket Location` and paste a category ID
- The bot **refuses** to open tickets if this isn't set — no more random channel placement

### Canvas errors / images fail to render

- `@napi-rs/canvas` needs a working `node_modules`. Reinstall:
  ```bash
  rm -rf node_modules package-lock.json
  npm install
  ```
- Optional: drop `Inter-Bold.ttf` and `Inter-Regular.ttf` into `src/canvas/fonts/` for the premium typography

### `SQLITE_BUSY` errors

- Usually means two instances are writing to the same database file
- Ensure only **one** bot process runs per `storage/data.db`
- WAL mode is enabled, so concurrent reads are fine — just not concurrent writers

### Permissions errors when creating ticket channels

Ensure the bot:
- Has **Manage Channels** in the configured Ticket Location category
- Is **above** any role whose permissions it needs to modify
- Can **View Channel** in the Ticket Location category

---

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feature/my-feature`
3. Commit your changes: `git commit -m "feat: add my feature"`
4. Push: `git push origin feature/my-feature`
5. Open a Pull Request

Please keep PRs focused — one feature or fix per PR.

---

## 📄 License

MIT © [whoszyx](https://github.com/whoszyx)

---

## 🙏 Acknowledgements

- [discord.js](https://discord.js.org) — Discord API wrapper
- [better-sqlite3](https://github.com/WiseLibs/better-sqlite3) — Fast SQLite bindings
- [@napi-rs/canvas](https://github.com/Brooooooklyn/canvas) — Native Canvas for Node.js
- [Inter](https://rsms.me/inter/) — Typography

<div align="center">

**[⬆ Back to top](#-premium-ticket-bot)**

Made with 🖤 and a lot of indigo gradients

</div>
