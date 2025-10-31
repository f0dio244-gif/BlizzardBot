const { Client, GatewayIntentBits, EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle, Collection } = require('discord.js');
const fs = require('fs').promises;
const path = require('path');

const client = new Client({
    intents: [
        GatewayIntentBits.Guilds,
        GatewayIntentBits.GuildMessages,
        GatewayIntentBits.MessageContent,
        GatewayIntentBits.GuildMembers,
    ]
});

const TREE_CHANNEL_ID = '1432733647663927347';
const DATA_DIR = './data';
const PREFIX = '!';

let gameData = {
    users: {},
    tree: {
        level: 1,
        xp: 0,
        xpNeeded: 100,
        modifier: 1,
        lastUpdate: Date.now()
    },
    snowballFights: {},
    avalancheActive: false,
    shopItems: [
        { id: 'role1', name: '❄️ Winter Warrior', type: 'role', price: 500, roleId: 1432776246919430254 },
        { id: 'role2', name: '🎄 Tree Guardian', type: 'role', price: 1000, roleId: 1432776173712179324 },
        { id: 'role3', name: '⛄ Snowman Expert', type: 'role', price: 1500, roleId: 1432776246919430254 },
        { id: 'snowball_speed', name: 'Speed Snowball', type: 'upgrade', price: 300, description: '+10% accuracy' },
        { id: 'snowball_heavy', name: 'Heavy Snowball', type: 'upgrade', price: 400, description: '+20% damage' },
        { id: 'tree_ornament_red', name: '🔴 Red Ornament', type: 'decoration', price: 150 },
        { id: 'tree_ornament_blue', name: '🔵 Blue Ornament', type: 'decoration', price: 150 },
        { id: 'tree_lights', name: '💡 Tree Lights', type: 'decoration', price: 250 },
    ],
    triviaQuestions: [
        { question: 'What is the freezing point of water in Celsius?', answer: '0', reward: 50 },
        { question: 'How many sides does a snowflake typically have?', answer: '6', reward: 50 },
        { question: 'What do you call a severe snowstorm?', answer: 'blizzard', reward: 75 },
        { question: 'In what month does winter start in the Northern Hemisphere?', answer: 'december', reward: 50 },
        { question: 'What is frozen rain called?', answer: 'hail', reward: 50 },
        { question: 'Who is the best snowballer?', answer: 'Tymmeczek', reward: 1000 },
    ]
};

async function ensureDataDir() {
    try {
        await fs.mkdir(DATA_DIR, { recursive: true });
    } catch (error) {
        console.error('Error creating data directory:', error);
    }
}

async function loadData() {
    try {
        const dataPath = path.join(DATA_DIR, 'gamedata.json');
        const data = await fs.readFile(dataPath, 'utf8');
        gameData = JSON.parse(data);
        console.log('✅ Game data loaded successfully');
    } catch (error) {
        if (error.code === 'ENOENT') {
            console.log('📝 No saved data found, starting fresh');
            await saveData();
        } else {
            console.error('Error loading data:', error);
        }
    }
}

async function saveData() {
    try {
        const dataPath = path.join(DATA_DIR, 'gamedata.json');
        await fs.writeFile(dataPath, JSON.stringify(gameData, null, 2));
    } catch (error) {
        console.error('Error saving data:', error);
    }
}

function getUser(userId) {
    if (!gameData.users[userId]) {
        gameData.users[userId] = {
            snowflakes: 100,
            treeContributions: 0,
            snowballStats: {
                hits: 0,
                misses: 0,
                dodges: 0,
                wins: 0,
                losses: 0
            },
            upgrades: [],
            decorations: [],
            achievements: [],
            lastDaily: 0,
            loginStreak: 0,
            snowmanParts: [],
            cooldowns: {}
        };
    }
    return gameData.users[userId];
}

