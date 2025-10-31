# ❄️ Winter Discord Bot

A feature-rich Discord bot with a winter theme including a community tree system, snowball fights, economy, and many interactive games!

## 🎮 Features

### Core Systems
- **🎄 Community Tree**: A level-up tree that grows as the community participates. Auto-posts updates to your designated channel.
- **❄️ Snowflake Economy**: Earn and spend snowflakes through various activities
- **⚔️ Snowball Fights**: Physics-based combat with accuracy, dodging, and upgrades
- **🛒 Shop System**: Purchase roles, upgrades, and decorations with snowflakes
- **📊 Statistics**: Comprehensive tracking of user progress and achievements

### Mini-Games & Activities
1. **Daily Rewards** - Claim daily snowflakes with login streak bonuses
2. **Snowball Fights** - Throw snowballs at other users with hit/miss mechanics
3. **Frost Duels** - 1v1 battles with betting system
4. **Winter Trivia** - Answer trivia questions for rewards
5. **Snowman Building** - Collect 6 parts to complete a snowman
6. **Snowflake Mining** - Mine for snowflakes with cooldown
7. **Gift System** - Transfer snowflakes to other users
8. **Avalanche Events** - Random server-wide events with bonus rewards
9. **Achievement System** - Unlock badges for reaching milestones
10. **Leaderboards** - Compete for top spots in various categories

### Upgrades & Customization
- **Speed Snowball** - Increases accuracy in fights
- **Heavy Snowball** - Increases damage in fights
- **Tree Decorations** - Ornaments and lights for customization
- **Role Rewards** - Special roles purchasable with snowflakes

## 📝 Commands

### General
- `!help` - Display all available commands
- `!stats [@user]` - View detailed statistics
- `!achievements` - View achievement progress

### Economy
- `!snowflakes [@user]` - Check snowflake balance
- `!daily` - Claim daily reward (24hr cooldown)
- `!mine` - Mine for snowflakes (1hr cooldown)
- `!gift @user <amount>` - Gift snowflakes to another user
- `!shop` - View all shop items
- `!buy <item_id>` - Purchase an item from the shop

### Tree
- `!tree` - View the community tree status
- `!treemodifier <number>` - Set XP multiplier (Admin only)

### Games
- `!snowball @user` - Throw a snowball at someone
- `!duel @user <bet>` - Challenge someone to a 1v1 duel
- `!trivia` - Answer a winter trivia question
- `!buildsnowman` - Try to collect snowman parts
- `!catch` - Catch snowflakes during avalanche events

### Leaderboards
- `!leaderboard` - View top players by snowflakes and combat stats

## 🎯 Achievements

- **First Blood** - Land your first snowball hit (100 ❄️)
- **Sharpshooter** - Land 50 snowball hits (500 ❄️)
- **Week Warrior** - Maintain a 7-day login streak (300 ❄️)
- **Thousandaire** - Accumulate 1000 snowflakes (200 ❄️)
- **Tree Lover** - Contribute 100 times to the tree (250 ❄️)

## 🎲 Game Mechanics

### Snowball Fights
- Base accuracy: 60%
- Dodge chance: 20%
- Upgrades can increase accuracy and damage
- Win snowflakes on successful hits
- Track your hit/miss ratio

### Tree System
- Gains XP from user interactions
- Levels up and rewards all users
- Admin can set XP multipliers for events
- Visual ASCII tree display
- Auto-posts to channel ID: 1432733647663927347

### Daily Rewards
- Base reward: 50 ❄️
- Streak bonus: +10 ❄️ per day (max 200)
- Resets if you miss a day
- 24-hour cooldown

### Avalanche Events
- Random server-wide events
- Occurs approximately every 5 minutes (5% chance)
- Type `!catch` within 30 seconds to claim bonus snowflakes
- Random reward: 50-150 ❄️

## 💾 Data Persistence

All progress is automatically saved:
- Every 60 seconds
- After important events (purchases, achievements, etc.)
- Stored in JSON format in the `/data` directory
- Bot restart-safe - all progress is preserved

## 🔧 Setup

1. Bot token is already configured in Replit Secrets
2. The bot will automatically start when you run the Repl
3. Make sure the bot has been invited to your Discord server with proper permissions:
   - Send Messages
   - Embed Links
   - Read Message History
   - Use External Emojis
   - Manage Roles (if using role rewards)

## 🛠️ Admin Configuration

### Setting Role IDs for Shop
To enable role purchases, you'll need to configure role IDs in the shop. Edit the `shopItems` array in `index.js`:

```javascript
{ id: 'role1', name: '❄️ Winter Warrior', type: 'role', price: 500, roleId: 'YOUR_ROLE_ID' }
```

**How to get a Discord Role ID:**
1. Enable Developer Mode in Discord (User Settings → Advanced → Developer Mode)
2. Right-click on the role in Server Settings → Roles
3. Click "Copy ID"
4. Paste the ID into the roleId field

**Important:** The bot must have the "Manage Roles" permission and its role must be **higher** in the server's role hierarchy than the roles it's trying to assign. If role assignment fails, users will be automatically refunded.

### Tree Modifier
Use `!treemodifier <number>` to set XP multipliers for special events:
- `!treemodifier 2` - Double XP event
- `!treemodifier 0.5` - Half XP (for slowing down progress)
- `!treemodifier 1` - Normal XP

## 📊 Shop Items

Current shop includes:
- **Roles**: Winter Warrior (500), Tree Guardian (1000), Snowman Expert (1500)
- **Upgrades**: Speed Snowball (300), Heavy Snowball (400)
- **Decorations**: Red Ornament (150), Blue Ornament (150), Tree Lights (250)

## 🎉 Having Fun!

The bot is designed to encourage community interaction and engagement. Every command you use helps level up the tree, and there are multiple ways to earn snowflakes. Compete with friends, collect achievements, and build the biggest tree together!

---

**Bot Status**: ✅ Online and ready to spread winter cheer!
# BlizzardBot
