# Christmas Discord Bot

## Overview
A comprehensive Christmas event Discord bot featuring 16 major interactive systems including button-based shop interface, dual currency economy (snowflakes + cookies), gift gambling, Secret Gifters, multiplayer snowman building, Reindeer Rodeo racing, crafting system, weather alerts, Elf Emoji Storm, North Pole News, and automated Christmas polls. The bot uses interactive buttons instead of text commands and displays a custom Christmas tree image. All progress is automatically saved to persistent JSON storage.

## Current State
- Bot fully transformed for Christmas event with 16 major interactive systems
- Persistent data storage using JSON files in `/data` directory with proper merge logic
- Custom Christmas tree image integration (`attached_assets/image_1761924468534.png`)
- Interactive button-based UI throughout (shop, snowman, reindeer, gambling)
- Dual currency system (snowflakes + cookies)
- 5 new Christmas event roles with specific role IDs
- Ready to run with Discord token

## Recent Changes
- **November 2, 2025**: Command Cooldowns & Special Snowball Mechanics
  - **NEW**: Cooldowns added to prevent command spam
    - `!catch` - 30 second cooldown
    - `!snowball` - 10 second cooldown
    - `!gamblegift` - 60 second cooldown
    - `!buildsnowman` - 2 minute cooldown
  - **NEW**: Special snowball feature - Users with IDs 1198343958242267358 and 1084780104284110858 have 100% hit rate
  - **IMPROVED**: All cooldowns display remaining time in user-friendly format

- **October 31, 2025** (Evening - Update 2): Admin Tools & Chat Rewards
  - **NEW**: Admin Commands - Give currencies and spawn events manually
    - `!givesnowflakes @user <amount>` - Give snowflakes to any user
    - `!givecookies @user <amount>` - Give cookies to any user
    - `!spawnevent <type>` - Spawn events (weather, avalanche, elfstorm, poll)
  - **NEW**: Exchange System - `!exchange <cookies>` to trade 50 ❄️ for 1 🍪
  - **NEW**: Chat Rewards - Earn 3-7 snowflakes and 1-2 cookies per message (1 min cooldown)
  - **IMPROVED**: Weather multipliers now apply to chat rewards
  - **IMPROVED**: Legacy user migration ensures all cooldowns work properly

- **October 31, 2025** (Evening - Update 1): Bug Fixes & New Features Update
  - **FIXED**: Shop roles tab navigation - roles category no longer returns to main menu
  - **FIXED**: Duplicate messages issue - proper interaction handling prevents double replies
  - **NEW**: Accessory Equipping System - equip purchased roles to show off with nickname changes
  - **NEW**: Role Ping Notifications - broadcasts to channel when accessories are equipped
  - **NEW**: Inventory Command (`!inventory`) - view all owned items, currencies, and equipped accessories
  - **NEW**: Equip/Unequip Commands (`!equip`, `!unequip`) - manage role accessories
  - **NEW**: Cookie-Based Shop Items - 6 new items purchasable with cookies (2 roles, 2 upgrades, 2 decorations)
  - **NEW**: Enhanced Leaderboard - filter by category (snowflakes, cookies, hits, tree, reindeer)
  - **IMPROVED**: Dual currency support in all purchase flows (both commands and buttons)
  - **IMPROVED**: Owned roles tracking for all purchases
  - **IMPROVED**: Better error handling with proper refunds for correct currency