function generateTreeVisual(level, xp, xpNeeded) {
    const progress = Math.floor((xp / xpNeeded) * 10);
    const treeSize = Math.min(5 + Math.floor(level / 3), 15);
    
    let tree = '```\n';
    tree += '        ⭐\n';
    
    for (let i = 0; i < treeSize; i++) {
        const spaces = ' '.repeat(treeSize - i);
        const stars = '🌲'.repeat(i + 1);
        tree += spaces + stars + '\n';
    }
    
    tree += '        |||\n';
    tree += '       |||||\n';
    tree += '```\n';
    tree += `🎄 **Tree Level:** ${level}\n`;
    tree += `📊 **Progress:** [${'█'.repeat(progress)}${'░'.repeat(10 - progress)}] ${xp}/${xpNeeded} XP\n`;
    tree += `✨ **XP Modifier:** x${gameData.tree.modifier}`;
    
    return tree;
}

async function updateTree(channel, xpGain) {
    const actualGain = Math.floor(xpGain * gameData.tree.modifier);
    gameData.tree.xp += actualGain;
    
    let leveledUp = false;
    while (gameData.tree.xp >= gameData.tree.xpNeeded) {
        gameData.tree.xp -= gameData.tree.xpNeeded;
        gameData.tree.level++;
        gameData.tree.xpNeeded = Math.floor(gameData.tree.xpNeeded * 1.5);
        leveledUp = true;
    }
    
    gameData.tree.lastUpdate = Date.now();
    await saveData();
    
    if (leveledUp) {
        const embed = new EmbedBuilder()
            .setColor('#00ff00')
            .setTitle('🎄 TREE LEVEL UP! 🎄')
            .setDescription(generateTreeVisual(gameData.tree.level, gameData.tree.xp, gameData.tree.xpNeeded))
            .setFooter({ text: `Everyone earned 50 ❄️ for leveling up the tree!` })
            .setTimestamp();
        
        await channel.send({ embeds: [embed] });
        
        for (const userId in gameData.users) {
            gameData.users[userId].snowflakes += 50;
        }
        await saveData();
    }
    
    return actualGain;
}

function grantAchievement(user, userId, achievementId, name, reward) {
    if (!user.achievements.includes(achievementId)) {
        user.achievements.push(achievementId);
        user.snowflakes += reward;
        return `🏆 **Achievement Unlocked:** ${name} (+${reward} ❄️)`;
    }
    return null;
}

async function handleSnowballFight(message, targetUser) {
    const attacker = getUser(message.author.id);
    const defender = getUser(targetUser.id);
    
    const attackerAccuracy = 60 + (attacker.upgrades.includes('snowball_speed') ? 10 : 0);
    const attackerDamage = 1 + (attacker.upgrades.includes('snowball_heavy') ? 0.2 : 0);
    
    const hitChance = Math.random() * 100;
    const dodgeChance = Math.random() * 100;
    
    let result = '';
    
    if (dodgeChance < 20) {
        defender.snowballStats.dodges++;
        result = `${targetUser.username} dodged the snowball! 🤸`;
    } else if (hitChance < attackerAccuracy) {
        attacker.snowballStats.hits++;
        const snowflakesWon = Math.floor(Math.random() * 20 + 10) * attackerDamage;
        attacker.snowflakes += snowflakesWon;
        defender.snowflakes = Math.max(0, defender.snowflakes - Math.floor(snowflakesWon / 2));
        result = `💥 Direct hit! ${message.author.username} won ${Math.floor(snowflakesWon)} ❄️!`;
        
        const achievement = grantAchievement(attacker, message.author.id, 'first_hit', 'First Blood', 100);
        if (achievement) result += '\n' + achievement;
        
        if (attacker.snowballStats.hits >= 50) {
            const ach = grantAchievement(attacker, message.author.id, 'sharpshooter', 'Sharpshooter (50 hits)', 500);
            if (ach) result += '\n' + ach;
        }
    } else {
        attacker.snowballStats.misses++;
        result = `❌ ${message.author.username} missed!`;
    }
    
    await saveData();
    
    const embed = new EmbedBuilder()
        .setColor('#3498db')
        .setTitle('❄️ Snowball Fight!')
        .setDescription(result)
        .addFields(
            { name: `${message.author.username}`, value: `Accuracy: ${attacker.snowballStats.hits}/${attacker.snowballStats.hits + attacker.snowballStats.misses}`, inline: true },
            { name: `${targetUser.username}`, value: `Dodges: ${defender.snowballStats.dodges}`, inline: true }
        )
        .setTimestamp();
    
    return embed;
}

