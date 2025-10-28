# 🚀 Quick Start Guide

## Your Bot is Already Running! ✅

The bot is online and connected to Discord. Here's what you need to know to get started.

## First Steps

### 1. Invite the Bot to Your Server
If you haven't already, invite your bot to your Discord server with these permissions:
- Send Messages
- Embed Links
- Read Message History
- Use External Emojis
- Manage Roles (for role rewards)

**Bot invite link format:**
```
https://discord.com/api/oauth2/authorize?client_id=YOUR_BOT_CLIENT_ID&permissions=268445776&scope=bot
```
(Replace YOUR_BOT_CLIENT_ID with your actual bot's client ID from the Discord Developer Portal)

### 2. Test the Bot
Go to your Discord server and try:
```
!help
```
This will display all available commands.

### 3. Watch the Tree Grow
The bot will automatically post the community tree to channel ID `1432733647663927347` when it levels up. Make sure this channel exists in your server!

If you need to change the channel ID:
1. Get the new channel ID (right-click channel → Copy ID, with Developer Mode enabled)
2. Edit `index.js` and change the `TREE_CHANNEL_ID` constant
3. The bot will automatically reload

## Optional: Configure Roles for Shop

To enable role purchases in the shop:

1. Create the roles in your Discord server (Server Settings → Roles)
2. Get each role's ID (right-click role → Copy ID)
3. Edit `index.js` and find the `shopItems` array (around line 24)
4. Update the `roleId` field for each role item:

```javascript
{ id: 'role1', name: '❄️ Winter Warrior', type: 'role', price: 500, roleId: 'YOUR_ROLE_ID_HERE' }
```

5. Make sure your bot's role is **higher** in the role hierarchy than the roles it needs to assign

## Try These Commands

### Get Started with Economy
```
!daily          - Claim your first 50 ❄️
!snowflakes     - Check your balance
!mine           - Mine for more snowflakes
```

### Have Some Fun
```
!snowball @friend    - Start a snowball fight!
!trivia              - Answer a trivia question
!buildsnowman        - Try to collect parts
```

### Check Progress
```
!tree           - View the community tree
!stats          - View your detailed stats
!leaderboard    - See the rankings
```

## Common Commands for Admins

```
!treemodifier 2     - Double XP event
!treemodifier 0.5   - Slow down tree growth
!treemodifier 1     - Normal XP rate
```

## Need Help?

- All commands use the `!` prefix
- Type `!help` to see all available commands
- Check `README.md` for detailed documentation
- Check `FEATURES.md` for complete feature list

## Bot Maintenance

The bot automatically:
- Saves all data every 60 seconds
- Saves after important events (purchases, achievements)
- Loads saved data when it restarts
- Runs avalanche events randomly (~every 5 minutes)

All data is stored in the `/data` folder and persists between bot restarts.

## 🎉 You're All Set!

Your Discord bot is ready to use. Start engaging your community with the winter-themed games and economy system!
