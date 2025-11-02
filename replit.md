# Christmas Discord Bot

## Overview
This project is a comprehensive Discord bot designed to host an interactive Christmas event. It features 16 major interactive systems including a button-based shop, dual currency economy (snowflakes and cookies), gift gambling, Secret Gifters, multiplayer snowman building, Reindeer Rodeo racing, crafting, weather alerts, Elf Emoji Storm, North Pole News, and automated Christmas polls. The bot utilizes interactive buttons, displays a custom Christmas tree image, and automatically saves all user progress to persistent JSON storage. The project aims to provide an engaging and feature-rich festive experience for Discord communities.

## User Preferences
- Button-based interactions preferred over text commands
- Visual feedback with emojis and images
- Collaborative multiplayer systems
- Multiple currency types for varied gameplay
- Automated events and news broadcasts

## Recent Changes
- **November 2, 2025** (Update 3): Economy Balance & New Cookie Roles
  - **BALANCED**: All role prices significantly increased (3x) to make them more challenging to obtain
    - Snowflake roles now range from 1,500 to 12,000 ❄️
    - Cookie roles now range from 600 to 5,000 🍪
  - **NEW**: 8 additional cookie-based roles added to the shop:
    - 🧁 Gingerbread Baker (600 🍪)
    - 🎨 Elf Artisan (1,000 🍪)
    - 🔔 Jingle Bell Champion (1,500 🍪)
    - 🌙 North Star Navigator (1,800 🍪)
    - 🎭 Carol Conductor (2,000 🍪)
    - 👑 Winter Royalty (2,500 🍪)
    - ⚡ Blizzard Legend (3,000 🍪)
    - 🏆 Christmas Champion (5,000 🍪)
  - **IMPROVED**: Cookie economy now has more value and variety with 10 total cookie-based roles

- **November 2, 2025** (Update 2): MAJOR Feature Expansion & Bug Fixes
  - **FIXED**: Duel tie-handling bug - games ending in ties now properly return bets to both players
  - **FIXED**: Better error handling for corrupted JSON - automatic backup creation before reset
  - **NEW**: Christmas Advent Calendar, Hot Chocolate Brewing, Gift Wrapping Service, Santa's Workshop Quests, Gingerbread House Competition

- **November 2, 2025** (Update 1): Command Cooldowns & Special Snowball Mechanics
  - **NEW**: Cooldowns added to prevent command spam (30s-2min depending on command)
  - **NEW**: Special snowball feature - Specific user IDs have 100% hit rate

## System Architecture

### UI/UX Decisions
The bot heavily relies on interactive button-based interfaces for user interaction, replacing traditional text commands. Visual feedback is provided through emojis, images (e.g., custom Christmas tree), and animated elements, such as those used in gift gambling. Collaborative multiplayer systems and automated event broadcasts are key to the user experience.

### Technical Implementations
- **Core Features**:
    - **Interactive Shop**: Button-based interface with categories, pagination, and dual currency support.
    - **Dual Currency Economy**: Snowflakes and Cookies are tracked, earned, and spent across various features.
    - **Persistent Data Storage**: All game data is saved to `/data/gamedata.json` with robust merge logic and auto-saving.
    - **Discord.js Collectors**: Used for handling button interactions efficiently.
    - **Custom Christmas Tree**: An image (`attached_assets/image_1761924468534.png`) is displayed and levels up with user activity.
    - **User Migration**: Ensures new data fields are added to existing user profiles seamlessly.
- **Christmas Event Features**:
    - **Gift Gambling**: Features 2-second animations and diverse rewards.
    - **Secret Gifters**: Admin-selected mystery gifters with user guessing mechanics.
    - **Multiplayer Snowman**: Collaborative button-based building.
    - **Reindeer Rodeo**: Racing minigame with interactive join/move buttons.
    - **Crafting System**: Materials, 12 recipes, and 4 gift rarities.
    - **Weather Alerts**: Random events with reward multipliers.
    - **Elf Emoji Storm**: Collaborative event with Santa gift drops.
    - **North Pole News**: Hourly broadcasts to a dedicated channel with role pings.
    - **Christmas Advent Calendar**: Daily rewards in December.
    - **Hot Chocolate Brewing**: Collect ingredients and brew recipes.
    - **Gift Wrapping Service**: Users can wrap gifts for friends to give bonus currency.
    - **Santa's Workshop Quests**: Daily quests tracking various activities.
    - **Gingerbread House Competition**: Timed building competition.
    - **Accessory Equipping**: Allows users to equip purchased roles, changing nicknames and broadcasting notifications.

### System Design Choices
- **Event-Driven Architecture**: Utilizes Discord's event system for interactions and scheduled tasks.
- **Modular Design**: Features are implemented as distinct systems, allowing for easier management and expansion.
- **Robust Error Handling**: Includes mechanisms like automatic backup creation for corrupted JSON files.
- **Cooldowns**: Implemented on various commands to prevent spam and balance gameplay.
- **Admin Tools**: Provides commands for currency management, event spawning, and tree modifiers.

## External Dependencies
- **Node.js**: Runtime environment.
- **Discord.js**: JavaScript library for interacting with the Discord API.
- **Discord API**: For bot operations, interactions, and server management.
- **JSON Files**: Used for persistent data storage (`/data/gamedata.json`).
- **Custom Assets**: `attached_assets/image_1761924468534.png` for the Christmas tree image.