async function handleDailyReward(user, userId, username) {
    const now = Date.now();
    const oneDayMs = 24 * 60 * 60 * 1000;
    
    if (now - user.lastDaily < oneDayMs) {
        const timeLeft = oneDayMs - (now - user.lastDaily);
        const hoursLeft = Math.floor(timeLeft / (60 * 60 * 1000));
        const minutesLeft = Math.floor((timeLeft % (60 * 60 * 1000)) / (60 * 1000));
        return `⏰ Daily reward already claimed! Come back in ${hoursLeft}h ${minutesLeft}m`;
    }
    
    if (now - user.lastDaily < oneDayMs * 2) {
        user.loginStreak++;
    } else {
        user.loginStreak = 1;
    }
    
    user.lastDaily = now;
    
    const baseReward = 50;
    const streakBonus = Math.min(user.loginStreak * 10, 200);
    const totalReward = baseReward + streakBonus;
    
    user.snowflakes += totalReward;
    await saveData();
    
    let message = `🎁 **Daily Reward:** ${totalReward} ❄️\n🔥 **Streak:** ${user.loginStreak} days`;
    
    if (user.loginStreak >= 7) {
        const ach = grantAchievement(user, userId, 'week_streak', 'Week Warrior', 300);
        if (ach) {
            message += '\n' + ach;
            await saveData();
        }
    }
    
    return message;
}

client.on('ready', async () => {
    console.log(`✅ Bot logged in as ${client.user.tag}`);
    
    await ensureDataDir();
    await loadData();
    
    const channel = await client.channels.fetch(TREE_CHANNEL_ID).catch(() => null);
    if (channel) {
        const embed = new EmbedBuilder()
            .setColor('#00ff00')
            .setTitle('🎄 Winter Tree Bot Online! 🎄')
            .setDescription(generateTreeVisual(gameData.tree.level, gameData.tree.xp, gameData.tree.xpNeeded))
            .setFooter({ text: 'Use !help to see all commands' })
            .setTimestamp();
        
        await channel.send({ embeds: [embed] });
    }
    
    setInterval(async () => {
        if (Math.random() < 0.05 && !gameData.avalancheActive) {
            gameData.avalancheActive = true;
            const channel = await client.channels.fetch(TREE_CHANNEL_ID).catch(() => null);
            if (channel) {
                const embed = new EmbedBuilder()
                    .setColor('#ff0000')
                    .setTitle('🌨️ AVALANCHE EVENT! 🌨️')
                    .setDescription('Quick! Type `!catch` in the next 30 seconds to earn bonus snowflakes!')
                    .setTimestamp();
                await channel.send({ embeds: [embed] });
                
                setTimeout(() => {
                    gameData.avalancheActive = false;
                }, 30000);
            }
        }
    }, 300000);
    
    setInterval(saveData, 60000);
});