- **October 31, 2025** (Morning): MAJOR Christmas Event Update
  - Replaced ASCII tree with custom Christmas tree image
  - Converted shop from text commands to interactive button-based interface with categories
  - Added shop pagination system (6 items per page, Previous/Next buttons, Back to Categories button)
  - Added 5 new Christmas event roles (Cookie Crusher, Raindeers, Firecrackers, Gift Master, Master Snowballer) with specific IDs
  - Implemented dual currency system (snowflakes + cookies)
  - Added gift gambling with 2-second animations and multiple reward types
  - Created Secret Gifters system with admin selection and guessing mechanics
  - Enhanced tree decorations to display in embed with global tree tracking
  - Added tree XP notifications (10+ XP) to channel 1414699786745024612
  - Implemented gift prefix system for adding emoji to nicknames
  - Redesigned snowman building as button-based multiplayer collaborative system
  - Created automated Christmas poll system posting to channel 1414699786745024612
  - Built Reindeer Rodeo minigame with racing mechanics and join/move buttons
  - Implemented crafting system with materials, 4 gift rarities, and 12 recipes
  - Created weather alerts system with random events and reward multipliers
  - Built Elf Emoji Storm collaborative event with Santa gift drops
  - Implemented North Pole News with hourly broadcasts to channel 1396482612247134348 with role ping 1433844612002218014
  - Fixed critical data persistence bug by implementing proper merge logic in loadData()
  - Added user migration to ensure existing users get new fields (cookies, materials, gifts)

- **October 28, 2025**: Initial bot creation with complete feature set
  - Level-up tree system with auto-posting
  - Snowball fight mechanics with physics-based combat
  - Snowflake currency economy
  - Shop system
  - Leaderboards and statistics
  - Daily rewards and mini-games

## Project Architecture

### Core Features
1. **Christmas Tree System** - Community tree with custom image, levels up as users interact, posts XP notifications (10+) to channel 1414699786745024612
2. **Interactive Shop** - Button-based interface with categories (roles, upgrades, decorations), pagination (6 items per page), Previous/Next navigation, and Back to Categories button
3. **Dual Currency Economy** - Snowflakes (primary) + Cookies (secondary) with multiple earning methods
4. **Snowball Fights** - Combat system with accuracy, dodging, upgrades, and statistics
5. **Leaderboards** - Rankings by snowflakes and combat stats
6. **Achievements** - Unlock badges for milestones

### Christmas Event Features
7. **Gift Gambling** - Bet snowflakes with 2-second animation, win powerup items or bonus currencies
8. **Secret Gifters** - Admin-selected mystery gifters, users guess for rewards
9. **Tree Decorations** - Enhanced system showing decorations in tree embed with global tracking
10. **Gift Prefix System** - Add emoji prefixes to nicknames based on gifts received
11. **Multiplayer Snowman** - Button-based collaborative building with part contributions
12. **Christmas Polls** - Automated polls with reactions posted to channel 1414699786745024612
13. **Reindeer Rodeo** - Racing minigame with join/move buttons and distance tracking
14. **Crafting System** - 12 recipes with materials and 4 gift rarities (Common, Rare, Epic, Legendary)
15. **Weather Alerts** - Random weather events with bonus multipliers for snowflakes/cookies
16. **Elf Emoji Storm** - Collaborative emoji tracking with Santa gift drops
17. **North Pole News** - Hourly news broadcasts to channel 1396482612247134348 with role 1433844612002218014

### Additional Features
18. **Accessory Equipping** - Equip purchased roles as accessories with nickname changes and role ping notifications
19. **Chat Rewards** - Earn snowflakes and cookies by chatting (1 minute cooldown, weather multipliers apply)
20. **Currency Exchange** - Trade snowflakes for cookies at 50:1 ratio
21. **Daily Rewards** - Login streaks with increasing bonuses
22. **Mining** - Periodic resource gathering with cooldowns
23. **Trivia** - Question/answer game with rewards
24. **Duels** - 1v1 battles with betting
25. **Gifting** - Transfer snowflakes between users
26. **Avalanche Events** - Random server-wide bonus events
27. **Stats Tracking** - Comprehensive user statistics with inventory view
28. **Admin Commands** - Currency management, event spawning, and tree modifiers
29. **Filtered Leaderboards** - Category-specific rankings (snowflakes, cookies, hits, tree contributions, reindeer wins)

### Christmas Roles (Event-Specific)
- **Cookie Crusher** (Role ID: 1433844421659824199) - 500 cookies
- **Raindeers** (Role ID: 1433844516300165161) - 300 cookies
- **Firecrackers** (Role ID: 1433844544565870675) - 250 cookies
- **Gift Master** (Role ID: 1433844655186088027) - 200 cookies
- **Master Snowballer** (Role ID: 1433844611292516402) - 150 cookies

