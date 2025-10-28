# Winter Discord Bot

## Overview
A feature-rich Discord bot with a winter theme that includes a community level-up tree system, snowball fights, snowflake currency economy, shop system, and many interactive mini-games. All progress is automatically saved to persistent JSON storage.

## Current State
- Bot is fully implemented with all core features and 12+ additional features
- Persistent data storage using JSON files in `/data` directory
- Ready to run with Discord token

## Recent Changes
- **October 28, 2025**: Initial bot creation with complete feature set
  - Level-up tree system with auto-posting to channel 1432733647663927347
  - Snowball fight mechanics with physics-based combat
  - Snowflake currency economy with multiple earning methods
  - Shop system with roles, upgrades, and decorations
  - Leaderboard and statistics tracking
  - Daily rewards with login streaks
  - Mini-games: trivia, snowman building, mining, duels
  - Avalanche random events
  - Achievement system
  - Gift system for transferring snowflakes

## Project Architecture

### Core Features
1. **Tree System** - Community tree that levels up as users interact, posts updates to specific channel
2. **Snowball Fights** - Combat system with accuracy, dodging, upgrades, and statistics
3. **Economy** - Snowflake currency with earning, spending, and gifting
4. **Shop** - Purchase roles, upgrades, and decorations
5. **Leaderboards** - Rankings by snowflakes and combat stats
6. **Achievements** - Unlock badges for milestones

### Additional Features
7. **Daily Rewards** - Login streaks with increasing bonuses
8. **Mining** - Periodic resource gathering with cooldowns
9. **Trivia** - Question/answer game with rewards
10. **Snowman Building** - Collection game to build complete snowman
11. **Duels** - 1v1 battles with betting
12. **Gifting** - Transfer snowflakes between users
13. **Avalanche Events** - Random server-wide bonus events
14. **Stats Tracking** - Comprehensive user statistics
15. **Upgrades** - Purchase combat improvements
16. **Decorations** - Customize tree appearance
17. **Cold Streak** - Consecutive login tracking
18. **Admin Commands** - Tree modifier for XP events

### Data Structure
- Persistent JSON storage in `/data/gamedata.json`
- Auto-saves every minute and on important events
- Tracks users, tree progress, shop items, and game state

## Commands
- `!help` - View all commands
- `!tree` - View community tree
- `!snowflakes [@user]` - Check balance
- `!daily` - Claim daily reward
- `!shop` - View shop items
- `!buy <id>` - Purchase item
- `!snowball @user` - Throw snowball
- `!duel @user <bet>` - Start duel
- `!leaderboard` - View rankings
- `!stats [@user]` - View statistics
- `!achievements` - View achievements
- `!trivia` - Answer trivia
- `!mine` - Mine snowflakes
- `!gift @user <amount>` - Gift snowflakes
- `!buildsnowman` - Build snowman
- `!catch` - Catch avalanche (during events)
- `!treemodifier <x>` - Set XP multiplier (admin)

## Setup Requirements
- Node.js 20
- Discord.js library
- Discord bot token (set as DISCORD_TOKEN environment variable)
- Discord integration configured