client.on('messageCreate', async (message) => {
    if (message.author.bot) return;
    if (!message.content.startsWith(PREFIX)) return;
    
    const args = message.content.slice(PREFIX.length).trim().split(/ +/);
    const command = args.shift().toLowerCase();
    
    const user = getUser(message.author.id);
    
    user.treeContributions++;
    if (user.treeContributions % 10 === 0) {
        const channel = await client.channels.fetch(TREE_CHANNEL_ID).catch(() => message.channel);
        await updateTree(channel, 10);
    }
    
    try {
        if (command === 'help') {
            const embed = new EmbedBuilder()
                .setColor('#3498db')
                .setTitle('❄️ Winter Bot Commands')
                .setDescription('Here are all available commands:')
                .addFields(
                    { name: '🎄 Tree Commands', value: '`!tree` - View the community tree\n`!treemodifier <number>` - Set XP multiplier (admin)', inline: false },
                    { name: '❄️ Economy', value: '`!snowflakes [@user]` - Check snowflakes\n`!daily` - Claim daily reward\n`!gift @user <amount>` - Gift snowflakes\n`!mine` - Mine for snowflakes', inline: false },
                    { name: '🛒 Shop', value: '`!shop` - View the shop\n`!buy <item_id>` - Purchase an item', inline: false },
                    { name: '⛄ Games', value: '`!snowball @user` - Start snowball fight\n`!duel @user <bet>` - 1v1 duel with bet\n`!buildsnowman` - Build a snowman\n`!trivia` - Answer trivia questions', inline: false },
                    { name: '📊 Stats', value: '`!leaderboard` - View top users\n`!stats [@user]` - View detailed stats\n`!achievements` - View your achievements', inline: false },
                    { name: '🎮 Events', value: '`!catch` - Catch avalanche snowflakes (during events)', inline: false }
                )
                .setFooter({ text: 'Have fun in the winter wonderland!' });
            
            await message.reply({ embeds: [embed] });
        }
        
        else if (command === 'tree') {
            const embed = new EmbedBuilder()
                .setColor('#00ff00')
                .setTitle('🎄 Community Winter Tree')
                .setDescription(generateTreeVisual(gameData.tree.level, gameData.tree.xp, gameData.tree.xpNeeded))
                .addFields(
                    { name: 'Top Contributors', value: Object.entries(gameData.users)
                        .sort((a, b) => b[1].treeContributions - a[1].treeContributions)
                        .slice(0, 5)
                        .map((entry, i) => `${i + 1}. <@${entry[0]}>: ${entry[1].treeContributions} contributions`)
                        .join('\n') || 'No contributors yet' }
                )
                .setTimestamp();
            
            await message.reply({ embeds: [embed] });
        }
        
        else if (command === 'treemodifier') {
            if (!message.member.permissions.has('Administrator')) {
                return message.reply('❌ You need administrator permissions to use this command!');
            }
            
            const modifier = parseFloat(args[0]);
            if (isNaN(modifier) || modifier < 0.1 || modifier > 10) {
                return message.reply('❌ Please provide a valid modifier between 0.1 and 10!');
            }
            
            gameData.tree.modifier = modifier;
            await saveData();
            
            await message.reply(`✅ Tree XP modifier set to x${modifier}!`);
        }
        
        else if (command === 'snowflakes') {
            const target = message.mentions.users.first() || message.author;
            const targetUser = getUser(target.id);
            
            const embed = new EmbedBuilder()
                .setColor('#3498db')
                .setTitle(`❄️ ${target.username}'s Snowflakes`)
                .setDescription(`**Balance:** ${targetUser.snowflakes} ❄️`)
                .addFields(
                    { name: '🔥 Login Streak', value: `${targetUser.loginStreak} days`, inline: true },
                    { name: '🎄 Tree Contributions', value: `${targetUser.treeContributions}`, inline: true }
                )
                .setTimestamp();
            
            await message.reply({ embeds: [embed] });
        }
        
        else if (command === 'daily') {
            const result = await handleDailyReward(user, message.author.id, message.author.username);
            await message.reply(result);
        }
        
        else if (command === 'mine') {
            const cooldownTime = 3600000;
            const now = Date.now();
            
            if (user.cooldowns.mine && now - user.cooldowns.mine < cooldownTime) {
                const timeLeft = cooldownTime - (now - user.cooldowns.mine);
                const minutesLeft = Math.floor(timeLeft / 60000);
                return message.reply(`⏰ Mining cooldown! Wait ${minutesLeft} minutes.`);
            }
            
            user.cooldowns.mine = now;
            const mined = Math.floor(Math.random() * 50 + 25);
            user.snowflakes += mined;
            await saveData();
            
            await message.reply(`⛏️ You mined **${mined} ❄️** from the frozen ground!`);
        }
        
        else if (command === 'gift') {
            const target = message.mentions.users.first();
            const amount = parseInt(args[1]);
            
            if (!target) return message.reply('❌ Please mention a user to gift snowflakes to!');
            if (target.id === message.author.id) return message.reply('❌ You cannot gift yourself!');
            if (isNaN(amount) || amount <= 0) return message.reply('❌ Please specify a valid amount!');
            if (user.snowflakes < amount) return message.reply('❌ You don\'t have enough snowflakes!');
            
            user.snowflakes -= amount;
            const targetUser = getUser(target.id);
            targetUser.snowflakes += amount;
            await saveData();
            
            await message.reply(`🎁 You gifted **${amount} ❄️** to ${target.username}!`);
        }
        
        else if (command === 'shop') {
            const embed = new EmbedBuilder()
                .setColor('#f39c12')
                .setTitle('🛒 Winter Shop')
                .setDescription('Purchase items with your snowflakes!')
                .setFooter({ text: 'Use !buy <item_id> to purchase' });
            
            gameData.shopItems.forEach(item => {
                let desc = `💰 Price: ${item.price} ❄️`;
                if (item.description) desc += `\n${item.description}`;
                embed.addFields({ name: `${item.name} (ID: ${item.id})`, value: desc, inline: true });
            });
            
            await message.reply({ embeds: [embed] });
        }
        
        else if (command === 'buy') {
            const itemId = args[0];
            const item = gameData.shopItems.find(i => i.id === itemId);
            
            if (!item) return message.reply('❌ Item not found! Use !shop to see available items.');
            if (user.snowflakes < item.price) return message.reply(`❌ Not enough snowflakes! You need ${item.price} ❄️`);
            
            user.snowflakes -= item.price;
            
            if (item.type === 'upgrade') {
                if (user.upgrades.includes(item.id)) {
                    user.snowflakes += item.price;
                    return message.reply('❌ You already own this upgrade!');
                }
                user.upgrades.push(item.id);
            } else if (item.type === 'decoration') {
                user.decorations.push(item.id);
            } else if (item.type === 'role') {
                if (!item.roleId) {
                    user.snowflakes += item.price;
                    await saveData();
                    return message.reply('❌ This role has not been configured yet! Contact an admin. (Refunded)');
                }
                
                try {
                    const member = await message.guild.members.fetch(message.author.id);
                    const role = await message.guild.roles.fetch(item.roleId);
                    
                    if (!role) {
                        user.snowflakes += item.price;
                        await saveData();
                        return message.reply('❌ Role not found in server! Contact an admin. (Refunded)');
                    }
                    
                    if (member.roles.cache.has(item.roleId)) {
                        user.snowflakes += item.price;
                        await saveData();
                        return message.reply('❌ You already have this role! (Refunded)');
                    }
                    
                    await member.roles.add(role);
                    await saveData();
                    return message.reply(`✅ Successfully purchased **${item.name}** for ${item.price} ❄️! Role granted!`);
                } catch (error) {
                    console.error('Error granting role:', error);
                    user.snowflakes += item.price;
                    await saveData();
                    return message.reply('❌ Failed to grant role! The bot may lack permissions. (Refunded)');
                }
            }
            
            await saveData();
            await message.reply(`✅ Successfully purchased **${item.name}** for ${item.price} ❄️!`);
        }
        
        else if (command === 'snowball') {
            const target = message.mentions.users.first();
            if (!target) return message.reply('❌ Please mention someone to throw a snowball at!');
            if (target.id === message.author.id) return message.reply('❌ You cannot throw snowballs at yourself!');
            if (target.bot) return message.reply('❌ Bots are immune to snowballs!');
            
            const embed = await handleSnowballFight(message, target);
            await message.reply({ embeds: [embed] });
        }
        
        else if (command === 'duel') {
            const target = message.mentions.users.first();
            const bet = parseInt(args[1]);
            
            if (!target) return message.reply('❌ Please mention someone to duel!');
            if (target.id === message.author.id) return message.reply('❌ You cannot duel yourself!');
            if (isNaN(bet) || bet <= 0) return message.reply('❌ Please specify a valid bet amount!');
            if (user.snowflakes < bet) return message.reply('❌ You don\'t have enough snowflakes!');
            
            const targetUser = getUser(target.id);
            if (targetUser.snowflakes < bet) return message.reply('❌ Your opponent doesn\'t have enough snowflakes!');
            
            const attacker1Hits = Math.random() < 0.6 ? 1 : 0;
            const attacker2Hits = Math.random() < 0.6 ? 1 : 0;
            
            let winner, loser, winnerUser, loserUser;
            
            if (attacker1Hits > attacker2Hits) {
                winner = message.author;
                loser = target;
                winnerUser = user;
                loserUser = targetUser;
            } else if (attacker2Hits > attacker1Hits) {
                winner = target;
                loser = message.author;
                winnerUser = targetUser;
                loserUser = user;
            } else {
                return message.reply('🤝 The duel was a tie! No snowflakes exchanged.');
            }
            
            winnerUser.snowflakes += bet;
            loserUser.snowflakes -= bet;
            winnerUser.snowballStats.wins++;
            loserUser.snowballStats.losses++;
            await saveData();
            
            const embed = new EmbedBuilder()
                .setColor('#e74c3c')
                .setTitle('⚔️ Frost Duel Results!')
                .setDescription(`${winner.username} wins the duel and takes ${bet} ❄️ from ${loser.username}!`)
                .setTimestamp();
            
            await message.reply({ embeds: [embed] });
        }
        
        else if (command === 'leaderboard') {
            const sortedBySnowflakes = Object.entries(gameData.users)
                .sort((a, b) => b[1].snowflakes - a[1].snowflakes)
                .slice(0, 10);
            
            const sortedByHits = Object.entries(gameData.users)
                .sort((a, b) => b[1].snowballStats.hits - a[1].snowballStats.hits)
                .slice(0, 5);
            
            const embed = new EmbedBuilder()
                .setColor('#f39c12')
                .setTitle('🏆 Winter Leaderboard')
                .addFields(
                    { 
                        name: '❄️ Richest Players', 
                        value: sortedBySnowflakes.map((entry, i) => 
                            `${i + 1}. <@${entry[0]}>: ${entry[1].snowflakes} ❄️`
                        ).join('\n') || 'No players yet',
                        inline: false 
                    },
                    { 
                        name: '🎯 Best Shooters', 
                        value: sortedByHits.map((entry, i) => 
                            `${i + 1}. <@${entry[0]}>: ${entry[1].snowballStats.hits} hits`
                        ).join('\n') || 'No players yet',
                        inline: false 
                    }
                )
                .setTimestamp();
            
            await message.reply({ embeds: [embed] });
        }
        
        else if (command === 'stats') {
            const target = message.mentions.users.first() || message.author;
            const targetUser = getUser(target.id);
            
            const accuracy = targetUser.snowballStats.hits + targetUser.snowballStats.misses > 0
                ? ((targetUser.snowballStats.hits / (targetUser.snowballStats.hits + targetUser.snowballStats.misses)) * 100).toFixed(1)
                : 0;
            
            const embed = new EmbedBuilder()
                .setColor('#9b59b6')
                .setTitle(`📊 ${target.username}'s Stats`)
                .addFields(
                    { name: '❄️ Snowflakes', value: `${targetUser.snowflakes}`, inline: true },
                    { name: '🎄 Tree Contributions', value: `${targetUser.treeContributions}`, inline: true },
                    { name: '🔥 Login Streak', value: `${targetUser.loginStreak} days`, inline: true },
                    { name: '🎯 Snowball Hits', value: `${targetUser.snowballStats.hits}`, inline: true },
                    { name: '❌ Snowball Misses', value: `${targetUser.snowballStats.misses}`, inline: true },
                    { name: '📈 Accuracy', value: `${accuracy}%`, inline: true },
                    { name: '🤸 Dodges', value: `${targetUser.snowballStats.dodges}`, inline: true },
                    { name: '🏆 Duel Wins', value: `${targetUser.snowballStats.wins}`, inline: true },
                    { name: '💔 Duel Losses', value: `${targetUser.snowballStats.losses}`, inline: true },
                    { name: '🎁 Upgrades', value: targetUser.upgrades.length > 0 ? targetUser.upgrades.join(', ') : 'None', inline: false },
                    { name: '🏅 Achievements', value: `${targetUser.achievements.length}`, inline: true }
                )
                .setTimestamp();
            
            await message.reply({ embeds: [embed] });
        }
        
        else if (command === 'achievements') {
            const achievements = [
                { id: 'first_hit', name: 'First Blood', desc: 'Land your first snowball hit', reward: 100 },
                { id: 'sharpshooter', name: 'Sharpshooter', desc: 'Land 50 snowball hits', reward: 500 },
                { id: 'week_streak', name: 'Week Warrior', desc: 'Maintain a 7-day login streak', reward: 300 },
                { id: 'snowflake_1000', name: 'Thousandaire', desc: 'Accumulate 1000 snowflakes', reward: 200 },
                { id: 'tree_100', name: 'Tree Lover', desc: 'Contribute 100 times to the tree', reward: 250 }
            ];
            
            if (user.snowflakes >= 1000) {
                const ach = grantAchievement(user, message.author.id, 'snowflake_1000', 'Thousandaire', 200);
                if (ach) await saveData();
            }
            
            if (user.treeContributions >= 100) {
                const ach = grantAchievement(user, message.author.id, 'tree_100', 'Tree Lover', 250);
                if (ach) await saveData();
            }
            
            const embed = new EmbedBuilder()
                .setColor('#e67e22')
                .setTitle('🏅 Achievements')
                .setDescription(`You have ${user.achievements.length}/${achievements.length} achievements!`);
            
            achievements.forEach(ach => {
                const unlocked = user.achievements.includes(ach.id);
                embed.addFields({ 
                    name: `${unlocked ? '✅' : '🔒'} ${ach.name}`, 
                    value: `${ach.desc}\nReward: ${ach.reward} ❄️`,
                    inline: true 
                });
            });
            
            await message.reply({ embeds: [embed] });
        }
        
        else if (command === 'trivia') {
            const cooldownTime = 600000;
            const now = Date.now();
            
            if (user.cooldowns.trivia && now - user.cooldowns.trivia < cooldownTime) {
                const timeLeft = cooldownTime - (now - user.cooldowns.trivia);
                const minutesLeft = Math.floor(timeLeft / 60000);
                return message.reply(`⏰ Trivia cooldown! Wait ${minutesLeft} minutes.`);
            }
            
            const question = gameData.triviaQuestions[Math.floor(Math.random() * gameData.triviaQuestions.length)];
            
            const embed = new EmbedBuilder()
                .setColor('#3498db')
                .setTitle('❓ Winter Trivia')
                .setDescription(question.question)
                .setFooter({ text: `Answer correctly to win ${question.reward} ❄️! You have 30 seconds.` });
            
            await message.reply({ embeds: [embed] });
            
            const filter = m => m.author.id === message.author.id;
            const collector = message.channel.createMessageCollector({ filter, time: 30000, max: 1 });
            
            collector.on('collect', async m => {
                if (m.content.toLowerCase().includes(question.answer.toLowerCase())) {
                    user.cooldowns.trivia = now;
                    user.snowflakes += question.reward;
                    await saveData();
                    await m.reply(`✅ Correct! You earned ${question.reward} ❄️!`);
                } else {
                    await m.reply(`❌ Wrong! The answer was: ${question.answer}`);
                }
            });
            
            collector.on('end', collected => {
                if (collected.size === 0) {
                    message.channel.send('⏰ Time\'s up! No answer given.');
                }
            });
        }
        
        else if (command === 'buildsnowman') {
            const parts = ['bottom', 'middle', 'top', 'carrot', 'buttons', 'hat'];
            const randomPart = parts[Math.floor(Math.random() * parts.length)];
            
            if (!user.snowmanParts.includes(randomPart)) {
                user.snowmanParts.push(randomPart);
                await saveData();
                
                let message = `⛄ You found a snowman ${randomPart}! (${user.snowmanParts.length}/${parts.length})`;
                
                if (user.snowmanParts.length === parts.length) {
                    user.snowflakes += 500;
                    message += '\n🎉 **SNOWMAN COMPLETE!** You earned 500 ❄️!';
                    user.snowmanParts = [];
                    await saveData();
                }
                
                await message.reply(message);
            } else {
                await message.reply(`❌ You already have the ${randomPart}! Try again.`);
            }
        }
        
        else if (command === 'catch') {
            if (!gameData.avalancheActive) {
                return message.reply('❌ No avalanche event is currently active!');
            }
            
            const reward = Math.floor(Math.random() * 100 + 50);
            user.snowflakes += reward;
            await saveData();
            
            await message.reply(`🌨️ You caught **${reward} ❄️** from the avalanche!`);
        }
        
    } catch (error) {
        console.error('Error handling command:', error);
        await message.reply('❌ An error occurred while processing your command.').catch(() => {});
    }
});

client.login(process.env.DISCORD_TOKEN);
