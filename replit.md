# Christmas Discord Bot

## Overview
This project is a comprehensive Discord bot designed to host an interactive Christmas event. It features a **PostgreSQL database** for persistent storage, dual currency economy (snowflakes and cookies), naughty/nice points system, advanced admin controls with confirmation dialogs, and 5+ fun commands. The bot integrates with external moderation bots (?warn command), automatically delivers Christmas Day gifts, and provides an interactive setup wizard for administrators. The project aims to provide an engaging and feature-rich festive experience for Discord communities with enterprise-grade data management.

## User Preferences
- Button-based interactions preferred over text commands
- Visual feedback with emojis and images
- Collaborative multiplayer systems
- Multiple currency types for varied gameplay
- Automated events and news broadcasts

## Recent Changes

- **November 9, 2025** (Update 8): **SHOP BUTTON UX POLISH**
  - **IMPROVED: Cleaner Button Labels**
    - Removed prices from purchase buttons - now show only emoji and item name
    - Buttons are more compact and easier to read
    - Price information still visible in embed fields above
  - **IMPROVED: Button Layout Organization**
    - Purchase buttons now appear FIRST (up to 5 per row for better fit)
    - Navigation buttons (Prev/Next) appear AFTER purchase buttons
    - Shortened "Previous" to "Prev" for more compact design
  - **NEW: Back to Categories Button**
    - Added "🔙 Categories" button on all shop category pages
    - Allows easy navigation back to main shop menu
    - Users can quickly switch between browsing categories

- **November 9, 2025** (Update 7): **COMPREHENSIVE HELP COMMAND & SHOP UX IMPROVEMENTS**
  - **IMPROVED: Help Command System**
    - Expanded from 3 pages to 5 comprehensive pages
    - Now includes ALL existing commands (60+ commands documented)
    - Page 1: Economy commands and shop/items
    - Page 2: Fun & games commands (Part 1 & 2)
    - Page 3: More fun activities, crafting, and events
    - Page 4: Info/stats and nice/naughty points commands
    - Page 5: Admin commands and special features
    - Better organization and categorization for easier navigation
  - **IMPROVED: Shop Category Navigation**
    - Shop category buttons now update the same message instead of creating new messages
    - Cleaner user experience - no more message spam when browsing categories
    - All category buttons (Roles, Upgrades, Decorations) now use message editing
  - **IMPROVED: Shop Pagination Consistency**
    - Standardized all shop categories to 6 items per page
    - Roles: changed from 8 to 6 items per page
    - Upgrades: already 6 items per page (unchanged)
    - Decorations: changed from 8 to 6 items per page
    - Consistent pagination provides better visual balance

- **November 8, 2025** (Update 6): **SHOP & SNOWBALL IMPROVEMENTS**
  - **IMPROVED: Shop System with Pagination**
    - All shop categories (Roles, Upgrades, Decorations) now have page navigation
    - Cleaner embed layout with inline fields for better readability
    - Navigation buttons appear only when multiple pages exist
  - **IMPROVED: Shop Visibility**
    - All shop messages and purchase confirmations now visible to everyone in the channel
    - Removed ephemeral messages for better community engagement
    - Purchase confirmations show username and remaining balance publicly
  - **FIXED: Snowball Command Race Conditions**
    - Added 2-second cooldown to prevent spam and database conflicts
    - Implemented error handling with user-friendly error messages
    - Fixed crashes when command used faster than 1/10s
    - Cooldown map automatically cleans up expired entries
    - Users see exact time remaining when on cooldown

