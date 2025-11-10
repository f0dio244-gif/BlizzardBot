# Christmas Discord Bot

## Overview
This project is a comprehensive Discord bot designed to host an interactive Christmas event. It features a PostgreSQL database for persistent storage, a dual-currency economy (snowflakes and cookies), a naughty/nice points system, advanced admin controls with confirmation dialogs, and numerous fun commands. The bot integrates with external moderation systems, automatically delivers Christmas Day gifts, and provides an interactive setup wizard for administrators. The project aims to provide an engaging and feature-rich festive experience for Discord communities with enterprise-grade data management.

## User Preferences
- Button-based interactions preferred over text commands
- Visual feedback with emojis and images
- Collaborative multiplayer systems
- Multiple currency types for varied gameplay
- Automated events and news broadcasts

## System Architecture

### UI/UX Decisions
The bot heavily relies on interactive button-based interfaces for user interaction, replacing traditional text commands. Visual feedback is provided through emojis, images (e.g., custom Christmas tree), and animated elements. Collaborative multiplayer systems and automated event broadcasts are key to the user experience.

### Technical Implementations
- **Core Features**:
    - **PostgreSQL Database**: All data stored in PostgreSQL with proper connection pooling.
    - **Database Schema**: Structured tables for users, game state, logs, and admin actions.
    - **Dual Currency Economy**: Snowflakes and Cookies tracked with naughty/nice point modifiers.
    - **Confirmation Dialogs**: Admin commands use button-based confirmations to prevent accidents.
    - **Discord.js Collectors**: Used for handling button interactions efficiently.
    - **Custom Christmas Tree**: An image displayed and levels up with user activity.
    - **Audit Logging**: All admin actions and gifts logged in the database.
    - **Shop System**: Paginated shop with categories for roles, upgrades, and decorations, supporting button-based purchases.
    - **Duel System**: Open lobby format with 3 weapon choices (Snowball, Icicle, Mittens) and proper tie handling.
    - **Upgrade System**: 6 powerful upgrades offering in-game benefits like dodge chance, critical damage, reward boosts, cooldown reduction, and naughty point immunity.
    - **Profit Mode**: Admin-controlled mode with currency penalties and combat benefits for a user.
    - **Monster Raid System**: Collaborative boss fights with proportional rewards based on damage contribution.
    - **Naughty/Nice Points System**: Tracks user behavior, impacts rewards, and integrates with external moderation.
    - **Interactive Setup Wizard**: Button-based admin panel for configuring channels, roles, economy multipliers, tree XP rates, and events.
    - **Christmas Day Auto-Gift**: Automated gift distribution to all users on December 25th.
    - **Fun Commands**: Includes `!snowangel`, `!iceskate`, `!caroling`, `!mistletoe`, `!sledding`.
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
    - **Gift Wrapping Service**: Users can wrap gifts for friends for bonus currency.
    - **Santa's Workshop Quests**: Daily quests tracking various activities.
    - **Gingerbread House Competition**: Timed building competition.
    - **Accessory Equipping**: Allows users to equip purchased roles, changing nicknames and broadcasting notifications.

### System Design Choices
- **Event-Driven Architecture**: Utilizes Discord's event system for interactions and scheduled tasks.
- **Modular Design**: Features are implemented as distinct systems, allowing for easier management and expansion.
- **Robust Error Handling**: Includes mechanisms for user-friendly error messages and database transaction reliability.
- **Cooldowns**: Implemented on various commands to prevent spam and balance gameplay.
- **Admin Tools**: Provides commands for currency management, event spawning, and tree modifiers.

## External Dependencies
- **Node.js**: Runtime environment
- **Discord.js**: JavaScript library for interacting with the Discord API
- **pg**: PostgreSQL client for Node.js
- **PostgreSQL**: Database for persistent data storage
- **Custom Assets**: `attached_assets/image_1761924468534.png` for the Christmas tree image