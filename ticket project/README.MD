# Premium Ticket Bot

A production-grade Discord ticket bot with a luxury-dark visual identity, Canvas-generated graphics, slash-command setup, and a full prefix command suite.

## Features
- Slash `/setup` configuration system (categories, roles, logs, limits, etc.)
- Prefix-based ticket operations (`!ticket claim`, `!ticket close`, …)
- Canvas graphics: panels, welcome images, stats, transcripts, ratings, staff performance
- SQLite persistence via `better-sqlite3`
- HTML & TXT transcripts with dark theme
- Ratings, staff stats, user stats, blacklist, priorities, notes, logs
- WAL mode, foreign keys, prepared statements, transactions

## Requirements
- Node.js 20+ (tested on Node 24)
- A Discord bot with intents: `Guilds`, `GuildMessages`, `MessageContent`, `GuildMembers`
- Bot permissions: `Manage Channels`, `Manage Roles`, `Send Messages`, `Read History`, `Attach Files`

## Installation
```bash
git clone <repo>
cd premium-ticket-bot
npm install
cp .env.example .env
# fill DISCORD_TOKEN and CLIENT_ID
npm start
```

## Discord Portal Setup
1. Create app → Bot → copy Token into `.env`
2. Enable **Message Content Intent** in Bot settings
3. Invite with scope `bot applications.commands` and permissions `8`

## First-run Setup
```
/setup status                     # verify config
/setup roles                      # set support/staff roles
/setup logs                       # set log channel
/setup category                   # create ticket category
/setup panel                      # publish a panel in a channel
!prefix ?                         # change prefix (admin)
```

## Command Overview
- **Slash (setup only)**: `/setup …`
- **Prefix**: `!help`, `!ticket close|claim|unclaim|add|remove|rename|priority|note|status|maintenance`, `!staff leaderboard|stats`, `!blacklist add|remove|list`, `!mytickets`, `!ticketstats`, `!transcript [html|txt]`

## Database
`better-sqlite3` at `storage/data.db` with WAL. Tables: `guilds, guild_settings, ticket_panels, ticket_categories, tickets, ticket_members, ticket_claims, ticket_messages, ticket_transcripts, ticket_ratings, ticket_notes, ticket_logs, staff_statistics, user_statistics, blacklists`.

## Troubleshooting
- **Slash commands missing** → bot needs `applications.commands` scope; wait a few minutes, or set `DEV_GUILD_ID` in `.env` for instant registration.
- **Prefix commands not firing** → ensure Message Content Intent is enabled.
- **Canvas errors** → install `@napi-rs/canvas` (prebuilt); if you need custom fonts, drop `Inter-Bold.ttf` / `Inter-Regular.ttf` in `src/canvas/fonts/`.
- **SQLITE_BUSY** → ensure only one instance runs; WAL is enabled.