- **November 7, 2025** (Major Update 5): **COMPLETE DATABASE MIGRATION TO POSTGRESQL**
  - **NEW DATABASE**: Migrated from JSON file storage to PostgreSQL database
    - All user data now stored in relational database
    - Proper connection pooling and error handling
    - Automatic schema creation on startup
    - Tables: users, game_state, naughty_nice_log, gift_log, admin_actions
  - **NEW: Naughty/Nice Points System**
    - `!nicelist` - View top 15 users on Santa's nice list
    - `!naughtylist` - View top 15 users on Santa's naughty list
    - `!addnicepoints @user <points> [reason]` - Admin command to add nice points
    - `!removenicepoints @user <points> [reason]` - Admin command to remove nice points
    - `!addnaughtypoints @user <points> [reason]` - Admin command to add naughty points
    - `!removenaughtypoints @user <points> [reason]` - Admin command to remove naughty points
    - **?warn Integration**: Automatically adds 1 naughty point when external bot warns users
    - **Reward Penalty**: Users with 3+ naughty points receive 50% reduced rewards
  - **NEW: Admin Command Confirmations**
    - `!removesnowflakes @user <amount>` - Remove snowflakes with button confirmation
    - `!removecookies @user <amount>` - Remove cookies with button confirmation
    - All admin actions are logged in database for audit trail
  - **NEW: Fun Commands**
    - `!snowangel` - Make a snow angel (2min cooldown, 30-80 ❄️, 5-15 🍪)
    - `!iceskate` - Go ice skating (3min cooldown, 70% success rate, 40-120 ❄️)
    - `!caroling` - Sing Christmas carols (5min cooldown, 80-200 ❄️, 15-40 🍪)
    - `!mistletoe @user` - Share a mistletoe moment (10min cooldown, both users get rewards)
    - `!sledding` - Go sledding (4min cooldown, rewards based on distance)
  - **NEW: Super Advanced Setup Command** (FULLY IMPLEMENTED)
    - `!setup` - Interactive setup wizard with button navigation
    - **📍 Channels**: View tree channel and news channel configuration
    - **🎭 Roles**: View Christmas role and admin role settings
    - **💰 Economy**: Adjust snowflake/cookie multipliers (0.1x increments, max 5.0x)
    - **🎄 Tree**: Configure tree XP rates and view current tree stats
    - **🎁 Events**: Toggle auto-events and configure intervals
    - **⚙️ Advanced**: System info, database status, bot uptime
    - All settings stored in PostgreSQL and persist across restarts
    - Admin-only button-based configuration system
  - **NEW: Christmas Day Auto-Gift**
    - On December 25th, all users automatically receive:
      - 5,000 ❄️ Snowflakes
      - 1,000 🍪 Cookies
      - Special Christmas role
      - Personal DM notification
    - Runs hourly check to ensure delivery
  - **REWORKED: Gift Command**
    - Merged `!gift` and `!sendgift` into single command
    - `!gift @user <amount> [message]` - Send snowflakes with optional message
    - All gifts logged in database
  - **IMPROVED: Help System**
    - 3-page help command with button navigation
    - Page 1: Economy, Tree, Fun Commands
    - Page 2: Nice/Naughty System, Admin Commands
    - Page 3: Special Features, Database Info, Auto Events

## Recent Changes
- **November 2, 2025** (Update 4): SUPER ADVANCED Features & Tutorial System
  - **NEW**: Interactive Tutorial System - `!tutorial` command with 5 comprehensive guides
    - 📚 Getting Started - First steps and basics
    - 💰 Economy Guide - Currency system explained
    - 🎮 Games Guide - All activities and games
    - 🛒 Shopping Guide - How to spend wisely
    - 🎁 Advanced Features - Prestige, heists, lotteries
  - **NEW**: Paginated Help Command - `!cmds` now has 2 pages with button navigation
  - **NEW**: Super Advanced Gambling Features
    - `!gamble` - Slots with 10x jackpot potential
    - `!blackjack` - Classic card game
    - `!roulette` - Red/black/green wheel
  - **NEW**: Team-Based Features
    - `!heist` & `!joinheist` - Cooperative bank heists
    - `!lottery` & `!buyticket` - Community lottery system
  - **NEW**: Prestige System - Reset for permanent bonuses
    - Each prestige gives +10% rewards, +5% gamble odds, +100 daily bonus
    - Costs 50,000+ snowflakes (increases per prestige)
  - **NEW**: Admin Abuse Commands (admin-only fun commands)
    - `!nuke` - Bulk delete messages
    - `!rain` - Rain currency on everyone
    - `!steal` - Steal from users
    - `!freeze` - Freeze/unfreeze user earnings
    - `!godmode` - Toggle invincibility mode
    - `!timewarp` - Reset user cooldowns
    - `!massreward` - Reward all users
    - `!setbalance` - Set user balance
    - `!banish` - Reset user progress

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
    - **PostgreSQL Database**: All data stored in PostgreSQL with proper connection pooling (pg package)
    - **Database Schema**: Structured tables for users, game state, logs, and admin actions
    - **Dual Currency Economy**: Snowflakes and Cookies tracked with naughty/nice point modifiers
    - **Confirmation Dialogs**: Admin commands use button-based confirmations to prevent accidents
    - **Discord.js Collectors**: Used for handling button interactions efficiently
    - **Custom Christmas Tree**: An image (`attached_assets/image_1761924468534.png`) displayed and levels up with user activity
    - **Audit Logging**: All admin actions and gifts logged in database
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
- **Node.js**: Runtime environment (v20.19.3)
- **Discord.js**: JavaScript library for interacting with the Discord API (v14.24.0)
- **pg**: PostgreSQL client for Node.js (database connection and queries)
- **PostgreSQL**: Database for persistent data storage (Replit managed)
- **Custom Assets**: `attached_assets/image_1761924468534.png` for the Christmas tree image

## Database Structure
- **users**: Stores all user data including snowflakes, cookies, nice/naughty points, inventory, achievements, stats, and cooldowns
- **game_state**: Stores global game state like tree level, events, weather
- **naughty_nice_log**: Audit log of all nice/naughty point changes
- **gift_log**: Log of all gifts sent between users
- **admin_actions**: Audit log of all admin commands executed

## Integration Features
- **?warn Integration**: Listens for ?warn commands from external moderation bots and automatically adds naughty points
- **Christmas Day Event**: Automatic detection and gift distribution on December 25th
- **Reward Penalties**: Users with 3+ naughty points receive 50% reduced rewards from all activities