### Channel Configuration
- **Notifications/Polls Channel**: 1414699786745024612 (tree XP notifications, Christmas polls)
- **North Pole News Channel**: 1396482612247134348 with role ping 1433844612002218014

### Data Structure
- Persistent JSON storage in `/data/gamedata.json`
- Proper merge logic to preserve new features on load
- Auto-saves every minute and on important events
- Tracks users, tree progress, shop items, crafting recipes, and dynamic game state
- User migration ensures existing users get new fields (cookies, materials, gifts)

### Technical Implementation
- Button-based interactions using Discord.js collectors
- Shop pagination system (6 items per page, Previous/Next navigation, page indicators)
- Custom Christmas tree image display (`attached_assets/image_1761924468534.png`)
- Dual currency tracking (snowflakes + cookies)
- Material/crafting system with rarities
- Collaborative multiplayer events (snowman, elf storm)
- Random event systems (weather, avalanche)
- Automated scheduled events (polls, news)
- Nickname prefix modification for gifts

## Commands
### Core Commands
- `!help` - View all commands with categories
- `!tree` - View community tree with custom Christmas image and decorations
- `!snowflakes [@user]` - Check snowflake balance
- `!cookies [@user]` - Check cookie balance
- `!daily` - Claim daily reward (snowflakes + cookies)
- `!shop` - Open interactive button-based shop with categories
- `!buy <item_id>` - Purchase an item (supports both snowflakes and cookies)
- `!inventory` - View your full inventory (currencies, roles, upgrades, equipped accessory)
- `!snowball @user` - Throw snowball at user
- `!duel @user <bet>` - Start duel battle
- `!leaderboard [category]` - View rankings (optional: snowflakes, cookies, hits, tree, reindeer)
- `!stats [@user]` - View comprehensive statistics
- `!achievements` - View unlocked achievements

### Accessory Commands (NEW)
- `!equip [role_id]` - Equip a purchased role as an accessory (shows list if no ID provided)
- `!unequip` - Remove equipped accessory

### Christmas Event Commands
- `!gamblegift` - Gamble 100 snowflakes for mystery gifts (2-second animation)
- `!secretgifter @user` - Admin: Set secret gifter
- `!sendgift @user <message>` - Send secret gift (secret gifter only)
- `!guessgifter @user` - Guess who the secret gifter is
- `!setgiftprefix <emoji>` - Set emoji prefix for nickname
- `!buildsnowman` - Start multiplayer snowman building (buttons)
- `!reindeer` - Start Reindeer Rodeo race (buttons)
- `!craft [recipe_id]` - View craftable gifts or craft specific recipe
- `!materials` - View collected crafting materials
- `!gifts` - View your gifts inventory
- `!opengift <number>` - Open a specific gift

### Other Commands
- `!trivia` - Answer trivia questions
- `!mine` - Mine resources with cooldown
- `!gift @user <amount>` - Gift snowflakes to another user
- `!catch` - Catch avalanche during events
- `!exchange <cookies>` - Exchange 50 snowflakes for 1 cookie

### Admin Commands
- `!treemodifier <x>` - Set XP multiplier (admin)
- `!givesnowflakes @user <amount>` - Give snowflakes to a user
- `!givecookies @user <amount>` - Give cookies to a user
- `!spawnevent <type>` - Spawn event manually (weather/avalanche/elfstorm/poll)

## Setup Requirements
- Node.js 20
- Discord.js library
- Discord bot token (set as DISCORD_TOKEN environment variable)
- Discord integration configured
- Custom Christmas tree image in `attached_assets/image_1761924468534.png`
- Proper channel permissions for:
  - Channel 1414699786745024612 (notifications/polls)
  - Channel 1396482612247134348 (North Pole News)
- Role management permissions for 5 Christmas event roles

## User Preferences
- Button-based interactions preferred over text commands
- Visual feedback with emojis and images
- Collaborative multiplayer systems
- Multiple currency types for varied gameplay
- Automated events and news broadcasts
