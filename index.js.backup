const { Client, GatewayIntentBits, EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle, Collection, AttachmentBuilder } = require('discord.js');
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
const TREE_NOTIFICATION_CHANNEL = '1414699786745024612';
const NEWS_CHANNEL_ID = '1414699786745024612';
const NEWS_ROLE_ID = '1433844612002218014';
const ACCESSORY_PING_ROLE_ID = '1433844612002218014';
const DATA_DIR = './data';
const PREFIX = '!';

let gameData = {
    users: {},
    tree: {
        level: 1,
        xp: 0,
        xpNeeded: 100,
        modifier: 1.5,
        lastUpdate: Date.now(),
        decorations: []
    },
    snowballFights: {},
    avalancheActive: false,
    currentWeather: null,
    weatherEnd: 0,
    elfStormActive: false,
    elfStormProgress: 0,
    elfStormTarget: 0,
    snowmanBuilder: null,
    secretGifter: null,
    reindeerRace: null,
    shopItems: [
        { id: 'role1', name: '❄️ Winter Warrior', type: 'role', price: 1500, currency: 'snowflakes', roleId: '1432776246919430254' },
        { id: 'role2', name: '🎄 Tree Guardian', type: 'role', price: 3000, currency: 'snowflakes', roleId: '1432776173712179324' },
        { id: 'role3', name: '⛄ Snowman Expert', type: 'role', price: 4500, currency: 'snowflakes', roleId: '1432776246919430254' },
        { id: 'role4', name: '🍪 Cookie Crusher', type: 'role', price: 6000, currency: 'snowflakes', roleId: '1433840908541100164' },
        { id: 'role5', name: '🦌 Raindeers', type: 'role', price: 7500, currency: 'snowflakes', roleId: '1433841457113993367' },
        { id: 'role6', name: '🔥 Firecrackers', type: 'role', price: 9000, currency: 'snowflakes', roleId: '1433841755043922080' },
        { id: 'role7', name: '🎁 Gift Master', type: 'role', price: 10500, currency: 'snowflakes', roleId: '1433841922258112552' },
        { id: 'role8', name: '🌨️ Master Snowballer', type: 'role', price: 12000, currency: 'snowflakes', roleId: '1433842073269964821' },
        { id: 'role9', name: '🌟 VIP Santa', type: 'role', price: 800, currency: 'cookies', roleId: '1433844612002218014' },
        { id: 'role10', name: '🎅 Santa\'s Helper', type: 'role', price: 1200, currency: 'cookies', roleId: '1433844612002218014' },
        { id: 'role11', name: '🧁 Gingerbread Baker', type: 'role', price: 600, currency: 'cookies', roleId: '1433844612002218014' },
        { id: 'role12', name: '🎨 Elf Artisan', type: 'role', price: 1000, currency: 'cookies', roleId: '1433844612002218014' },
        { id: 'role13', name: '🔔 Jingle Bell Champion', type: 'role', price: 1500, currency: 'cookies', roleId: '1433844612002218014' },
        { id: 'role14', name: '🌙 North Star Navigator', type: 'role', price: 1800, currency: 'cookies', roleId: '1433844612002218014' },
        { id: 'role15', name: '🎭 Carol Conductor', type: 'role', price: 2000, currency: 'cookies', roleId: '1433844612002218014' },
        { id: 'role16', name: '👑 Winter Royalty', type: 'role', price: 2500, currency: 'cookies', roleId: '1433844612002218014' },
        { id: 'role17', name: '⚡ Blizzard Legend', type: 'role', price: 3000, currency: 'cookies', roleId: '1433844612002218014' },
        { id: 'role18', name: '🏆 Christmas Champion', type: 'role', price: 5000, currency: 'cookies', roleId: '1433844612002218014' },
        { id: 'snowball_speed', name: 'Speed Snowball', type: 'upgrade', price: 300, currency: 'snowflakes', description: '+10% accuracy' },
        { id: 'snowball_heavy', name: 'Heavy Snowball', type: 'upgrade', price: 400, currency: 'snowflakes', description: '+20% damage' },
        { id: 'lucky_charm', name: '🍀 Lucky Charm', type: 'upgrade', price: 250, currency: 'cookies', description: '+15% reward bonus' },
        { id: 'cookie_magnet', name: '🧲 Cookie Magnet', type: 'upgrade', price: 350, currency: 'cookies', description: '+2 cookies per activity' },
        { id: 'tree_star', name: '⭐ Tree Star', type: 'decoration', price: 500, currency: 'snowflakes' },
        { id: 'tree_ornament_red', name: '🔴 Red Ornament', type: 'decoration', price: 150, currency: 'snowflakes' },
        { id: 'tree_ornament_blue', name: '🔵 Blue Ornament', type: 'decoration', price: 150, currency: 'snowflakes' },
        { id: 'tree_ornament_gold', name: '🟡 Gold Ornament', type: 'decoration', price: 200, currency: 'snowflakes' },
        { id: 'tree_lights', name: '💡 Tree Lights', type: 'decoration', price: 250, currency: 'snowflakes' },
        { id: 'tree_candy_cane', name: '🍬 Candy Cane', type: 'decoration', price: 180, currency: 'snowflakes' },
        { id: 'tree_bell', name: '🔔 Jingle Bell', type: 'decoration', price: 220, currency: 'snowflakes' },
        { id: 'tree_snowflake', name: '❄️ Snowflake Decoration', type: 'decoration', price: 170, currency: 'snowflakes' },
        { id: 'tree_gift', name: '🎁 Gift Box', type: 'decoration', price: 300, currency: 'snowflakes' },
        { id: 'tree_angel', name: '👼 Angel', type: 'decoration', price: 600, currency: 'snowflakes' },
        { id: 'tree_gingerbread', name: '🍪 Gingerbread Man', type: 'decoration', price: 100, currency: 'cookies' },
        { id: 'tree_wreath', name: '🌿 Festive Wreath', type: 'decoration', price: 150, currency: 'cookies' },
    ],
    craftingRecipes: [
        { id: 'common_gift', name: 'Common Gift', materials: { 'wrapping_paper': 2, 'ribbon': 1 }, rarity: 'common' },
        { id: 'rare_gift', name: 'Rare Gift', materials: { 'wrapping_paper': 3, 'ribbon': 2, 'bow': 1 }, rarity: 'rare' },
        { id: 'epic_gift', name: 'Epic Gift', materials: { 'wrapping_paper': 5, 'ribbon': 3, 'bow': 2, 'glitter': 1 }, rarity: 'epic' },
        { id: 'legendary_gift', name: 'Legendary Gift', materials: { 'wrapping_paper': 10, 'ribbon': 5, 'bow': 3, 'glitter': 3, 'star_dust': 1 }, rarity: 'legendary' },
    ],
    triviaQuestions: [
        { question: 'What is the freezing point of water in Celsius?', answer: '0', reward: 50 },
        { question: 'How many sides does a snowflake typically have?', answer: '6', reward: 50 },
        { question: 'What do you call a severe snowstorm?', answer: 'blizzard', reward: 75 },
        { question: 'In what month does winter start in the Northern Hemisphere?', answer: 'december', reward: 50 },
        { question: 'What is frozen rain called?', answer: 'hail', reward: 50 },
        { question: 'Who is the best snowballer?', answer: 'Tymmeczek', reward: 1000 },
    ],
    hotChocolateRecipes: [
        { id: 'classic', name: '☕ Classic Hot Chocolate', ingredients: { milk: 1, cocoa: 1 }, reward: 50, cookieReward: 10 },
        { id: 'peppermint', name: '🍬 Peppermint Hot Chocolate', ingredients: { milk: 1, cocoa: 1, peppermint: 1 }, reward: 100, cookieReward: 20 },
        { id: 'marshmallow', name: '🍡 Marshmallow Delight', ingredients: { milk: 1, cocoa: 1, marshmallow: 2 }, reward: 150, cookieReward: 30 },
        { id: 'deluxe', name: '⭐ Deluxe Hot Chocolate', ingredients: { milk: 2, cocoa: 2, peppermint: 1, marshmallow: 2, whipped_cream: 1 }, reward: 500, cookieReward: 100 },
    ],
    workshopQuests: [
        { id: 'wrap_gifts', name: '🎁 Wrap 5 Gifts', requirement: 5, type: 'wrap', reward: 200, cookies: 50 },
        { id: 'brew_drinks', name: '☕ Brew 3 Hot Chocolates', requirement: 3, type: 'brew', reward: 150, cookies: 30 },
        { id: 'build_snowmen', name: '⛄ Build 2 Snowmen', requirement: 2, type: 'snowman', reward: 300, cookies: 75 },
        { id: 'win_duels', name: '⚔️ Win 3 Duels', requirement: 3, type: 'duel', reward: 400, cookies: 100 },
        { id: 'spread_cheer', name: '💬 Chat 20 Times', requirement: 20, type: 'chat', reward: 100, cookies: 25 },
    ],
    gingerbreadParts: ['walls', 'roof', 'door', 'window', 'candy', 'icing', 'chimney'],
    adventCalendar: {},
    hotChocolateShop: {},
    workshops: {},
    gingerbreadCompetitions: []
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
        const savedData = JSON.parse(data);
        
        gameData = {
            ...gameData,
            ...savedData,
            tree: {
                ...gameData.tree,
                ...savedData.tree,
                decorations: savedData.tree?.decorations || []
            },
            shopItems: gameData.shopItems,
            craftingRecipes: gameData.craftingRecipes,
            triviaQuestions: gameData.triviaQuestions,
            currentWeather: savedData.currentWeather || null,
            weatherEnd: savedData.weatherEnd || 0,
            elfStormActive: savedData.elfStormActive || false,
            elfStormProgress: savedData.elfStormProgress || 0,
            elfStormTarget: savedData.elfStormTarget || 0,
            snowmanBuilder: savedData.snowmanBuilder || null,
            secretGifter: savedData.secretGifter || null,
            reindeerRace: savedData.reindeerRace || null,
            adventCalendar: savedData.adventCalendar || {},
            hotChocolateShop: savedData.hotChocolateShop || {},
            workshops: savedData.workshops || {},
            gingerbreadCompetitions: savedData.gingerbreadCompetitions || []
        };
        
        console.log('✅ Game data loaded successfully');
    } catch (error) {
        if (error.code === 'ENOENT') {
            console.log('📝 No saved data found, starting fresh');
            await saveData();
        } else if (error instanceof SyntaxError) {
            console.error('⚠️ Corrupted save file detected! Creating backup and starting fresh...');
            try {
                const backupPath = path.join(DATA_DIR, `gamedata.backup.${Date.now()}.json`);
                await fs.copyFile(path.join(DATA_DIR, 'gamedata.json'), backupPath);
                console.log(`📦 Backup created at: ${backupPath}`);
            } catch (backupError) {
                console.error('Failed to create backup:', backupError);
            }
            await saveData();
        } else {
            console.error('Error loading data:', error);
            await saveData();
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
            cookies: 50,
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
            cooldowns: {},
            materials: {},
            gifts: [],
            giftPrefix: null,
            craftedGifts: [],
            reindeerWins: 0,
            equippedAccessory: null,
            ownedRoles: [],
            hotChocolateIngredients: {},
            wrappedGifts: 0,
            brewedDrinks: 0,
            adventProgress: {},
            workshopProgress: {},
            gingerbreadHouses: 0,
            totalChats: 0
        };
    } else {
        const user = gameData.users[userId];
        if (user.cookies === undefined) user.cookies = 50;
        if (!user.materials) user.materials = {};
        if (!user.gifts) user.gifts = [];
        if (user.giftPrefix === undefined) user.giftPrefix = null;
        if (!user.craftedGifts) user.craftedGifts = [];
        if (user.reindeerWins === undefined) user.reindeerWins = 0;
        if (user.equippedAccessory === undefined) user.equippedAccessory = null;
        if (!user.ownedRoles) user.ownedRoles = [];
        if (!user.cooldowns) user.cooldowns = {};
        if (!user.hotChocolateIngredients) user.hotChocolateIngredients = {};
        if (user.wrappedGifts === undefined) user.wrappedGifts = 0;
        if (user.brewedDrinks === undefined) user.brewedDrinks = 0;
        if (!user.adventProgress) user.adventProgress = {};
        if (!user.workshopProgress) user.workshopProgress = {};
        if (user.gingerbreadHouses === undefined) user.gingerbreadHouses = 0;
        if (user.totalChats === undefined) user.totalChats = 0;
    }
    return gameData.users[userId];
}

function generateTreeVisual(level, xp, xpNeeded) {
    const progress = Math.floor((xp / xpNeeded) * 10);
    
    let description = `🎄 **Tree Level:** ${level}\n`;
    description += `📊 **Progress:** [${'█'.repeat(progress)}${'░'.repeat(10 - progress)}] ${xp}/${xpNeeded} XP\n`;
    description += `✨ **XP Modifier:** x${gameData.tree.modifier}\n\n`;
    
    if (gameData.tree.decorations && gameData.tree.decorations.length > 0) {
        description += `**🎨 Tree Decorations:**\n`;
        const decorationCounts = {};
        gameData.tree.decorations.forEach(dec => {
            decorationCounts[dec] = (decorationCounts[dec] || 0) + 1;
        });
        
        Object.entries(decorationCounts).forEach(([decId, count]) => {
            const item = gameData.shopItems.find(i => i.id === decId);
            if (item) {
                description += `${item.name} ${count > 1 ? `x${count}` : ''}\n`;
            }
        });
    } else {
        description += `*The tree is waiting for decorations! Visit the shop to add some festive cheer!*`;
    }
    
    return description;
}

function getTreeAttachment() {
    return new AttachmentBuilder('./assets/christmas_tree.png', { name: 'christmas_tree.png' });
}

async function updateTree(channel, xpGain) {
    const actualGain = Math.floor(xpGain * gameData.tree.modifier);
    gameData.tree.xp += actualGain;
    
    if (actualGain >= 10) {
        try {
            const notifChannel = await client.channels.fetch(TREE_NOTIFICATION_CHANNEL).catch(() => null);
            if (notifChannel) {
                const embed = new EmbedBuilder()
                    .setColor('#FFD700')
                    .setTitle('🎄 Tree XP Gained!')
                    .setDescription(`The community tree just gained **${actualGain} XP**! Keep contributing!`)
                    .setTimestamp();
                await notifChannel.send({ embeds: [embed] });
            }
        } catch (error) {
            console.error('Error sending tree notification:', error);
        }
    }
    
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
        const attachment = getTreeAttachment();
        const embed = new EmbedBuilder()
            .setColor('#00ff00')
            .setTitle('🎄 TREE LEVEL UP! 🎄')
            .setDescription(generateTreeVisual(gameData.tree.level, gameData.tree.xp, gameData.tree.xpNeeded))
            .setImage('attachment://christmas_tree.png')
            .setFooter({ text: `Everyone earned 50 ❄️ for leveling up the tree!` })
            .setTimestamp();
        
        await channel.send({ embeds: [embed], files: [attachment] });
        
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
    
    const specialUserIds = ['1198343958242267358', '1084780104284110858'];
    const isSpecialUser = specialUserIds.includes(message.author.id);
    
    const attackerAccuracy = isSpecialUser ? 100 : 60 + (attacker.upgrades.includes('snowball_speed') ? 10 : 0);
    const attackerDamage = 1 + (attacker.upgrades.includes('snowball_heavy') ? 0.2 : 0);
    
    const hitChance = Math.random() * 100;
    const dodgeChance = isSpecialUser ? 100 : Math.random() * 100;
    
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

async function startWeatherEvent() {
    const weathers = [
        { name: '❄️ Blizzard', emoji: '❄️', snowflakeBonus: 1.5, cookieBonus: 1.2, duration: 600000 },
        { name: '🌨️ Heavy Snow', emoji: '🌨️', snowflakeBonus: 1.3, cookieBonus: 1.1, duration: 900000 },
        { name: '☃️ Perfect Snow Day', emoji: '☃️', snowflakeBonus: 2, cookieBonus: 1.5, duration: 300000 },
        { name: '🎄 Festive Frost', emoji: '🎄', snowflakeBonus: 1.2, cookieBonus: 2, duration: 1200000 },
    ];
    
    const weather = weathers[Math.floor(Math.random() * weathers.length)];
    gameData.currentWeather = weather;
    gameData.weatherEnd = Date.now() + weather.duration;
    await saveData();
    
    const channel = await client.channels.fetch(TREE_NOTIFICATION_CHANNEL).catch(() => null);
    if (channel) {
        const embed = new EmbedBuilder()
            .setColor('#87CEEB')
            .setTitle(`${weather.emoji} Weather Alert: ${weather.name}!`)
            .setDescription(`The weather has changed! Earn **${weather.snowflakeBonus}x** snowflakes and **${weather.cookieBonus}x** cookies from activities!`)
            .setFooter({ text: `Active for ${Math.floor(weather.duration / 60000)} minutes` })
            .setTimestamp();
        await channel.send({ embeds: [embed] });
    }
    
    setTimeout(async () => {
        gameData.currentWeather = null;
        await saveData();
    }, weather.duration);
}

async function startElfStorm() {
    gameData.elfStormActive = true;
    gameData.elfStormProgress = 0;
    gameData.elfStormTarget = Math.floor(Math.random() * 50) + 30;
    await saveData();
    
    const channel = await client.channels.fetch(TREE_NOTIFICATION_CHANNEL).catch(() => null);
    if (channel) {
        const embed = new EmbedBuilder()
            .setColor('#FF0000')
            .setTitle('🧝 ELF EMOJI STORM! 🧝')
            .setDescription(`Quick! Everyone spam the 🧝 emoji to boost Santa!\nTarget: ${gameData.elfStormTarget} emojis in 2 minutes!\nSanta will drop amazing gifts if you succeed!`)
            .setTimestamp();
        await channel.send({ embeds: [embed] });
    }
    
    setTimeout(async () => {
        if (gameData.elfStormProgress >= gameData.elfStormTarget) {
            const rewards = ['common_gift', 'rare_gift', 'epic_gift'];
            for (const userId in gameData.users) {
                const user = gameData.users[userId];
                const reward = rewards[Math.floor(Math.random() * rewards.length)];
                user.gifts.push({ type: reward, timestamp: Date.now() });
                user.snowflakes += Math.floor(Math.random() * 200) + 100;
                user.cookies += Math.floor(Math.random() * 50) + 25;
            }
            await saveData();
            
            if (channel) {
                const embed = new EmbedBuilder()
                    .setColor('#00FF00')
                    .setTitle('🎁 SANTA DELIVERED! 🎁')
                    .setDescription(`You did it! Santa dropped gifts for everyone!\nEveryone received a random gift, snowflakes, and cookies!`)
                    .setTimestamp();
                await channel.send({ embeds: [embed] });
            }
        } else {
            if (channel) {
                await channel.send(`❌ Not enough elves! You only reached ${gameData.elfStormProgress}/${gameData.elfStormTarget} emojis.`);
            }
        }
        gameData.elfStormActive = false;
        gameData.elfStormProgress = 0;
        await saveData();
    }, 120000);
}

async function sendChristmasPoll() {
    const polls = [
        { question: 'Best Christmas song?', options: ['Jingle Bells', 'Silent Night', 'All I Want for Christmas', 'Last Christmas'] },
        { question: 'Favorite Christmas treat?', options: ['Cookies', 'Hot Cocoa', 'Gingerbread', 'Candy Canes'] },
        { question: 'Best Christmas movie?', options: ['Home Alone', 'Elf', 'The Grinch', 'Die Hard'] },
        { question: 'Ideal Christmas weather?', options: ['Heavy Snow', 'Light Flurries', 'Clear & Cold', 'Blizzard'] },
        { question: 'Best gift wrapping color?', options: ['Red & Green', 'Gold', 'Blue & Silver', 'Rainbow'] },
    ];
    
    const poll = polls[Math.floor(Math.random() * polls.length)];
    const channel = await client.channels.fetch(TREE_NOTIFICATION_CHANNEL).catch(() => null);
    
    if (channel) {
        const embed = new EmbedBuilder()
            .setColor('#FF69B4')
            .setTitle('🎄 Christmas Poll!')
            .setDescription(`**${poll.question}**\n\n${poll.options.map((opt, i) => `${i + 1}️⃣ ${opt}`).join('\n')}`)
            .setFooter({ text: 'React with your favorite!' })
            .setTimestamp();
        
        const msg = await channel.send({ embeds: [embed] });
        for (let i = 0; i < poll.options.length; i++) {
            await msg.react(`${i + 1}️⃣`);
        }
    }
}

async function sendNorthPoleNews() {
    const news = [
        '🎅 Santa has been spotted checking his list twice! Have you been naughty or nice?',
        '🦌 Rudolph reports excellent flying conditions tonight! Perfect for gift deliveries!',
        '🧝 The elves have just completed 1000 toys! Production is ahead of schedule!',
        '❄️ The North Pole weather station reports record snowfall! Perfect for snowball fights!',
        '🎄 Mrs. Claus baked 500 batches of cookies today! The elves are very happy!',
        '📬 The mailroom received 10,000 letters today! Keep those wishes coming!',
        '🔔 The reindeer are training hard for Christmas Eve! They\'re in top form!',
        '🎁 Gift wrapping department reports they\'re running low on ribbon! Send help!',
    ];
    
    const newsItem = news[Math.floor(Math.random() * news.length)];
    const channel = await client.channels.fetch(NEWS_CHANNEL_ID).catch(() => null);
    
    if (channel) {
        const embed = new EmbedBuilder()
            .setColor('#C41E3A')
            .setTitle('📰 North Pole News Flash!')
            .setDescription(newsItem)
            .setFooter({ text: 'Live from the North Pole' })
            .setTimestamp();
        
        await channel.send({ content: `<@&${NEWS_ROLE_ID}>`, embeds: [embed] });
    }
}

async function updateNickname(guild, userId, prefix) {
    try {
        const member = await guild.members.fetch(userId);
        const currentNick = member.nickname || member.user.username;
        const cleanNick = currentNick.replace(/^\[.*?\]\s*/, '');
        const newNick = prefix ? `[${prefix}] ${cleanNick}` : cleanNick;
        
        if (newNick.length <= 32) {
            await member.setNickname(newNick);
            return true;
        }
        return false;
    } catch (error) {
        console.error('Error updating nickname:', error);
        return false;
    }
}

client.once('clientReady', async () => {
    console.log(`✅ Bot logged in as ${client.user.tag}`);
    
    await ensureDataDir();
    await loadData();
    
    const channel = await client.channels.fetch(TREE_CHANNEL_ID).catch(() => null);
    if (channel) {
        const attachment = getTreeAttachment();
        const embed = new EmbedBuilder()
            .setColor('#00ff00')
            .setTitle('🎄 Christmas Tree Bot Online! 🎄')
            .setDescription(generateTreeVisual(gameData.tree.level, gameData.tree.xp, gameData.tree.xpNeeded))
            .setImage('attachment://christmas_tree.png')
            .setFooter({ text: 'Use !cmds to see all commands' })
            .setTimestamp();
        
        await channel.send({ embeds: [embed], files: [attachment] });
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
    
    setInterval(async () => {
        if (Math.random() < 0.1 && !gameData.currentWeather) {
            await startWeatherEvent();
        }
    }, 600000);
    
    setInterval(async () => {
        if (Math.random() < 0.05 && !gameData.elfStormActive) {
            await startElfStorm();
        }
    }, 900000);
    
    setInterval(async () => {
        if (Math.random() < 0.3) {
            await sendChristmasPoll();
        }
    }, 1800000);
    
    setInterval(async () => {
        await sendNorthPoleNews();
    }, 3600000);
    
    setInterval(saveData, 60000);
});

client.on('messageCreate', async (message) => {
    if (message.author.bot) return;
    
    if (gameData.elfStormActive && message.content.includes('🧝')) {
        const elfCount = (message.content.match(/🧝/g) || []).length;
        gameData.elfStormProgress += elfCount;
        await saveData();
    }
    
    const user = getUser(message.author.id);
    const now = Date.now();
    const chatCooldown = 60000;
    
    if (!message.content.startsWith(PREFIX)) {
        if (!user.cooldowns.chat || now - user.cooldowns.chat >= chatCooldown) {
            const baseReward = Math.floor(Math.random() * 5) + 3;
            const cookieReward = Math.floor(Math.random() * 2) + 1;
            
            let weatherMultiplier = 1;
            if (gameData.currentWeather && now < gameData.weatherEnd) {
                weatherMultiplier = gameData.currentWeather.snowflakeBonus || 1;
            }
            
            const totalSnowflakes = Math.floor(baseReward * weatherMultiplier);
            
            user.snowflakes += totalSnowflakes;
            user.cookies += cookieReward;
            user.treeContributions++;
            user.totalChats++;
            user.cooldowns.chat = now;
            
            await updateTree(message.channel, 2);
            await saveData();
        }
        return;
    }
    
    const args = message.content.slice(PREFIX.length).trim().split(/ +/);
    const command = args.shift().toLowerCase();
    
    user.treeContributions++;
    if (user.treeContributions % 10 === 0) {
        const channel = await client.channels.fetch(TREE_CHANNEL_ID).catch(() => message.channel);
        await updateTree(channel, 10);
    }
    
    try {
        if (command === 'cmds' || command === 'help') {
            const embed1 = new EmbedBuilder()
                .setColor('#3498db')
                .setTitle('🎄 Christmas Bot Commands - Page 1/2')
                .setDescription('Here are all available commands!')
                .addFields(
                    { name: '🎄 Tree Commands', value: '`!tree` - View the community tree\n`!treemodifier <number>` - Set XP multiplier (admin)', inline: false },
                    { name: '❄️ Economy', value: '`!snowflakes [@user]` - Check snowflakes & cookies\n`!daily` - Claim daily reward\n`!gift @user <amount>` - Gift snowflakes\n`!mine` - Mine for snowflakes\n`!inventory` - View your full inventory\n`!exchange <cookies>` - Exchange 50 ❄️ for 1 🍪', inline: false },
                    { name: '🛒 Shop', value: '`!shop` - Interactive shop with buttons\n`!buy <item_id>` - Purchase an item', inline: false },
                    { name: '🎭 Accessories', value: '`!equip [role_id]` - Equip a purchased role\n`!unequip` - Remove equipped accessory', inline: false },
                    { name: '🎁 Christmas Features', value: '`!gamblegift` - Gamble for mystery gifts\n`!gifts` - View your gifts\n`!opengift <number>` - Open a gift\n`!setgiftprefix <text>` - Set nickname prefix\n`!wrapgift @user` - Wrap a gift for someone', inline: false },
                    { name: '🎄 Advent & More', value: '`!advent` - Open today\'s advent door\n`!hotchocolate` - View recipes\n`!getingredients` - Gather ingredients\n`!brewrecipe <id>` - Brew hot chocolate', inline: false },
                    { name: '🎅 Workshop & Building', value: '`!workshop` - View daily quests\n`!claimquest <id>` - Claim completed quest\n`!gingerbread` - Start competition\n`!buildpart <part>` - Add a part to your house', inline: false },
                    { name: '🔨 Crafting', value: '`!craft [recipe_id]` - View recipes or craft\n`!materials` - View crafting materials', inline: false },
                    { name: '⛄ Classic Games', value: '`!snowball @user` - Start snowball fight\n`!duel @user <bet>` - 1v1 duel\n`!buildsnowman` - Community snowman\n`!reindeer` - Start reindeer race\n`!trivia` - Answer trivia', inline: false }
                )
                .setFooter({ text: 'Click Next to see Advanced Features & Admin Commands!' });
            
            const row = new ActionRowBuilder()
                .addComponents(
                    new ButtonBuilder()
                        .setCustomId('cmds_page_2')
                        .setLabel('Next Page ▶')
                        .setStyle(ButtonStyle.Primary)
                );
            
            await message.reply({ embeds: [embed1], components: [row] });
        }
        
        else if (command === 'tutorial') {
            const embed = new EmbedBuilder()
                .setColor('#00FF7F')
                .setTitle('🎅 Welcome to the Christmas Bot Tutorial!')
                .setDescription('Learn how to use the bot and start your festive journey!\n\n**Choose a topic below to learn more:**')
                .addFields(
                    { name: '📚 Getting Started', value: 'Learn the basics and how to earn your first rewards!', inline: false },
                    { name: '💰 Economy & Currency', value: 'Understand snowflakes ❄️ and cookies 🍪', inline: false },
                    { name: '🎮 Games & Activities', value: 'Discover all the fun games you can play!', inline: false },
                    { name: '🛒 Shopping & Upgrades', value: 'Learn how to spend your currency wisely!', inline: false },
                    { name: '🎁 Advanced Features', value: 'Explore heists, lotteries, prestige, and more!', inline: false }
                )
                .setFooter({ text: 'Click a button below to explore!' })
                .setTimestamp();
            
            const row1 = new ActionRowBuilder()
                .addComponents(
                    new ButtonBuilder()
                        .setCustomId('tutorial_start')
                        .setLabel('📚 Getting Started')
                        .setStyle(ButtonStyle.Success),
                    new ButtonBuilder()
                        .setCustomId('tutorial_economy')
                        .setLabel('💰 Economy')
                        .setStyle(ButtonStyle.Primary),
                    new ButtonBuilder()
                        .setCustomId('tutorial_games')
                        .setLabel('🎮 Games')
                        .setStyle(ButtonStyle.Primary)
                );
            
            const row2 = new ActionRowBuilder()
                .addComponents(
                    new ButtonBuilder()
                        .setCustomId('tutorial_shop')
                        .setLabel('🛒 Shopping')
                        .setStyle(ButtonStyle.Primary),
                    new ButtonBuilder()
                        .setCustomId('tutorial_advanced')
                        .setLabel('🎁 Advanced')
                        .setStyle(ButtonStyle.Danger)
                );
            
            await message.reply({ embeds: [embed], components: [row1, row2] });
        }
        
        else if (command === 'tree') {
            const attachment = getTreeAttachment();
            const embed = new EmbedBuilder()
                .setColor('#00ff00')
                .setTitle('🎄 Community Christmas Tree')
                .setDescription(generateTreeVisual(gameData.tree.level, gameData.tree.xp, gameData.tree.xpNeeded))
                .setImage('attachment://christmas_tree.png')
                .addFields(
                    { name: 'Top Contributors', value: Object.entries(gameData.users)
                        .sort((a, b) => b[1].treeContributions - a[1].treeContributions)
                        .slice(0, 5)
                        .map((entry, i) => `${i + 1}. <@${entry[0]}>: ${entry[1].treeContributions} contributions`)
                        .join('\n') || 'No contributors yet' }
                )
                .setTimestamp();
            
            await message.reply({ embeds: [embed], files: [attachment] });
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
        
        else if (command === 'givesnowflakes') {
            if (!message.member.permissions.has('Administrator')) {
                return message.reply('❌ You need administrator permissions to use this command!');
            }
            
            const target = message.mentions.users.first();
            const amount = parseInt(args[1]);
            
            if (!target) {
                return message.reply('❌ Please mention a user! Usage: `!givesnowflakes @user <amount>`');
            }
            
            if (isNaN(amount) || amount <= 0) {
                return message.reply('❌ Please provide a valid positive amount!');
            }
            
            const targetUser = getUser(target.id);
            targetUser.snowflakes += amount;
            await saveData();
            
            await message.reply(`✅ Gave ${amount} ❄️ to ${target.username}!`);
        }
        
        else if (command === 'givecookies') {
            if (!message.member.permissions.has('Administrator')) {
                return message.reply('❌ You need administrator permissions to use this command!');
            }
            
            const target = message.mentions.users.first();
            const amount = parseInt(args[1]);
            
            if (!target) {
                return message.reply('❌ Please mention a user! Usage: `!givecookies @user <amount>`');
            }
            
            if (isNaN(amount) || amount <= 0) {
                return message.reply('❌ Please provide a valid positive amount!');
            }
            
            const targetUser = getUser(target.id);
            targetUser.cookies += amount;
            await saveData();
            
            await message.reply(`✅ Gave ${amount} 🍪 to ${target.username}!`);
        }
        
        else if (command === 'spawnevent') {
            if (!message.member.permissions.has('Administrator')) {
                return message.reply('❌ You need administrator permissions to use this command!');
            }
            
            const eventType = args[0]?.toLowerCase();
            
            if (!eventType) {
                return message.reply('❌ Please specify an event type! Options: `weather`, `avalanche`, `elfstorm`, `poll`');
            }
            
            if (eventType === 'weather') {
                await startWeatherEvent();
                await message.reply('✅ Weather event started!');
            } else if (eventType === 'avalanche') {
                if (gameData.avalancheActive) {
                    return message.reply('❌ An avalanche event is already active!');
                }
                gameData.avalancheActive = true;
                const embed = new EmbedBuilder()
                    .setColor('#ff0000')
                    .setTitle('🌨️ AVALANCHE EVENT! 🌨️')
                    .setDescription('Quick! Type `!catch` in the next 30 seconds to earn bonus snowflakes!')
                    .setTimestamp();
                await message.channel.send({ embeds: [embed] });
                
                setTimeout(() => {
                    gameData.avalancheActive = false;
                }, 30000);
                
                await message.reply('✅ Avalanche event spawned!');
            } else if (eventType === 'elfstorm') {
                if (gameData.elfStormActive) {
                    return message.reply('❌ An elf storm event is already active!');
                }
                await startElfStorm();
                await message.reply('✅ Elf storm event started!');
            } else if (eventType === 'poll') {
                await sendChristmasPoll();
                await message.reply('✅ Christmas poll sent!');
            } else {
                await message.reply('❌ Invalid event type! Options: `weather`, `avalanche`, `elfstorm`, `poll`');
            }
        }
        
        else if (command === 'exchange') {
            const cookieAmount = parseInt(args[0]);
            
            if (isNaN(cookieAmount) || cookieAmount <= 0) {
                return message.reply('❌ Please specify how many cookies you want! Usage: `!exchange <cookies>`\n💡 Exchange rate: 50 ❄️ = 1 🍪');
            }
            
            const snowflakesCost = cookieAmount * 50;
            
            if (user.snowflakes < snowflakesCost) {
                return message.reply(`❌ Not enough snowflakes! You need ${snowflakesCost} ❄️ to get ${cookieAmount} 🍪\nYou have: ${user.snowflakes} ❄️`);
            }
            
            user.snowflakes -= snowflakesCost;
            user.cookies += cookieAmount;
            await saveData();
            
            const embed = new EmbedBuilder()
                .setColor('#FFD700')
                .setTitle('💱 Exchange Complete!')
                .setDescription(`Successfully exchanged ${snowflakesCost} ❄️ for ${cookieAmount} 🍪!`)
                .addFields(
                    { name: 'New Balance', value: `${user.snowflakes} ❄️ | ${user.cookies} 🍪`, inline: false }
                )
                .setTimestamp();
            
            await message.reply({ embeds: [embed] });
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
            
            const materials = ['wrapping_paper', 'ribbon', 'bow', 'glitter', 'star_dust'];
            const randomMaterial = materials[Math.floor(Math.random() * materials.length)];
            const materialAmount = Math.floor(Math.random() * 2) + 1;
            user.materials[randomMaterial] = (user.materials[randomMaterial] || 0) + materialAmount;
            
            await saveData();
            
            await message.reply(`⛏️ You mined **${mined} ❄️** and **${materialAmount} ${randomMaterial}** from the frozen ground!`);
        }
        
        else if (command === 'gift') {
            const target = message.mentions.users.first();
            const amount = parseInt(args[1]);
            const giftMessage = args.slice(2).join(' ');
            
            if (!target) return message.reply('❌ Please mention a user to gift snowflakes to!');
            if (target.id === message.author.id) return message.reply('❌ You cannot gift yourself!');
            if (isNaN(amount) || amount <= 0) return message.reply('❌ Please specify a valid amount!');
            if (user.snowflakes < amount) return message.reply('❌ You don\'t have enough snowflakes!');
            
            user.snowflakes -= amount;
            const targetUser = getUser(target.id);
            targetUser.snowflakes += amount;
            await saveData();
            
            try {
                const dmEmbed = new EmbedBuilder()
                    .setColor('#FFD700')
                    .setTitle('🎁 You Received a Gift!')
                    .setDescription(`**${message.author.username}** gifted you **${amount} ❄️**!${giftMessage ? `\n\n**Message:** "${giftMessage}"` : ''}`)
                    .setTimestamp();
                await target.send({ embeds: [dmEmbed] });
            } catch (error) {
                console.log('Could not DM user about gift');
            }
            
            await message.reply(`🎁 You gifted **${amount} ❄️** to ${target.username}!${giftMessage ? ' Your message was sent!' : ''}`);
        }
        
        else if (command === 'shop') {
            const categories = {
                roles: gameData.shopItems.filter(i => i.type === 'role'),
                upgrades: gameData.shopItems.filter(i => i.type === 'upgrade'),
                decorations: gameData.shopItems.filter(i => i.type === 'decoration')
            };
            
            const embed = new EmbedBuilder()
                .setColor('#f39c12')
                .setTitle('🛒 Christmas Shop')
                .setDescription(`Your Balance: ${user.snowflakes} ❄️ | ${user.cookies} 🍪\n\nClick buttons below to browse categories!`)
                .setTimestamp();
            
            const row = new ActionRowBuilder()
                .addComponents(
                    new ButtonBuilder()
                        .setCustomId('shop_roles')
                        .setLabel('🎭 Roles')
                        .setStyle(ButtonStyle.Primary),
                    new ButtonBuilder()
                        .setCustomId('shop_upgrades')
                        .setLabel('⚡ Upgrades')
                        .setStyle(ButtonStyle.Success),
                    new ButtonBuilder()
                        .setCustomId('shop_decorations')
                        .setLabel('🎨 Decorations')
                        .setStyle(ButtonStyle.Secondary)
                );
            
            await message.reply({ embeds: [embed], components: [row] });
        }
        
        else if (command === 'buy') {
            const itemId = args[0];
            const item = gameData.shopItems.find(i => i.id === itemId);
            
            if (!item) return message.reply('❌ Item not found! Use !shop to see available items.');
            
            const currency = item.currency || 'snowflakes';
            const currencyEmoji = currency === 'cookies' ? '🍪' : '❄️';
            const userBalance = currency === 'cookies' ? user.cookies : user.snowflakes;
            
            if (userBalance < item.price) {
                return message.reply(`❌ Not enough ${currency}! You need ${item.price} ${currencyEmoji}`);
            }
            
            if (currency === 'cookies') {
                user.cookies -= item.price;
            } else {
                user.snowflakes -= item.price;
            }
            
            if (item.type === 'upgrade') {
                if (user.upgrades.includes(item.id)) {
                    if (currency === 'cookies') {
                        user.cookies += item.price;
                    } else {
                        user.snowflakes += item.price;
                    }
                    return message.reply('❌ You already own this upgrade!');
                }
                user.upgrades.push(item.id);
            } else if (item.type === 'decoration') {
                user.decorations.push(item.id);
                gameData.tree.decorations.push(item.id);
            } else if (item.type === 'role') {
                if (!item.roleId) {
                    if (currency === 'cookies') {
                        user.cookies += item.price;
                    } else {
                        user.snowflakes += item.price;
                    }
                    await saveData();
                    return message.reply('❌ This role has not been configured yet! Contact an admin. (Refunded)');
                }
                
                try {
                    const member = await message.guild.members.fetch(message.author.id);
                    const role = await message.guild.roles.fetch(item.roleId);
                    
                    if (!role) {
                        if (currency === 'cookies') {
                            user.cookies += item.price;
                        } else {
                            user.snowflakes += item.price;
                        }
                        await saveData();
                        return message.reply('❌ Role not found in server! Contact an admin. (Refunded)');
                    }
                    
                    if (member.roles.cache.has(item.roleId)) {
                        if (currency === 'cookies') {
                            user.cookies += item.price;
                        } else {
                            user.snowflakes += item.price;
                        }
                        await saveData();
                        return message.reply('❌ You already have this role! (Refunded)');
                    }
                    
                    await member.roles.add(role);
                    if (!user.ownedRoles.includes(item.id)) {
                        user.ownedRoles.push(item.id);
                    }
                    await saveData();
                    return message.reply(`✅ Successfully purchased **${item.name}** for ${item.price} ${currencyEmoji}! Role granted! Use \`!equip ${item.id}\` to show it off!`);
                } catch (error) {
                    console.error('Error granting role:', error);
                    if (currency === 'cookies') {
                        user.cookies += item.price;
                    } else {
                        user.snowflakes += item.price;
                    }
                    await saveData();
                    return message.reply('❌ Failed to grant role! The bot may lack permissions. (Refunded)');
                }
            }
            
            await saveData();
            await message.reply(`✅ Successfully purchased **${item.name}** for ${item.price} ${currencyEmoji}!`);
        }
        
        else if (command === 'snowball') {
            const target = message.mentions.users.first();
            if (!target) return message.reply('❌ Please mention someone to throw a snowball at!');
            if (target.id === message.author.id) return message.reply('❌ You cannot throw snowballs at yourself!');
            if (target.bot) return message.reply('❌ Bots are immune to snowballs!');
            
            const cooldownTime = 10000;
            const now = Date.now();
            
            if (user.cooldowns.snowball && now - user.cooldowns.snowball < cooldownTime) {
                const timeLeft = cooldownTime - (now - user.cooldowns.snowball);
                const secondsLeft = Math.ceil(timeLeft / 1000);
                return message.reply(`⏰ Snowball cooldown! Wait ${secondsLeft} seconds.`);
            }
            
            user.cooldowns.snowball = now;
            const embed = await handleSnowballFight(message, target);
            await message.reply({ embeds: [embed] });
        }
        
        else if (command === 'duel') {
            const target = message.mentions.users.first();
            const bet = parseInt(args[1]);
            
            if (!target) return message.reply('❌ Please mention someone to duel! Usage: `!duel @user <bet>`');
            if (target.id === message.author.id) return message.reply('❌ You cannot duel yourself!');
            if (target.bot) return message.reply('❌ You cannot duel bots!');
            if (isNaN(bet) || bet <= 0) return message.reply('❌ Please specify a valid bet amount!');
            if (bet < 10) return message.reply('❌ Minimum bet is 10 ❄️!');
            if (user.snowflakes < bet) return message.reply(`❌ You don\'t have enough snowflakes! You have ${user.snowflakes} ❄️`);
            
            const targetUser = getUser(target.id);
            if (targetUser.snowflakes < bet) return message.reply(`❌ ${target.username} doesn\'t have enough snowflakes!`);
            
            if (gameData.activeDuels && gameData.activeDuels[message.author.id]) {
                return message.reply('❌ You already have an active duel! Finish it first.');
            }
            
            if (gameData.activeDuels && gameData.activeDuels[target.id]) {
                return message.reply('❌ That player is already in a duel!');
            }
            
            if (!gameData.activeDuels) gameData.activeDuels = {};
            
            gameData.activeDuels[message.author.id] = {
                challenger: message.author.id,
                opponent: target.id,
                bet: bet,
                timestamp: Date.now(),
                status: 'pending'
            };
            gameData.activeDuels[target.id] = gameData.activeDuels[message.author.id];
            await saveData();
            
            const embed = new EmbedBuilder()
                .setColor('#FF6347')
                .setTitle('⚔️ Duel Challenge!')
                .setDescription(`${message.author.username} has challenged ${target.username} to a duel!\n\n💰 **Bet:** ${bet} ❄️\n🎮 **Format:** Best of 3 rounds\n⚔️ **Choose:** Attack, Defend, or Special\n\n${target.username}, will you accept?`)
                .setFooter({ text: 'Challenge expires in 60 seconds' })
                .setTimestamp();
            
            const row = new ActionRowBuilder()
                .addComponents(
                    new ButtonBuilder()
                        .setCustomId(`duel_accept_${message.author.id}`)
                        .setLabel('⚔️ Accept Duel')
                        .setStyle(ButtonStyle.Success),
                    new ButtonBuilder()
                        .setCustomId(`duel_decline_${message.author.id}`)
                        .setLabel('🚫 Decline')
                        .setStyle(ButtonStyle.Danger)
                );
            
            await message.reply({ content: `${target}`, embeds: [embed], components: [row] });
            
            setTimeout(async () => {
                if (gameData.activeDuels && gameData.activeDuels[message.author.id] && gameData.activeDuels[message.author.id].status === 'pending') {
                    delete gameData.activeDuels[message.author.id];
                    delete gameData.activeDuels[target.id];
                    await saveData();
                }
            }, 60000);
        }
        
        else if (command === 'leaderboard') {
            const category = args[0]?.toLowerCase() || 'all';
            
            const embed = new EmbedBuilder()
                .setColor('#f39c12')
                .setTitle('🏆 Winter Leaderboard')
                .setTimestamp();
            
            if (category === 'all' || category === 'snowflakes') {
                const sortedBySnowflakes = Object.entries(gameData.users)
                    .sort((a, b) => b[1].snowflakes - a[1].snowflakes)
                    .slice(0, 10);
                embed.addFields({ 
                    name: '❄️ Richest Players (Snowflakes)', 
                    value: sortedBySnowflakes.map((entry, i) => 
                        `${i + 1}. <@${entry[0]}>: ${entry[1].snowflakes} ❄️`
                    ).join('\n') || 'No players yet',
                    inline: false 
                });
            }
            
            if (category === 'all' || category === 'cookies') {
                const sortedByCookies = Object.entries(gameData.users)
                    .sort((a, b) => b[1].cookies - a[1].cookies)
                    .slice(0, 10);
                embed.addFields({ 
                    name: '🍪 Cookie Collectors', 
                    value: sortedByCookies.map((entry, i) => 
                        `${i + 1}. <@${entry[0]}>: ${entry[1].cookies} 🍪`
                    ).join('\n') || 'No players yet',
                    inline: false 
                });
            }
            
            if (category === 'all' || category === 'hits') {
                const sortedByHits = Object.entries(gameData.users)
                    .sort((a, b) => b[1].snowballStats.hits - a[1].snowballStats.hits)
                    .slice(0, 10);
                embed.addFields({ 
                    name: '🎯 Best Snowball Shooters', 
                    value: sortedByHits.map((entry, i) => 
                        `${i + 1}. <@${entry[0]}>: ${entry[1].snowballStats.hits} hits`
                    ).join('\n') || 'No players yet',
                    inline: false 
                });
            }
            
            if (category === 'tree') {
                const sortedByContributions = Object.entries(gameData.users)
                    .sort((a, b) => b[1].treeContributions - a[1].treeContributions)
                    .slice(0, 10);
                embed.addFields({ 
                    name: '🎄 Top Tree Contributors', 
                    value: sortedByContributions.map((entry, i) => 
                        `${i + 1}. <@${entry[0]}>: ${entry[1].treeContributions} contributions`
                    ).join('\n') || 'No players yet',
                    inline: false 
                });
            }
            
            if (category === 'reindeer') {
                const sortedByRaces = Object.entries(gameData.users)
                    .sort((a, b) => b[1].reindeerWins - a[1].reindeerWins)
                    .slice(0, 10);
                embed.addFields({ 
                    name: '🦌 Reindeer Race Champions', 
                    value: sortedByRaces.map((entry, i) => 
                        `${i + 1}. <@${entry[0]}>: ${entry[1].reindeerWins} wins`
                    ).join('\n') || 'No players yet',
                    inline: false 
                });
            }
            
            embed.setFooter({ text: 'Use !leaderboard [snowflakes|cookies|hits|tree|reindeer] for specific categories' });
            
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
            const cooldownTime = 120000;
            const now = Date.now();
            
            if (user.cooldowns.buildsnowman && now - user.cooldowns.buildsnowman < cooldownTime) {
                const timeLeft = cooldownTime - (now - user.cooldowns.buildsnowman);
                const minutesLeft = Math.floor(timeLeft / 60000);
                const secondsLeft = Math.ceil((timeLeft % 60000) / 1000);
                return message.reply(`⏰ Snowman building cooldown! Wait ${minutesLeft}m ${secondsLeft}s.`);
            }
            
            if (gameData.snowmanBuilder && gameData.snowmanBuilder.active) {
                return message.reply(`❌ A snowman is already being built by <@${gameData.snowmanBuilder.starter}>! Use the buttons to help!`);
            }
            
            user.cooldowns.buildsnowman = now;
            gameData.snowmanBuilder = {
                active: true,
                starter: message.author.id,
                parts: {},
                needed: ['bottom', 'middle', 'top', 'carrot', 'buttons', 'hat']
            };
            await saveData();
            
            const embed = new EmbedBuilder()
                .setColor('#FFFFFF')
                .setTitle('⛄ Community Snowman Building!')
                .setDescription(`${message.author.username} started building a snowman!\nEveryone click buttons to add parts!\n\n**Parts Needed:**\n${gameData.snowmanBuilder.needed.map(p => `❌ ${p}`).join('\n')}`)
                .setTimestamp();
            
            const row = new ActionRowBuilder()
                .addComponents(
                    new ButtonBuilder().setCustomId('snowman_bottom').setLabel('Add Bottom').setStyle(ButtonStyle.Primary),
                    new ButtonBuilder().setCustomId('snowman_middle').setLabel('Add Middle').setStyle(ButtonStyle.Primary),
                    new ButtonBuilder().setCustomId('snowman_top').setLabel('Add Top').setStyle(ButtonStyle.Primary)
                );
            
            const row2 = new ActionRowBuilder()
                .addComponents(
                    new ButtonBuilder().setCustomId('snowman_carrot').setLabel('Add Carrot').setStyle(ButtonStyle.Success),
                    new ButtonBuilder().setCustomId('snowman_buttons').setLabel('Add Buttons').setStyle(ButtonStyle.Success),
                    new ButtonBuilder().setCustomId('snowman_hat').setLabel('Add Hat').setStyle(ButtonStyle.Success)
                );
            
            await message.reply({ embeds: [embed], components: [row, row2] });
        }
        
        else if (command === 'catch') {
            if (!gameData.avalancheActive) {
                return message.reply('❌ No avalanche event is currently active!');
            }
            
            const cooldownTime = 30000;
            const now = Date.now();
            
            if (user.cooldowns.catch && now - user.cooldowns.catch < cooldownTime) {
                const timeLeft = cooldownTime - (now - user.cooldowns.catch);
                const secondsLeft = Math.ceil(timeLeft / 1000);
                return message.reply(`⏰ Catch cooldown! Wait ${secondsLeft} seconds.`);
            }
            
            user.cooldowns.catch = now;
            const reward = Math.floor(Math.random() * 100 + 50);
            user.snowflakes += reward;
            await saveData();
            
            await message.reply(`🌨️ You caught **${reward} ❄️** from the avalanche!`);
        }
        
        else if (command === 'gamblegift') {
            const cooldownTime = 60000;
            const now = Date.now();
            
            if (user.cooldowns.gamblegift && now - user.cooldowns.gamblegift < cooldownTime) {
                const timeLeft = cooldownTime - (now - user.cooldowns.gamblegift);
                const secondsLeft = Math.ceil(timeLeft / 1000);
                return message.reply(`⏰ Gamble cooldown! Wait ${secondsLeft} seconds.`);
            }
            
            const cost = 100;
            if (user.snowflakes < cost) {
                return message.reply(`❌ You need ${cost} ❄️ to gamble for a gift!`);
            }
            
            user.cooldowns.gamblegift = now;
            user.snowflakes -= cost;
            
            const outcomes = [
                { type: 'powerup_speed', name: '⚡ Speed Powerup', effect: '+20% speed for 1 hour' },
                { type: 'powerup_luck', name: '🍀 Luck Powerup', effect: '+50% rewards for 30 min' },
                { type: 'powerup_double', name: '💎 Double Powerup', effect: '2x snowflakes for 1 hour' },
                { type: 'cookies_50', name: '🍪 50 Cookies', effect: '+50 cookies' },
                { type: 'snowflakes_200', name: '❄️ 200 Snowflakes', effect: '+200 snowflakes' },
                { type: 'common_gift', name: '🎁 Common Gift', effect: 'A wrapped gift' },
                { type: 'rare_gift', name: '🎁 Rare Gift', effect: 'A special gift!' },
                { type: 'nothing', name: '💨 Nothing', effect: 'Better luck next time!' }
            ];
            
            const embed = new EmbedBuilder()
                .setColor('#FFD700')
                .setTitle('🎲 Gift Gambling!')
                .setDescription('Opening your mystery gift...')
                .setTimestamp();
            
            const msg = await message.reply({ embeds: [embed] });
            
            await new Promise(resolve => setTimeout(resolve, 2000));
            
            const outcome = outcomes[Math.floor(Math.random() * outcomes.length)];
            
            if (outcome.type.includes('cookies')) {
                user.cookies += 50;
            } else if (outcome.type.includes('snowflakes')) {
                user.snowflakes += 200;
            } else if (outcome.type.includes('gift')) {
                user.gifts.push({ type: outcome.type, timestamp: Date.now() });
            } else if (outcome.type.includes('powerup')) {
                user.gifts.push({ type: outcome.type, timestamp: Date.now(), duration: outcome.type.includes('luck') ? 1800000 : 3600000 });
            }
            
            await saveData();
            
            const resultEmbed = new EmbedBuilder()
                .setColor(outcome.type === 'nothing' ? '#ff0000' : '#00ff00')
                .setTitle('🎁 You received:')
                .setDescription(`**${outcome.name}**\n${outcome.effect}`)
                .setTimestamp();
            
            await msg.edit({ embeds: [resultEmbed] });
        }
        
        else if (command === 'secretgifter') {
            if (!message.member.permissions.has('Administrator')) {
                return message.reply('❌ Only administrators can set secret gifters!');
            }
            
            const target = message.mentions.users.first();
            if (!target) {
                return message.reply('❌ Please mention a user to make the secret gifter!');
            }
            
            gameData.secretGifter = {
                gifter: target.id,
                active: true,
                timestamp: Date.now()
            };
            await saveData();
            
            await message.reply(`✅ <@${target.id}> has been selected as the Secret Gifter! They can now use !sendgift`);
            
            try {
                await target.send(`🎅 You've been selected as the Secret Gifter! Use \`!sendgift @user <message>\` in the server to send anonymous gifts!`);
            } catch (error) {
                console.error('Could not DM secret gifter');
            }
        }
        
        else if (command === 'sendgift') {
            if (!gameData.secretGifter || gameData.secretGifter.gifter !== message.author.id) {
                return message.reply('❌ You are not the current Secret Gifter!');
            }
            
            const target = message.mentions.users.first();
            const giftMessage = args.slice(1).join(' ');
            
            if (!target || !giftMessage) {
                return message.reply('❌ Usage: !sendgift @user <message>');
            }
            
            const targetUser = getUser(target.id);
            const giftValue = Math.floor(Math.random() * 200) + 100;
            targetUser.snowflakes += giftValue;
            targetUser.cookies += 50;
            
            targetUser.pendingGift = {
                from: message.author.id,
                message: giftMessage,
                value: giftValue,
                timestamp: Date.now()
            };
            
            await saveData();
            
            const embed = new EmbedBuilder()
                .setColor('#FF1493')
                .setTitle('🎁 Secret Gift Received!')
                .setDescription(`${target.username}, someone sent you a secret gift!\n\n**Message:** "${giftMessage}"\n**Rewards:** ${giftValue} ❄️ and 50 🍪\n\nGuess who sent it using \`!guessgifter @user\` for bonus rewards!`)
                .setTimestamp();
            
            await message.channel.send({ embeds: [embed] });
            await message.delete().catch(() => {});
        }
        
        else if (command === 'guessgifter') {
            if (!user.pendingGift) {
                return message.reply('❌ You don\'t have a pending secret gift to guess!');
            }
            
            const guess = message.mentions.users.first();
            if (!guess) {
                return message.reply('❌ Please mention who you think sent the gift!');
            }
            
            const correct = guess.id === user.pendingGift.from;
            
            if (correct) {
                user.snowflakes += 300;
                user.cookies += 100;
                const gifter = getUser(user.pendingGift.from);
                gifter.snowflakes += 200;
                gifter.cookies += 75;
                
                await message.reply(`✅ **CORRECT!** ${guess.username} was the Secret Gifter!\nYou earned 300 ❄️ and 100 🍪!\nThey earned 200 ❄️ and 75 🍪 for being generous!`);
            } else {
                user.snowflakes += 50;
                await message.reply(`❌ Wrong guess! The Secret Gifter was <@${user.pendingGift.from}>!\nYou still get 50 ❄️ as a consolation prize.`);
            }
            
            delete user.pendingGift;
            await saveData();
        }
        
        else if (command === 'reindeer') {
            if (gameData.reindeerRace && gameData.reindeerRace.active) {
                return message.reply('❌ A reindeer race is already in progress!');
            }
            
            gameData.reindeerRace = {
                active: true,
                participants: [message.author.id],
                positions: { [message.author.id]: 0 },
                startTime: Date.now(),
                distance: 100
            };
            await saveData();
            
            const embed = new EmbedBuilder()
                .setColor('#8B4513')
                .setTitle('🦌 Reindeer Rodeo Starting!')
                .setDescription(`${message.author.username} started a reindeer race!\nClick the button to join! Race starts in 15 seconds!\n\nFirst to reach 100m wins prizes!`)
                .setTimestamp();
            
            const row = new ActionRowBuilder()
                .addComponents(
                    new ButtonBuilder()
                        .setCustomId('reindeer_join')
                        .setLabel('🦌 Join Race')
                        .setStyle(ButtonStyle.Success)
                );
            
            await message.reply({ embeds: [embed], components: [row] });
            
            setTimeout(async () => {
                if (gameData.reindeerRace && gameData.reindeerRace.active) {
                    const raceEmbed = new EmbedBuilder()
                        .setColor('#FF0000')
                        .setTitle('🏁 Race Started!')
                        .setDescription('Spam the 🦌 emoji to move your reindeer!')
                        .setTimestamp();
                    
                    const row2 = new ActionRowBuilder()
                        .addComponents(
                            new ButtonBuilder()
                                .setCustomId('reindeer_move')
                                .setLabel('🦌 GO!')
                                .setStyle(ButtonStyle.Danger)
                        );
                    
                    await message.channel.send({ embeds: [raceEmbed], components: [row2] });
                }
            }, 15000);
        }
        
        else if (command === 'craft') {
            const recipeId = args[0];
            const recipe = gameData.craftingRecipes.find(r => r.id === recipeId);
            
            if (!recipeId) {
                const embed = new EmbedBuilder()
                    .setColor('#FFA500')
                    .setTitle('🔨 Crafting Recipes')
                    .setDescription('Click a button below to craft a gift!\n\n**Your Materials:**\n' + 
                        (Object.keys(user.materials).length > 0 
                            ? Object.entries(user.materials).map(([mat, amt]) => `${mat}: ${amt}`).join(', ')
                            : 'None - use !mine to get materials!') + 
                        '\n\n**Available Recipes:**');
                
                gameData.craftingRecipes.forEach(recipe => {
                    const materials = Object.entries(recipe.materials).map(([mat, amt]) => `${mat}: ${amt}`).join(', ');
                    embed.addFields({ 
                        name: `${recipe.name} (${recipe.rarity})`, 
                        value: `Materials: ${materials}`,
                        inline: false 
                    });
                });
                
                const buttons = gameData.craftingRecipes.map(recipe => 
                    new ButtonBuilder()
                        .setCustomId(`craft_${recipe.id}`)
                        .setLabel(`Craft ${recipe.name}`)
                        .setStyle(recipe.rarity === 'legendary' ? ButtonStyle.Danger : 
                                 recipe.rarity === 'epic' ? ButtonStyle.Primary : 
                                 recipe.rarity === 'rare' ? ButtonStyle.Success : ButtonStyle.Secondary)
                );
                
                const row1 = new ActionRowBuilder().addComponents(...buttons.slice(0, 2));
                const row2 = new ActionRowBuilder().addComponents(...buttons.slice(2, 4));
                
                return message.reply({ embeds: [embed], components: [row1, row2] });
            }
            
            if (!recipe) {
                return message.reply('❌ Recipe not found! Use `!craft` to see all recipes.');
            }
            
            for (const [material, amount] of Object.entries(recipe.materials)) {
                if (!user.materials[material] || user.materials[material] < amount) {
                    return message.reply(`❌ You don't have enough ${material}! You need ${amount} but have ${user.materials[material] || 0}.`);
                }
            }
            
            for (const [material, amount] of Object.entries(recipe.materials)) {
                user.materials[material] -= amount;
            }
            
            user.craftedGifts.push({ type: recipe.id, rarity: recipe.rarity, timestamp: Date.now() });
            user.gifts.push({ type: recipe.id, rarity: recipe.rarity, timestamp: Date.now() });
            
            await saveData();
            
            await message.reply(`✅ Successfully crafted **${recipe.name}** (${recipe.rarity})!`);
        }
        
        else if (command === 'materials') {
            const embed = new EmbedBuilder()
                .setColor('#8B4513')
                .setTitle('🎒 Your Crafting Materials')
                .setDescription(Object.keys(user.materials).length > 0 
                    ? Object.entries(user.materials).map(([mat, amt]) => `${mat}: ${amt}`).join('\n')
                    : 'You have no materials yet! Participate in events to collect them!')
                .setTimestamp();
            
            await message.reply({ embeds: [embed] });
        }
        
        else if (command === 'gifts') {
            const embed = new EmbedBuilder()
                .setColor('#FF1493')
                .setTitle('🎁 Your Gifts')
                .setDescription(user.gifts.length > 0 
                    ? user.gifts.map((g, i) => `${i + 1}. ${g.type} ${g.rarity ? `(${g.rarity})` : ''}`).join('\n')
                    : 'You have no gifts yet! Gamble, craft, or participate in events!')
                .setFooter({ text: 'Use !opengift <number> to open a gift' })
                .setTimestamp();
            
            await message.reply({ embeds: [embed] });
        }
        
        else if (command === 'opengift') {
            const giftIndex = parseInt(args[0]) - 1;
            
            if (isNaN(giftIndex) || giftIndex < 0 || giftIndex >= user.gifts.length) {
                return message.reply('❌ Invalid gift number! Use `!gifts` to see your gifts.');
            }
            
            const gift = user.gifts[giftIndex];
            user.gifts.splice(giftIndex, 1);
            
            const rewards = {
                snowflakes: Math.floor(Math.random() * 300) + 100,
                cookies: Math.floor(Math.random() * 100) + 50
            };
            
            if (gift.rarity === 'rare') {
                rewards.snowflakes *= 2;
                rewards.cookies *= 2;
            } else if (gift.rarity === 'epic') {
                rewards.snowflakes *= 3;
                rewards.cookies *= 3;
            } else if (gift.rarity === 'legendary') {
                rewards.snowflakes *= 5;
                rewards.cookies *= 5;
            }
            
            user.snowflakes += rewards.snowflakes;
            user.cookies += rewards.cookies;
            
            if (Math.random() < 0.6) {
                const materials = ['wrapping_paper', 'ribbon', 'bow', 'glitter', 'star_dust'];
                const randomMaterial = materials[Math.floor(Math.random() * materials.length)];
                const amount = Math.floor(Math.random() * 3) + 1;
                user.materials[randomMaterial] = (user.materials[randomMaterial] || 0) + amount;
                await saveData();
                
                await message.reply(`🎁 Opened ${gift.type}!\nYou received: ${rewards.snowflakes} ❄️, ${rewards.cookies} 🍪, and ${amount} ${randomMaterial}!`);
            } else {
                await saveData();
                await message.reply(`🎁 Opened ${gift.type}!\nYou received: ${rewards.snowflakes} ❄️ and ${rewards.cookies} 🍪!`);
            }
        }
        
        else if (command === 'setgiftprefix') {
            const prefix = args.join(' ');
            
            if (!prefix || prefix.length > 10) {
                return message.reply('❌ Please provide a prefix (max 10 characters)! Use `!setgiftprefix none` to remove.');
            }
            
            if (prefix.toLowerCase() === 'none') {
                user.giftPrefix = null;
                await updateNickname(message.guild, message.author.id, null);
                await saveData();
                return message.reply('✅ Gift prefix removed!');
            }
            
            user.giftPrefix = prefix;
            const success = await updateNickname(message.guild, message.author.id, prefix);
            await saveData();
            
            if (success) {
                await message.reply(`✅ Gift prefix set to [${prefix}]! Your nickname has been updated.`);
            } else {
                await message.reply(`⚠️ Gift prefix set to [${prefix}], but couldn't update nickname (permission issue or name too long).`);
            }
        }
        
        else if (command === 'equip') {
            const roleId = args[0];
            
            if (!roleId) {
                const embed = new EmbedBuilder()
                    .setColor('#9B59B6')
                    .setTitle('🎭 Your Owned Roles')
                    .setDescription(user.ownedRoles.length > 0 
                        ? user.ownedRoles.map(id => {
                            const item = gameData.shopItems.find(i => i.id === id);
                            return item ? `${item.name} - ID: ${item.id}` : id;
                        }).join('\n')
                        : 'You don\'t own any roles yet! Buy them from the shop using `!shop`')
                    .setFooter({ text: 'Use !equip <role_id> to equip a role' })
                    .setTimestamp();
                
                return message.reply({ embeds: [embed] });
            }
            
            if (!user.ownedRoles.includes(roleId)) {
                return message.reply('❌ You don\'t own this role! Buy it from the shop first.');
            }
            
            const item = gameData.shopItems.find(i => i.id === roleId);
            if (!item) {
                return message.reply('❌ Role not found!');
            }
            
            user.equippedAccessory = roleId;
            const prefix = item.name.split(' ')[0];
            const success = await updateNickname(message.guild, message.author.id, prefix);
            await saveData();
            
            try {
                const channel = await client.channels.fetch(TREE_NOTIFICATION_CHANNEL).catch(() => null);
                if (channel) {
                    const embed = new EmbedBuilder()
                        .setColor('#FF1493')
                        .setTitle('✨ New Accessory Equipped!')
                        .setDescription(`<@&${ACCESSORY_PING_ROLE_ID}> ${message.author.username} just equipped **${item.name}**!`)
                        .setTimestamp();
                    await channel.send({ embeds: [embed] });
                }
            } catch (error) {
                console.error('Error sending accessory notification:', error);
            }
            
            if (success) {
                await message.reply(`✅ Successfully equipped **${item.name}**! Your nickname has been updated.`);
            } else {
                await message.reply(`✅ Equipped **${item.name}**, but couldn't update nickname (permission issue or name too long).`);
            }
        }
        
        else if (command === 'unequip') {
            if (!user.equippedAccessory) {
                return message.reply('❌ You don\'t have any accessory equipped!');
            }
            
            user.equippedAccessory = null;
            await updateNickname(message.guild, message.author.id, user.giftPrefix);
            await saveData();
            
            await message.reply('✅ Accessory unequipped! Nickname restored.');
        }
        
        else if (command === 'inventory') {
            const embed = new EmbedBuilder()
                .setColor('#3498db')
                .setTitle('🎒 Your Inventory')
                .addFields(
                    { name: '💰 Currency', value: `${user.snowflakes} ❄️ Snowflakes\n${user.cookies} 🍪 Cookies`, inline: true },
                    { name: '🎭 Owned Roles', value: user.ownedRoles.length > 0 
                        ? user.ownedRoles.map(id => gameData.shopItems.find(i => i.id === id)?.name || id).join('\n').substring(0, 1024)
                        : 'None', inline: true },
                    { name: '⚡ Upgrades', value: user.upgrades.length > 0 
                        ? user.upgrades.map(id => gameData.shopItems.find(i => i.id === id)?.name || id).join('\n').substring(0, 1024)
                        : 'None', inline: false },
                    { name: '🎁 Gifts', value: `${user.gifts.length} gifts`, inline: true },
                    { name: '🎨 Decorations Placed', value: `${user.decorations.length} decorations`, inline: true },
                    { name: '✨ Equipped', value: user.equippedAccessory 
                        ? gameData.shopItems.find(i => i.id === user.equippedAccessory)?.name || 'Unknown'
                        : 'None', inline: true }
                )
                .setTimestamp();
            
            await message.reply({ embeds: [embed] });
        }
        
        else if (command === 'advent') {
            const today = new Date();
            const day = today.getDate();
            const month = today.getMonth() + 1;
            
            if (month !== 12 || day > 25) {
                return message.reply('🎄 The Advent Calendar is only available in December (days 1-25)!');
            }
            
            if (user.adventProgress[day]) {
                return message.reply(`✅ You already opened today's door (Day ${day})!`);
            }
            
            const rewards = [
                { day: 1, snowflakes: 100, cookies: 25, special: null },
                { day: 5, snowflakes: 200, cookies: 50, special: 'Speed Snowball upgrade!' },
                { day: 10, snowflakes: 300, cookies: 75, special: 'Common Gift!' },
                { day: 15, snowflakes: 400, cookies: 100, special: 'Rare Gift!' },
                { day: 20, snowflakes: 500, cookies: 150, special: 'Epic Gift!' },
                { day: 25, snowflakes: 1000, cookies: 500, special: 'Legendary Gift + Mystery Role!' }
            ];
            
            const reward = rewards.find(r => r.day === day) || { day, snowflakes: 150, cookies: 35, special: null };
            
            user.snowflakes += reward.snowflakes;
            user.cookies += reward.cookies;
            user.adventProgress[day] = true;
            
            if (reward.special) {
                if (reward.special.includes('Gift')) {
                    const giftType = reward.special.toLowerCase().includes('legendary') ? 'legendary_gift' :
                                   reward.special.toLowerCase().includes('epic') ? 'epic_gift' :
                                   reward.special.toLowerCase().includes('rare') ? 'rare_gift' : 'common_gift';
                    user.gifts.push({ type: giftType, timestamp: Date.now() });
                }
                if (reward.special.includes('upgrade')) {
                    if (!user.upgrades.includes('snowball_speed')) {
                        user.upgrades.push('snowball_speed');
                    }
                }
            }
            
            await saveData();
            
            let replyMsg = `🎄 **Day ${day} of Advent!**\n\nYou received:\n• ${reward.snowflakes} ❄️\n• ${reward.cookies} 🍪`;
            if (reward.special) {
                replyMsg += `\n• **BONUS:** ${reward.special}`;
            }
            await message.reply(replyMsg);
        }
        
        else if (command === 'hotchocolate' || command === 'brew') {
            const embed = new EmbedBuilder()
                .setColor('#8B4513')
                .setTitle('☕ Hot Chocolate Cafe')
                .setDescription('Brew delicious hot chocolate recipes!\n\n**Your Ingredients:**\n' + 
                    (Object.keys(user.hotChocolateIngredients).length > 0 
                        ? Object.entries(user.hotChocolateIngredients).map(([ing, amt]) => `${ing}: ${amt}`).join('\n')
                        : 'None - use !getingredients to collect some!'))
                .addFields(
                    { name: 'Available Recipes', value: '`!brew <recipe_id>` to make one!' }
                )
                .setTimestamp();
            
            gameData.hotChocolateRecipes.forEach(recipe => {
                const ingredients = Object.entries(recipe.ingredients).map(([ing, amt]) => `${ing}: ${amt}`).join(', ');
                embed.addFields({ 
                    name: `${recipe.name} (ID: ${recipe.id})`, 
                    value: `Ingredients: ${ingredients}\nReward: ${recipe.reward} ❄️, ${recipe.cookieReward} 🍪`,
                    inline: false 
                });
            });
            
            await message.reply({ embeds: [embed] });
        }
        
        else if (command === 'getingredients') {
            const cooldownTime = 300000;
            const now = Date.now();
            
            if (user.cooldowns.getingredients && now - user.cooldowns.getingredients < cooldownTime) {
                const timeLeft = cooldownTime - (now - user.cooldowns.getingredients);
                const minutesLeft = Math.ceil(timeLeft / 60000);
                return message.reply(`⏰ Ingredient gathering cooldown! Wait ${minutesLeft} minutes.`);
            }
            
            const ingredients = ['milk', 'cocoa', 'peppermint', 'marshmallow', 'whipped_cream'];
            const randomIng = ingredients[Math.floor(Math.random() * ingredients.length)];
            const amount = Math.floor(Math.random() * 3) + 1;
            
            user.hotChocolateIngredients[randomIng] = (user.hotChocolateIngredients[randomIng] || 0) + amount;
            user.cooldowns.getingredients = now;
            await saveData();
            
            await message.reply(`☕ You gathered **${amount} ${randomIng}**!`);
        }
        
        else if (command === 'brewrecipe') {
            const recipeId = args[0];
            const recipe = gameData.hotChocolateRecipes.find(r => r.id === recipeId);
            
            if (!recipe) {
                return message.reply('❌ Recipe not found! Use `!hotchocolate` to see all recipes.');
            }
            
            for (const [ingredient, amount] of Object.entries(recipe.ingredients)) {
                if (!user.hotChocolateIngredients[ingredient] || user.hotChocolateIngredients[ingredient] < amount) {
                    return message.reply(`❌ You don't have enough ${ingredient}! You need ${amount} but have ${user.hotChocolateIngredients[ingredient] || 0}.`);
                }
            }
            
            for (const [ingredient, amount] of Object.entries(recipe.ingredients)) {
                user.hotChocolateIngredients[ingredient] -= amount;
            }
            
            user.snowflakes += recipe.reward;
            user.cookies += recipe.cookieReward;
            user.brewedDrinks++;
            await saveData();
            
            await message.reply(`☕ You brewed **${recipe.name}**! Earned ${recipe.reward} ❄️ and ${recipe.cookieReward} 🍪!`);
        }
        
        else if (command === 'wrapgift') {
            const target = message.mentions.users.first();
            if (!target) return message.reply('❌ Please mention someone to wrap a gift for!');
            if (target.id === message.author.id) return message.reply('❌ You cannot wrap gifts for yourself!');
            
            const cost = 50;
            if (user.snowflakes < cost) {
                return message.reply(`❌ You need ${cost} ❄️ to wrap a gift!`);
            }
            
            user.snowflakes -= cost;
            user.wrappedGifts++;
            
            const targetUser = getUser(target.id);
            const giftValue = Math.floor(Math.random() * 100) + 75;
            targetUser.snowflakes += giftValue;
            targetUser.cookies += 25;
            
            await saveData();
            
            await message.reply(`🎁 You wrapped a beautiful gift for ${target.username}! They received ${giftValue} ❄️ and 25 🍪!`);
        }
        
        else if (command === 'workshop') {
            const embed = new EmbedBuilder()
                .setColor('#C41E3A')
                .setTitle('🎅 Santa\'s Workshop Quests')
                .setDescription('Complete daily quests for bonus rewards!\n\n**Your Progress:**')
                .setTimestamp();
            
            gameData.workshopQuests.forEach(quest => {
                let progress = 0;
                if (quest.type === 'wrap') progress = user.wrappedGifts || 0;
                else if (quest.type === 'brew') progress = user.brewedDrinks || 0;
                else if (quest.type === 'snowman') progress = user.gingerbreadHouses || 0;
                else if (quest.type === 'duel') progress = user.snowballStats.wins || 0;
                else if (quest.type === 'chat') progress = user.totalChats || 0;
                
                const completed = progress >= quest.requirement;
                const claimed = user.workshopProgress[quest.id];
                
                let status = completed ? (claimed ? '✅ Completed & Claimed' : '🎁 Ready to Claim!') : `📊 ${progress}/${quest.requirement}`;
                
                embed.addFields({ 
                    name: `${quest.name}`, 
                    value: `${status}\nReward: ${quest.reward} ❄️, ${quest.cookies} 🍪\n${completed && !claimed ? '**Use `!claimquest ' + quest.id + '` to claim!**' : ''}`,
                    inline: false 
                });
            });
            
            await message.reply({ embeds: [embed] });
        }
        
        else if (command === 'claimquest') {
            const questId = args[0];
            const quest = gameData.workshopQuests.find(q => q.id === questId);
            
            if (!quest) {
                return message.reply('❌ Quest not found! Use `!workshop` to see all quests.');
            }
            
            if (user.workshopProgress[questId]) {
                return message.reply('❌ You already claimed this quest reward!');
            }
            
            let progress = 0;
            if (quest.type === 'wrap') progress = user.wrappedGifts || 0;
            else if (quest.type === 'brew') progress = user.brewedDrinks || 0;
            else if (quest.type === 'snowman') progress = user.gingerbreadHouses || 0;
            else if (quest.type === 'duel') progress = user.snowballStats.wins || 0;
            else if (quest.type === 'chat') progress = user.totalChats || 0;
            
            if (progress < quest.requirement) {
                return message.reply(`❌ Quest not completed yet! Progress: ${progress}/${quest.requirement}`);
            }
            
            user.snowflakes += quest.reward;
            user.cookies += quest.cookies;
            user.workshopProgress[questId] = true;
            await saveData();
            
            await message.reply(`🎁 Quest completed! You earned ${quest.reward} ❄️ and ${quest.cookies} 🍪!`);
        }
        
        else if (command === 'gingerbread') {
            if (gameData.gingerbreadCompetitions.some(c => c.active)) {
                return message.reply('❌ A gingerbread competition is already in progress!');
            }
            
            gameData.gingerbreadCompetitions.push({
                active: true,
                starter: message.author.id,
                participants: {},
                startTime: Date.now(),
                duration: 120000
            });
            
            await saveData();
            
            const embed = new EmbedBuilder()
                .setColor('#D2691E')
                .setTitle('🏠 Gingerbread House Competition!')
                .setDescription(`${message.author.username} started a gingerbread house building competition!\n\nCollect parts to build your house! Each part costs 20 ❄️.\n\n**Parts needed:**\n${gameData.gingerbreadParts.map(p => `❌ ${p}`).join('\n')}\n\nCompetition ends in 2 minutes! Use \`!buildpart <part_name>\` to add parts!`)
                .setTimestamp();
            
            await message.reply({ embeds: [embed] });
            
            setTimeout(async () => {
                const competition = gameData.gingerbreadCompetitions.find(c => c.active);
                if (competition) {
                    competition.active = false;
                    
                    let winner = null;
                    let maxParts = 0;
                    
                    for (const [userId, parts] of Object.entries(competition.participants)) {
                        if (parts.length > maxParts) {
                            maxParts = parts.length;
                            winner = userId;
                        }
                    }
                    
                    if (winner) {
                        const winnerUser = getUser(winner);
                        winnerUser.snowflakes += 500;
                        winnerUser.cookies += 200;
                        winnerUser.gingerbreadHouses++;
                        await saveData();
                        
                        const embed = new EmbedBuilder()
                            .setColor('#FFD700')
                            .setTitle('🏆 Gingerbread Competition Complete!')
                            .setDescription(`**Winner:** <@${winner}> with ${maxParts} parts!\n\n**Prize:** 500 ❄️ and 200 🍪!`)
                            .setTimestamp();
                        
                        const channel = await client.channels.fetch(TREE_NOTIFICATION_CHANNEL).catch(() => null);
                        if (channel) {
                            await channel.send({ embeds: [embed] });
                        }
                    }
                }
            }, 120000);
        }
        
        else if (command === 'buildpart') {
            const competition = gameData.gingerbreadCompetitions.find(c => c.active);
            if (!competition) {
                return message.reply('❌ No active gingerbread competition!');
            }
            
            const partName = args[0]?.toLowerCase();
            if (!gameData.gingerbreadParts.includes(partName)) {
                return message.reply(`❌ Invalid part! Choose from: ${gameData.gingerbreadParts.join(', ')}`);
            }
            
            const cost = 20;
            if (user.snowflakes < cost) {
                return message.reply(`❌ You need ${cost} ❄️ to add a part!`);
            }
            
            if (!competition.participants[message.author.id]) {
                competition.participants[message.author.id] = [];
            }
            
            if (competition.participants[message.author.id].includes(partName)) {
                return message.reply('❌ You already added this part!');
            }
            
            user.snowflakes -= cost;
            competition.participants[message.author.id].push(partName);
            await saveData();
            
            await message.reply(`🏠 You added a **${partName}** to your gingerbread house! (${competition.participants[message.author.id].length}/${gameData.gingerbreadParts.length} parts)`);
        }
        
        else if (command === 'gamble') {
            const amount = parseInt(args[0]);
            
            if (isNaN(amount) || amount <= 0) {
                return message.reply('❌ Please specify a valid amount! Usage: `!gamble <amount>`');
            }
            
            if (amount < 50) {
                return message.reply('❌ Minimum bet is 50 ❄️!');
            }
            
            if (user.snowflakes < amount) {
                return message.reply(`❌ You don't have enough snowflakes! You have ${user.snowflakes} ❄️`);
            }
            
            user.snowflakes -= amount;
            
            const chance = Math.random() * 100;
            let winnings = 0;
            let result = '';
            
            if (chance < 1) {
                winnings = amount * 10;
                result = `🎰 **MEGA JACKPOT!** You won **${winnings} ❄️**! (10x multiplier!)`;
                user.snowflakes += winnings;
            } else if (chance < 10) {
                winnings = amount * 3;
                result = `🎊 **BIG WIN!** You won **${winnings} ❄️**! (3x multiplier!)`;
                user.snowflakes += winnings;
            } else if (chance < 45) {
                winnings = amount * 2;
                result = `✨ **You won!** You got **${winnings} ❄️**! (2x multiplier)`;
                user.snowflakes += winnings;
            } else {
                result = `💸 **You lost...** Better luck next time! (-${amount} ❄️)`;
            }
            
            await saveData();
            
            const embed = new EmbedBuilder()
                .setColor(winnings > 0 ? '#00FF00' : '#FF0000')
                .setTitle('🎰 Snowflake Gamble!')
                .setDescription(result)
                .addFields(
                    { name: 'Bet Amount', value: `${amount} ❄️`, inline: true },
                    { name: 'New Balance', value: `${user.snowflakes} ❄️`, inline: true }
                )
                .setTimestamp();
            
            await message.reply({ embeds: [embed] });
        }
        
        else if (command === 'heist') {
            if (!gameData.activeHeist) {
                gameData.activeHeist = {
                    active: true,
                    participants: [message.author.id],
                    pot: 0,
                    startTime: Date.now()
                };
                await saveData();
                
                const embed = new EmbedBuilder()
                    .setColor('#FF6347')
                    .setTitle('🏦 BANK HEIST STARTING!')
                    .setDescription(`${message.author.username} is organizing a heist on Santa's vault!\n\n💰 **Entry Fee:** 100 ❄️\n⏱️ **Time to Join:** 30 seconds\n🎁 **Reward:** Share of the vault based on participation!\n\nType \`!joinheist\` to participate!`)
                    .setTimestamp();
                
                await message.reply({ embeds: [embed] });
                
                setTimeout(async () => {
                    if (!gameData.activeHeist || !gameData.activeHeist.active) return;
                    
                    const participants = gameData.activeHeist.participants.length;
                    const successChance = Math.min(participants * 15 + 30, 90);
                    const success = Math.random() * 100 < successChance;
                    
                    if (success) {
                        const vaultAmount = participants * 500;
                        const sharePerPerson = Math.floor(vaultAmount / participants);
                        
                        for (const userId of gameData.activeHeist.participants) {
                            const u = getUser(userId);
                            u.snowflakes += sharePerPerson;
                        }
                        
                        const embed = new EmbedBuilder()
                            .setColor('#00FF00')
                            .setTitle('🎉 HEIST SUCCESSFUL!')
                            .setDescription(`The crew successfully robbed Santa's vault!\n\n💰 **Total Stolen:** ${vaultAmount} ❄️\n👥 **Participants:** ${participants}\n🎁 **Each Player Earned:** ${sharePerPerson} ❄️`)
                            .setTimestamp();
                        
                        const channel = await client.channels.fetch(TREE_NOTIFICATION_CHANNEL).catch(() => null);
                        if (channel) await channel.send({ embeds: [embed] });
                    } else {
                        const embed = new EmbedBuilder()
                            .setColor('#FF0000')
                            .setTitle('🚨 HEIST FAILED!')
                            .setDescription(`The crew was caught by the elves! Everyone lost their entry fee!\n\n👥 **Participants:** ${participants}\n💸 **Lost:** 100 ❄️ each`)
                            .setTimestamp();
                        
                        const channel = await client.channels.fetch(TREE_NOTIFICATION_CHANNEL).catch(() => null);
                        if (channel) await channel.send({ embeds: [embed] });
                    }
                    
                    gameData.activeHeist = null;
                    await saveData();
                }, 30000);
            } else {
                await message.reply('❌ A heist is already in progress! Use `!joinheist` to join!');
            }
        }
        
        else if (command === 'joinheist') {
            if (!gameData.activeHeist || !gameData.activeHeist.active) {
                return message.reply('❌ No active heist! Use `!heist` to start one.');
            }
            
            if (gameData.activeHeist.participants.includes(message.author.id)) {
                return message.reply('❌ You already joined this heist!');
            }
            
            if (user.snowflakes < 100) {
                return message.reply('❌ You need 100 ❄️ to join the heist!');
            }
            
            user.snowflakes -= 100;
            gameData.activeHeist.participants.push(message.author.id);
            await saveData();
            
            await message.reply(`✅ You joined the heist! ${gameData.activeHeist.participants.length} criminals ready!`);
        }
        
        else if (command === 'lottery') {
            if (!gameData.activeLottery) {
                gameData.activeLottery = {
                    active: true,
                    pot: 0,
                    tickets: {},
                    drawTime: Date.now() + 120000
                };
                await saveData();
                
                const embed = new EmbedBuilder()
                    .setColor('#FFD700')
                    .setTitle('🎟️ CHRISTMAS LOTTERY STARTED!')
                    .setDescription(`Buy tickets for a chance to win the entire pot!\n\n🎫 **Ticket Price:** 50 ❄️\n⏱️ **Draw Time:** 2 minutes\n💰 **Current Pot:** 0 ❄️\n\nUse \`!buyticket <amount>\` to participate!`)
                    .setTimestamp();
                
                await message.reply({ embeds: [embed] });
                
                setTimeout(async () => {
                    if (!gameData.activeLottery) return;
                    
                    const allTickets = [];
                    for (const [userId, ticketCount] of Object.entries(gameData.activeLottery.tickets)) {
                        for (let i = 0; i < ticketCount; i++) {
                            allTickets.push(userId);
                        }
                    }
                    
                    if (allTickets.length === 0) {
                        const embed = new EmbedBuilder()
                            .setColor('#808080')
                            .setTitle('🎟️ Lottery Cancelled')
                            .setDescription('No one bought tickets. Better luck next time!')
                            .setTimestamp();
                        
                        const channel = await client.channels.fetch(TREE_NOTIFICATION_CHANNEL).catch(() => null);
                        if (channel) await channel.send({ embeds: [embed] });
                    } else {
                        const winnerId = allTickets[Math.floor(Math.random() * allTickets.length)];
                        const winner = getUser(winnerId);
                        winner.snowflakes += gameData.activeLottery.pot;
                        await saveData();
                        
                        const embed = new EmbedBuilder()
                            .setColor('#FFD700')
                            .setTitle('🎊 LOTTERY WINNER!')
                            .setDescription(`**Winner:** <@${winnerId}>\n💰 **Prize:** ${gameData.activeLottery.pot} ❄️\n🎫 **Total Tickets:** ${allTickets.length}`)
                            .setTimestamp();
                        
                        const channel = await client.channels.fetch(TREE_NOTIFICATION_CHANNEL).catch(() => null);
                        if (channel) await channel.send({ embeds: [embed] });
                    }
                    
                    gameData.activeLottery = null;
                    await saveData();
                }, 120000);
            } else {
                const timeLeft = Math.floor((gameData.activeLottery.drawTime - Date.now()) / 1000);
                await message.reply(`🎟️ A lottery is already active! ${timeLeft}s remaining. Pot: ${gameData.activeLottery.pot} ❄️`);
            }
        }
        
        else if (command === 'buyticket') {
            if (!gameData.activeLottery || !gameData.activeLottery.active) {
                return message.reply('❌ No active lottery! Use `!lottery` to start one.');
            }
            
            const ticketAmount = parseInt(args[0]) || 1;
            if (ticketAmount < 1 || ticketAmount > 20) {
                return message.reply('❌ You can buy 1-20 tickets at a time!');
            }
            
            const cost = ticketAmount * 50;
            if (user.snowflakes < cost) {
                return message.reply(`❌ You need ${cost} ❄️ to buy ${ticketAmount} ticket(s)!`);
            }
            
            user.snowflakes -= cost;
            gameData.activeLottery.pot += cost;
            gameData.activeLottery.tickets[message.author.id] = (gameData.activeLottery.tickets[message.author.id] || 0) + ticketAmount;
            await saveData();
            
            await message.reply(`🎫 You bought ${ticketAmount} ticket(s)! Total pot: ${gameData.activeLottery.pot} ❄️`);
        }
        
        else if (command === 'prestige') {
            if (!user.prestige) user.prestige = 0;
            
            const prestigeCost = 50000 + (user.prestige * 25000);
            
            if (args[0] === 'info') {
                const embed = new EmbedBuilder()
                    .setColor('#FFD700')
                    .setTitle('⭐ Prestige System')
                    .setDescription('Reset your progress for permanent bonuses!')
                    .addFields(
                        { name: 'Current Prestige', value: `${user.prestige}⭐`, inline: true },
                        { name: 'Next Prestige Cost', value: `${prestigeCost} ❄️`, inline: true },
                        { name: 'Bonuses Per Prestige', value: '+10% all rewards\n+5% gamble odds\n+100 daily bonus\nPrestige Badge', inline: false }
                    )
                    .setFooter({ text: 'Use !prestige confirm to prestige!' });
                
                return message.reply({ embeds: [embed] });
            }
            
            if (args[0] !== 'confirm') {
                return message.reply('❌ Use `!prestige info` to learn more or `!prestige confirm` to prestige!');
            }
            
            if (user.snowflakes < prestigeCost) {
                return message.reply(`❌ You need ${prestigeCost} ❄️ to prestige! You have ${user.snowflakes} ❄️`);
            }
            
            user.prestige = (user.prestige || 0) + 1;
            user.snowflakes = 1000;
            user.cookies = 500;
            user.upgrades = [];
            user.decorations = [];
            await saveData();
            
            const embed = new EmbedBuilder()
                .setColor('#FFD700')
                .setTitle('⭐ PRESTIGE ACHIEVED!')
                .setDescription(`You are now ${user.prestige}⭐ Prestige!\n\nYour progress has been reset, but you now have permanent bonuses!`)
                .setTimestamp();
            
            await message.reply({ embeds: [embed] });
        }
        
        else if (command === 'blackjack') {
            const bet = parseInt(args[0]);
            
            if (isNaN(bet) || bet <= 0) {
                return message.reply('❌ Please specify a bet amount! Usage: `!blackjack <amount>`');
            }
            
            if (bet < 25) {
                return message.reply('❌ Minimum bet is 25 ❄️!');
            }
            
            if (user.snowflakes < bet) {
                return message.reply(`❌ You don't have enough snowflakes! You have ${user.snowflakes} ❄️`);
            }
            
            const drawCard = () => Math.floor(Math.random() * 13) + 1;
            const getCardValue = (card) => card > 10 ? 10 : card;
            const getHandValue = (hand) => {
                let value = hand.reduce((sum, card) => sum + getCardValue(card), 0);
                let aces = hand.filter(c => c === 1).length;
                while (value <= 11 && aces > 0) {
                    value += 10;
                    aces--;
                }
                return value;
            };
            
            const playerHand = [drawCard(), drawCard()];
            const dealerHand = [drawCard(), drawCard()];
            
            let playerValue = getHandValue(playerHand);
            let dealerValue = getHandValue(dealerHand);
            
            if (playerValue === 21) {
                user.snowflakes += Math.floor(bet * 1.5);
                await saveData();
                return message.reply(`🃏 **BLACKJACK!** You won ${Math.floor(bet * 1.5)} ❄️!\nYour hand: ${playerValue} | Dealer: ${dealerValue}`);
            }
            
            while (dealerValue < 17) {
                dealerHand.push(drawCard());
                dealerValue = getHandValue(dealerHand);
            }
            
            let result = '';
            if (playerValue > 21) {
                user.snowflakes -= bet;
                result = `💸 **BUST!** You lost ${bet} ❄️!`;
            } else if (dealerValue > 21 || playerValue > dealerValue) {
                user.snowflakes += bet;
                result = `🎉 **YOU WIN!** You won ${bet} ❄️!`;
            } else if (playerValue < dealerValue) {
                user.snowflakes -= bet;
                result = `😢 **YOU LOSE!** You lost ${bet} ❄️!`;
            } else {
                result = `🤝 **PUSH!** It's a tie!`;
            }
            
            await saveData();
            
            const embed = new EmbedBuilder()
                .setColor('#2ECC71')
                .setTitle('🃏 Blackjack!')
                .setDescription(result)
                .addFields(
                    { name: 'Your Hand', value: `${playerValue}`, inline: true },
                    { name: 'Dealer Hand', value: `${dealerValue}`, inline: true },
                    { name: 'Balance', value: `${user.snowflakes} ❄️`, inline: true }
                )
                .setTimestamp();
            
            await message.reply({ embeds: [embed] });
        }
        
        else if (command === 'roulette') {
            const bet = parseInt(args[0]);
            const choice = args[1]?.toLowerCase();
            
            if (isNaN(bet) || bet <= 0) {
                return message.reply('❌ Usage: `!roulette <bet> <red/black/green>`');
            }
            
            if (!['red', 'black', 'green'].includes(choice)) {
                return message.reply('❌ Choose red, black, or green!');
            }
            
            if (user.snowflakes < bet) {
                return message.reply(`❌ You don't have enough snowflakes! You have ${user.snowflakes} ❄️`);
            }
            
            const spin = Math.random() * 100;
            let result = '';
            let winnings = 0;
            
            if (spin < 2.7 && choice === 'green') {
                winnings = bet * 14;
                result = `🟢 **GREEN!** Incredible! You won ${winnings} ❄️!`;
            } else if (spin < 48.6 && choice === 'red') {
                winnings = bet * 2;
                result = `🔴 **RED!** You won ${winnings} ❄️!`;
            } else if (spin >= 48.6 && choice === 'black') {
                winnings = bet * 2;
                result = `⚫ **BLACK!** You won ${winnings} ❄️!`;
            } else {
                user.snowflakes -= bet;
                result = `💸 You lost ${bet} ❄️! Better luck next time.`;
            }
            
            if (winnings > 0) {
                user.snowflakes += winnings;
            }
            
            await saveData();
            
            const embed = new EmbedBuilder()
                .setColor(winnings > 0 ? '#00FF00' : '#FF0000')
                .setTitle('🎰 Roulette!')
                .setDescription(result)
                .addFields({ name: 'Balance', value: `${user.snowflakes} ❄️` })
                .setTimestamp();
            
            await message.reply({ embeds: [embed] });
        }
        
        else if (command === 'nuke') {
            if (!message.member.permissions.has('Administrator')) {
                return message.reply('❌ You need administrator permissions to use this command!');
            }
            
            const amount = parseInt(args[0]) || 10;
            if (amount < 1 || amount > 100) {
                return message.reply('❌ You can nuke 1-100 messages at a time!');
            }
            
            try {
                const messages = await message.channel.messages.fetch({ limit: amount + 1 });
                await message.channel.bulkDelete(messages);
                const nukeMsg = await message.channel.send(`💣 **NUKED ${amount} messages!** 💥`);
                setTimeout(() => nukeMsg.delete().catch(() => {}), 3000);
            } catch (error) {
                console.error('Error nuking messages:', error);
                await message.reply('❌ Failed to nuke messages! They might be too old (>14 days).');
            }
        }
        
        else if (command === 'rain') {
            if (!message.member.permissions.has('Administrator')) {
                return message.reply('❌ You need administrator permissions to use this command!');
            }
            
            const type = args[0]?.toLowerCase();
            const amount = parseInt(args[1]) || 100;
            
            if (!type || !['snowflakes', 'cookies', 'both'].includes(type)) {
                return message.reply('❌ Usage: `!rain <snowflakes/cookies/both> [amount]`');
            }
            
            for (const userId in gameData.users) {
                const u = gameData.users[userId];
                if (type === 'snowflakes' || type === 'both') {
                    u.snowflakes += amount;
                }
                if (type === 'cookies' || type === 'both') {
                    u.cookies += amount;
                }
            }
            await saveData();
            
            const embed = new EmbedBuilder()
                .setColor('#00BFFF')
                .setTitle('🌧️ IT\'S RAINING REWARDS!')
                .setDescription(`An admin made it rain ${amount} ${type === 'snowflakes' ? '❄️' : type === 'cookies' ? '🍪' : '❄️ and 🍪'} for EVERYONE!`)
                .setTimestamp();
            
            await message.reply({ embeds: [embed] });
        }
        
        else if (command === 'steal') {
            if (!message.member.permissions.has('Administrator')) {
                return message.reply('❌ You need administrator permissions to use this command!');
            }
            
            const target = message.mentions.users.first();
            const amount = parseInt(args[1]) || 100;
            
            if (!target) {
                return message.reply('❌ Usage: `!steal @user [amount]`');
            }
            
            const targetUser = getUser(target.id);
            const stolenAmount = Math.min(amount, targetUser.snowflakes);
            
            targetUser.snowflakes -= stolenAmount;
            user.snowflakes += stolenAmount;
            await saveData();
            
            await message.reply(`😈 You stole ${stolenAmount} ❄️ from ${target.username}! (Admin abuse activated)`);
        }
        
        else if (command === 'freeze') {
            if (!message.member.permissions.has('Administrator')) {
                return message.reply('❌ You need administrator permissions to use this command!');
            }
            
            const target = message.mentions.users.first();
            if (!target) {
                return message.reply('❌ Usage: `!freeze @user`');
            }
            
            if (!gameData.frozenUsers) gameData.frozenUsers = [];
            
            if (gameData.frozenUsers.includes(target.id)) {
                gameData.frozenUsers = gameData.frozenUsers.filter(id => id !== target.id);
                await saveData();
                await message.reply(`❄️ ${target.username} has been unfrozen!`);
            } else {
                gameData.frozenUsers.push(target.id);
                await saveData();
                await message.reply(`🧊 ${target.username} has been frozen! They can't earn rewards until unfrozen!`);
            }
        }
        
        else if (command === 'godmode') {
            if (!message.member.permissions.has('Administrator')) {
                return message.reply('❌ You need administrator permissions to use this command!');
            }
            
            if (!gameData.godModeUsers) gameData.godModeUsers = [];
            
            if (gameData.godModeUsers.includes(message.author.id)) {
                gameData.godModeUsers = gameData.godModeUsers.filter(id => id !== message.author.id);
                await saveData();
                await message.reply('⚡ God Mode deactivated!');
            } else {
                gameData.godModeUsers.push(message.author.id);
                await saveData();
                await message.reply('🌟 **GOD MODE ACTIVATED!** You now have:\n• Unlimited snowflakes\n• 100% accuracy\n• Auto-win everything\n• Maximum rewards');
            }
        }
        
        else if (command === 'timewarp') {
            if (!message.member.permissions.has('Administrator')) {
                return message.reply('❌ You need administrator permissions to use this command!');
            }
            
            const target = message.mentions.users.first();
            if (!target) {
                return message.reply('❌ Usage: `!timewarp @user` - Resets all their cooldowns!');
            }
            
            const targetUser = getUser(target.id);
            targetUser.cooldowns = {};
            targetUser.lastDaily = 0;
            await saveData();
            
            await message.reply(`⏰ Time warped ${target.username}! All cooldowns reset!`);
        }
        
        else if (command === 'massreward') {
            if (!message.member.permissions.has('Administrator')) {
                return message.reply('❌ You need administrator permissions to use this command!');
            }
            
            const snowflakes = parseInt(args[0]) || 1000;
            const cookies = parseInt(args[1]) || 500;
            
            for (const userId in gameData.users) {
                gameData.users[userId].snowflakes += snowflakes;
                gameData.users[userId].cookies += cookies;
            }
            await saveData();
            
            const embed = new EmbedBuilder()
                .setColor('#FFD700')
                .setTitle('🎁 MASS REWARD!')
                .setDescription(`**EVERYONE** received:\n${snowflakes} ❄️\n${cookies} 🍪\n\nCourtesy of ${message.author.username}!`)
                .setTimestamp();
            
            await message.reply({ embeds: [embed] });
        }
        
        else if (command === 'setbalance') {
            if (!message.member.permissions.has('Administrator')) {
                return message.reply('❌ You need administrator permissions to use this command!');
            }
            
            const target = message.mentions.users.first();
            const snowflakes = parseInt(args[1]);
            const cookies = parseInt(args[2]);
            
            if (!target) {
                return message.reply('❌ Usage: `!setbalance @user <snowflakes> <cookies>`');
            }
            
            if (isNaN(snowflakes) || isNaN(cookies)) {
                return message.reply('❌ Please provide valid numbers for snowflakes and cookies!');
            }
            
            const targetUser = getUser(target.id);
            targetUser.snowflakes = snowflakes;
            targetUser.cookies = cookies;
            await saveData();
            
            await message.reply(`✅ Set ${target.username}'s balance to ${snowflakes} ❄️ and ${cookies} 🍪!`);
        }
        
        else if (command === 'banish') {
            if (!message.member.permissions.has('Administrator')) {
                return message.reply('❌ You need administrator permissions to use this command!');
            }
            
            const target = message.mentions.users.first();
            if (!target) {
                return message.reply('❌ Usage: `!banish @user`');
            }
            
            const targetUser = getUser(target.id);
            targetUser.snowflakes = 0;
            targetUser.cookies = 0;
            targetUser.upgrades = [];
            targetUser.decorations = [];
            await saveData();
            
            const embed = new EmbedBuilder()
                .setColor('#FF0000')
                .setTitle('⚡ BANISHED TO THE SHADOW REALM!')
                .setDescription(`${target.username} has been banished! All their progress was reset!`)
                .setTimestamp();
            
            await message.reply({ embeds: [embed] });
        }
        
    } catch (error) {
        console.error('Error handling command:', error);
        await message.reply('❌ An error occurred while processing your command.').catch(() => {});
    }
});

client.on('interactionCreate', async (interaction) => {
    if (!interaction.isButton()) return;
    
    try {
        const user = getUser(interaction.user.id);
        
        if (interaction.customId === 'cmds_page_2') {
            const embed2 = new EmbedBuilder()
                .setColor('#e74c3c')
                .setTitle('🎄 Christmas Bot Commands - Page 2/2')
                .setDescription('Advanced Features & Admin Commands!')
                .addFields(
                    { name: '🎰 Super Advanced Games', value: '`!gamble <amount>` - Gamble snowflakes (10x jackpot!)\n`!blackjack <bet>` - Play blackjack\n`!roulette <bet> <red/black/green>` - Spin the roulette\n`!heist` - Start a bank heist\n`!joinheist` - Join an active heist\n`!lottery` - Start a lottery\n`!buyticket <amount>` - Buy lottery tickets', inline: false },
                    { name: '⭐ Prestige System', value: '`!prestige info` - View prestige info\n`!prestige confirm` - Reset for permanent bonuses', inline: false },
                    { name: '📊 Stats & More', value: '`!leaderboard [category]` - View top users\n`!stats [@user]` - View detailed stats\n`!achievements` - View achievements\n`!secretgifter @user` - Set secret gifter (admin)\n`!sendgift @user <msg>` - Send secret gift', inline: false },
                    { name: '🎮 Events & Activities', value: '`!catch` - Catch avalanche snowflakes\n💬 Chat to earn snowflakes (1 min cooldown)\nAutomatic: Weather Alerts, Elf Storms, Polls', inline: false },
                    { name: '⚙️ Admin Commands', value: '`!givesnowflakes @user <amt>` - Give snowflakes\n`!givecookies @user <amt>` - Give cookies\n`!spawnevent <type>` - Spawn event\n`!setbalance @user <sf> <ck>` - Set balance', inline: false },
                    { name: '😈 ADMIN ABUSE ZONE', value: '`!nuke [amount]` - Delete messages\n`!rain <type> [amt]` - Rain rewards on everyone\n`!steal @user [amt]` - Steal from users\n`!freeze @user` - Freeze/unfreeze earning\n`!godmode` - Toggle invincibility\n`!timewarp @user` - Reset cooldowns\n`!massreward [sf] [ck]` - Reward everyone\n`!banish @user` - Reset user progress', inline: false }
                )
                .setFooter({ text: 'Use these commands responsibly! 🎅' });
            
            const row = new ActionRowBuilder()
                .addComponents(
                    new ButtonBuilder()
                        .setCustomId('cmds_page_1')
                        .setLabel('◀ Previous Page')
                        .setStyle(ButtonStyle.Primary)
                );
            
            await interaction.update({ embeds: [embed2], components: [row] });
            return;
        }
        
        if (interaction.customId === 'cmds_page_1') {
            const embed1 = new EmbedBuilder()
                .setColor('#3498db')
                .setTitle('🎄 Christmas Bot Commands - Page 1/2')
                .setDescription('Here are all available commands!')
                .addFields(
                    { name: '🎄 Tree Commands', value: '`!tree` - View the community tree\n`!treemodifier <number>` - Set XP multiplier (admin)', inline: false },
                    { name: '❄️ Economy', value: '`!snowflakes [@user]` - Check snowflakes & cookies\n`!daily` - Claim daily reward\n`!gift @user <amount>` - Gift snowflakes\n`!mine` - Mine for snowflakes\n`!inventory` - View your full inventory\n`!exchange <cookies>` - Exchange 50 ❄️ for 1 🍪', inline: false },
                    { name: '🛒 Shop', value: '`!shop` - Interactive shop with buttons\n`!buy <item_id>` - Purchase an item', inline: false },
                    { name: '🎭 Accessories', value: '`!equip [role_id]` - Equip a purchased role\n`!unequip` - Remove equipped accessory', inline: false },
                    { name: '🎁 Christmas Features', value: '`!gamblegift` - Gamble for mystery gifts\n`!gifts` - View your gifts\n`!opengift <number>` - Open a gift\n`!setgiftprefix <text>` - Set nickname prefix\n`!wrapgift @user` - Wrap a gift for someone', inline: false },
                    { name: '🎄 Advent & More', value: '`!advent` - Open today\'s advent door\n`!hotchocolate` - View recipes\n`!getingredients` - Gather ingredients\n`!brewrecipe <id>` - Brew hot chocolate', inline: false },
                    { name: '🎅 Workshop & Building', value: '`!workshop` - View daily quests\n`!claimquest <id>` - Claim completed quest\n`!gingerbread` - Start competition\n`!buildpart <part>` - Add a part to your house', inline: false },
                    { name: '🔨 Crafting', value: '`!craft [recipe_id]` - View recipes or craft\n`!materials` - View crafting materials', inline: false },
                    { name: '⛄ Classic Games', value: '`!snowball @user` - Start snowball fight\n`!duel @user <bet>` - 1v1 duel\n`!buildsnowman` - Community snowman\n`!reindeer` - Start reindeer race\n`!trivia` - Answer trivia', inline: false }
                )
                .setFooter({ text: 'Click Next to see Advanced Features & Admin Commands!' });
            
            const row = new ActionRowBuilder()
                .addComponents(
                    new ButtonBuilder()
                        .setCustomId('cmds_page_2')
                        .setLabel('Next Page ▶')
                        .setStyle(ButtonStyle.Primary)
                );
            
            await interaction.update({ embeds: [embed1], components: [row] });
            return;
        }
        
        if (interaction.customId === 'tutorial_start') {
            const embed = new EmbedBuilder()
                .setColor('#00FF7F')
                .setTitle('📚 Getting Started with Christmas Bot')
                .setDescription('Welcome! Here\'s everything you need to know to get started:')
                .addFields(
                    { name: '🎯 Your First Steps', value: '1. Type `!daily` to claim your first 50+ ❄️ snowflakes!\n2. Chat in the server to earn rewards (1 min cooldown)\n3. Type `!mine` to gather snowflakes and materials\n4. Check your balance with `!snowflakes`', inline: false },
                    { name: '💬 Earning by Chatting', value: 'Simply chat normally! Every message earns you:\n• 3-7 ❄️ snowflakes\n• 1-2 🍪 cookies\n• Contribution to the community tree', inline: false },
                    { name: '🎄 Community Tree', value: 'Everyone contributes to a shared Christmas tree!\n• Use `!tree` to view progress\n• Tree levels up and rewards EVERYONE\n• Your contributions are tracked', inline: false },
                    { name: '📝 Next Steps', value: 'Use `!tutorial` and click **💰 Economy** to learn about currencies!\nOr type `!cmds` to see all commands.', inline: false }
                )
                .setFooter({ text: 'Click Back to return to tutorial menu' })
                .setTimestamp();
            
            const row = new ActionRowBuilder()
                .addComponents(
                    new ButtonBuilder()
                        .setCustomId('tutorial_menu')
                        .setLabel('⬅️ Back to Menu')
                        .setStyle(ButtonStyle.Secondary)
                );
            
            await interaction.update({ embeds: [embed], components: [row] });
            return;
        }
        
        if (interaction.customId === 'tutorial_economy') {
            const embed = new EmbedBuilder()
                .setColor('#FFD700')
                .setTitle('💰 Economy & Currency System')
                .setDescription('The bot uses a dual-currency system!')
                .addFields(
                    { name: '❄️ Snowflakes', value: '**Primary Currency**\n• Earned by chatting, mining, dailies\n• Used for: Roles, upgrades, decorations\n• Trade rate: 50 ❄️ = 1 🍪\n• Commands: `!daily`, `!mine`, `!gift @user <amt>`', inline: false },
                    { name: '🍪 Cookies', value: '**Premium Currency**\n• Harder to earn, more valuable\n• Earned by: Chatting, special events, exchanges\n• Used for: Exclusive roles, special upgrades\n• Command: `!exchange <cookies>` to convert snowflakes', inline: false },
                    { name: '💸 Earning Methods', value: '• `!daily` - 50-250 ❄️ (streak bonus!)\n• `!mine` - 25-75 ❄️ + materials (1hr cooldown)\n• Chatting - Earn both currencies\n• Games - Win big rewards!\n• Events - Weather boosts, elf storms', inline: false },
                    { name: '🎁 Spending Wisely', value: 'Save for roles or gamble for big wins!\n• Shop: `!shop`\n• Gamble: `!gamble <amount>`\n• Check balance: `!snowflakes`', inline: false }
                )
                .setFooter({ text: 'Smart saving = Success!' })
                .setTimestamp();
            
            const row = new ActionRowBuilder()
                .addComponents(
                    new ButtonBuilder()
                        .setCustomId('tutorial_menu')
                        .setLabel('⬅️ Back to Menu')
                        .setStyle(ButtonStyle.Secondary)
                );
            
            await interaction.update({ embeds: [embed], components: [row] });
            return;
        }
        
        if (interaction.customId === 'tutorial_games') {
            const embed = new EmbedBuilder()
                .setColor('#3498db')
                .setTitle('🎮 Games & Activities')
                .setDescription('So many ways to have fun and earn rewards!')
                .addFields(
                    { name: '❄️ Combat Games', value: '• `!snowball @user` - Throw snowballs (10s cooldown)\n• `!duel @user <bet>` - 1v1 best-of-3 battle\n• Win rewards, track your stats!', inline: false },
                    { name: '🎲 Gambling & Luck', value: '• `!gamble <amount>` - Up to 10x jackpot!\n• `!blackjack <bet>` - Classic card game\n• `!roulette <bet> <color>` - Spin to win\n• `!gamblegift` - Mystery gift gambling', inline: false },
                    { name: '🏦 Team Events', value: '• `!heist` - Start a bank heist (30s to join)\n• `!lottery` - Winner takes all!\n• `!buildsnowman` - Collaborative building\n• `!reindeer` - Racing competition', inline: false },
                    { name: '🧠 Knowledge & Skill', value: '• `!trivia` - Answer winter questions\n• `!catch` - Catch avalanche snowflakes\n• Automatic events spawn randomly!', inline: false },
                    { name: '🎄 Seasonal Activities', value: '• `!advent` - Daily December rewards\n• `!hotchocolate` - Brew drinks\n• `!gingerbread` - Build & compete\n• `!workshop` - Complete quests', inline: false }
                )
                .setFooter({ text: 'Try them all and find your favorite!' })
                .setTimestamp();
            
            const row = new ActionRowBuilder()
                .addComponents(
                    new ButtonBuilder()
                        .setCustomId('tutorial_menu')
                        .setLabel('⬅️ Back to Menu')
                        .setStyle(ButtonStyle.Secondary)
                );
            
            await interaction.update({ embeds: [embed], components: [row] });
            return;
        }
        
        if (interaction.customId === 'tutorial_shop') {
            const embed = new EmbedBuilder()
                .setColor('#f39c12')
                .setTitle('🛒 Shopping & Upgrades Guide')
                .setDescription('Spend your currency wisely!')
                .addFields(
                    { name: '🎭 Roles (8 Snowflake + 10 Cookie Roles)', value: '**Snowflake Roles:** 1,500 - 12,000 ❄️\n• Winter Warrior, Tree Guardian, Snowman Expert\n• Cookie Crusher, Raindeers, and more!\n\n**Cookie Roles:** 600 - 5,000 🍪\n• Gingerbread Baker, Elf Artisan\n• Christmas Champion, Blizzard Legend\n\nUse `!equip <role_id>` to show off!', inline: false },
                    { name: '⚡ Upgrades', value: '**Combat Upgrades:**\n• Speed Snowball - +10% accuracy (300 ❄️)\n• Heavy Snowball - +20% damage (400 ❄️)\n\n**Economy Upgrades:**\n• Lucky Charm - +15% rewards (250 🍪)\n• Cookie Magnet - +2 🍪 per activity (350 🍪)', inline: false },
                    { name: '🎨 Decorations', value: 'Customize the community tree!\n• Tree Star, Ornaments, Lights\n• Candy Canes, Bells, Angels\n• 100-600 ❄️ or 🍪', inline: false },
                    { name: '🛍️ How to Shop', value: '1. Type `!shop` to browse\n2. Click category buttons\n3. Buy with buttons or `!buy <item_id>`\n4. Check purchases: `!inventory`', inline: false }
                )
                .setFooter({ text: 'Save up for the roles you want!' })
                .setTimestamp();
            
            const row = new ActionRowBuilder()
                .addComponents(
                    new ButtonBuilder()
                        .setCustomId('tutorial_menu')
                        .setLabel('⬅️ Back to Menu')
                        .setStyle(ButtonStyle.Secondary)
                );
            
            await interaction.update({ embeds: [embed], components: [row] });
            return;
        }
        
        if (interaction.customId === 'tutorial_advanced') {
            const embed = new EmbedBuilder()
                .setColor('#e74c3c')
                .setTitle('🎁 Advanced Features & Pro Tips')
                .setDescription('Master these features to become a Christmas legend!')
                .addFields(
                    { name: '⭐ Prestige System', value: 'Reset your progress for permanent bonuses!\n• Cost: 50,000+ ❄️ (increases each prestige)\n• Bonuses: +10% rewards, +5% gamble odds, +100 daily\n• Command: `!prestige info` then `!prestige confirm`\n• Each prestige = ⭐ badge!', inline: false },
                    { name: '🏦 Bank Heists', value: 'Team up to rob Santa\'s vault!\n1. Someone types `!heist` (entry: 100 ❄️)\n2. Others `!joinheist` within 30 seconds\n3. Success chance increases with participants\n4. Win: Share 500 ❄️ per person!\n5. Fail: Lose entry fee!', inline: false },
                    { name: '🎟️ Lottery System', value: '1. Start with `!lottery`\n2. Buy tickets: `!buyticket <1-20>`\n3. 50 ❄️ per ticket\n4. Winner drawn after 2 minutes\n5. More tickets = better odds!', inline: false },
                    { name: '🔨 Crafting System', value: '• Mine materials with `!mine`\n• View recipes: `!craft`\n• Craft gifts with materials\n• 4 rarities: Common → Legendary\n• Check materials: `!materials`', inline: false },
                    { name: '💡 Pro Tips', value: '• Login daily for streak bonuses!\n• Join events when announced\n• Save cookies for exclusive roles\n• Chat often during weather events\n• Team up for heists and snowman building', inline: false }
                )
                .setFooter({ text: 'Master the game and dominate the leaderboard!' })
                .setTimestamp();
            
            const row = new ActionRowBuilder()
                .addComponents(
                    new ButtonBuilder()
                        .setCustomId('tutorial_menu')
                        .setLabel('⬅️ Back to Menu')
                        .setStyle(ButtonStyle.Secondary)
                );
            
            await interaction.update({ embeds: [embed], components: [row] });
            return;
        }
        
        if (interaction.customId === 'tutorial_menu') {
            const embed = new EmbedBuilder()
                .setColor('#00FF7F')
                .setTitle('🎅 Welcome to the Christmas Bot Tutorial!')
                .setDescription('Learn how to use the bot and start your festive journey!\n\n**Choose a topic below to learn more:**')
                .addFields(
                    { name: '📚 Getting Started', value: 'Learn the basics and how to earn your first rewards!', inline: false },
                    { name: '💰 Economy & Currency', value: 'Understand snowflakes ❄️ and cookies 🍪', inline: false },
                    { name: '🎮 Games & Activities', value: 'Discover all the fun games you can play!', inline: false },
                    { name: '🛒 Shopping & Upgrades', value: 'Learn how to spend your currency wisely!', inline: false },
                    { name: '🎁 Advanced Features', value: 'Explore heists, lotteries, prestige, and more!', inline: false }
                )
                .setFooter({ text: 'Click a button below to explore!' })
                .setTimestamp();
            
            const row1 = new ActionRowBuilder()
                .addComponents(
                    new ButtonBuilder()
                        .setCustomId('tutorial_start')
                        .setLabel('📚 Getting Started')
                        .setStyle(ButtonStyle.Success),
                    new ButtonBuilder()
                        .setCustomId('tutorial_economy')
                        .setLabel('💰 Economy')
                        .setStyle(ButtonStyle.Primary),
                    new ButtonBuilder()
                        .setCustomId('tutorial_games')
                        .setLabel('🎮 Games')
                        .setStyle(ButtonStyle.Primary)
                );
            
            const row2 = new ActionRowBuilder()
                .addComponents(
                    new ButtonBuilder()
                        .setCustomId('tutorial_shop')
                        .setLabel('🛒 Shopping')
                        .setStyle(ButtonStyle.Primary),
                    new ButtonBuilder()
                        .setCustomId('tutorial_advanced')
                        .setLabel('🎁 Advanced')
                        .setStyle(ButtonStyle.Danger)
                );
            
            await interaction.update({ embeds: [embed], components: [row1, row2] });
            return;
        }
        
        if (interaction.customId === 'shop_back') {
            const embed = new EmbedBuilder()
                .setColor('#f39c12')
                .setTitle('🛒 Christmas Shop')
                .setDescription(`Your Balance: ${user.snowflakes} ❄️ | ${user.cookies} 🍪\n\nClick buttons below to browse categories!`)
                .setTimestamp();
            
            const row = new ActionRowBuilder()
                .addComponents(
                    new ButtonBuilder()
                        .setCustomId('shop_roles')
                        .setLabel('🎭 Roles')
                        .setStyle(ButtonStyle.Primary),
                    new ButtonBuilder()
                        .setCustomId('shop_upgrades')
                        .setLabel('⚡ Upgrades')
                        .setStyle(ButtonStyle.Success),
                    new ButtonBuilder()
                        .setCustomId('shop_decorations')
                        .setLabel('🎨 Decorations')
                        .setStyle(ButtonStyle.Secondary)
                );
            
            await interaction.update({ embeds: [embed], components: [row] });
            return;
        }
        
        if (interaction.customId.startsWith('shop_') && interaction.customId !== 'shop_back') {
            const parts = interaction.customId.split('_');
            const category = parts[1];
            const page = parts[2] ? parseInt(parts[2]) : 0;
            
            const itemsPerPage = 6;
            const items = gameData.shopItems.filter(i => i.type === category.slice(0, -1));
            const totalPages = Math.max(1, Math.ceil(items.length / itemsPerPage));
            const currentPage = Math.max(0, Math.min(page, totalPages - 1));
            
            const startIdx = currentPage * itemsPerPage;
            const endIdx = startIdx + itemsPerPage;
            const pageItems = items.slice(startIdx, endIdx);
            
            const embed = new EmbedBuilder()
                .setColor('#f39c12')
                .setTitle(`🛒 ${category.charAt(0).toUpperCase() + category.slice(1)}`)
                .setDescription(`Your Balance: ${user.snowflakes} ❄️ | ${user.cookies} 🍪\n\nPage ${currentPage + 1}/${totalPages}\n\nClick buttons to purchase!`)
                .setTimestamp();
            
            if (pageItems.length === 0) {
                embed.addFields({ name: 'No items available', value: 'This category is currently empty!', inline: false });
            } else {
                pageItems.forEach(item => {
                    const currency = item.currency || 'snowflakes';
                    const currencyEmoji = currency === 'cookies' ? '🍪' : '❄️';
                    let desc = `💰 Price: ${item.price} ${currencyEmoji}`;
                    if (item.description) desc += `\n${item.description}`;
                    embed.addFields({ name: item.name, value: desc, inline: true });
                });
            }
            
            const rows = [];
            for (let i = 0; i < pageItems.length; i += 3) {
                const row = new ActionRowBuilder();
                pageItems.slice(i, i + 3).forEach(item => {
                    row.addComponents(
                        new ButtonBuilder()
                            .setCustomId(`buy_${item.id}`)
                            .setLabel(`Buy ${item.name.substring(0, 20)}`)
                            .setStyle(ButtonStyle.Success)
                    );
                });
                rows.push(row);
            }
            
            if (totalPages > 1) {
                const navRow = new ActionRowBuilder();
                navRow.addComponents(
                    new ButtonBuilder()
                        .setCustomId(`shop_${category}_${Math.max(0, currentPage - 1)}`)
                        .setLabel('◀ Previous')
                        .setStyle(ButtonStyle.Secondary)
                        .setDisabled(currentPage === 0),
                    new ButtonBuilder()
                        .setCustomId(`shop_${category}_${Math.min(totalPages - 1, currentPage + 1)}`)
                        .setLabel('Next ▶')
                        .setStyle(ButtonStyle.Secondary)
                        .setDisabled(currentPage === totalPages - 1),
                    new ButtonBuilder()
                        .setCustomId('shop_back')
                        .setLabel('🏠 Back to Categories')
                        .setStyle(ButtonStyle.Primary)
                );
                rows.push(navRow);
            } else {
                const backRow = new ActionRowBuilder()
                    .addComponents(
                        new ButtonBuilder()
                            .setCustomId('shop_back')
                            .setLabel('🏠 Back to Categories')
                            .setStyle(ButtonStyle.Primary)
                    );
                rows.push(backRow);
            }
            
            await interaction.update({ embeds: [embed], components: rows });
        }
        
        else if (interaction.customId.startsWith('buy_')) {
            const itemId = interaction.customId.replace('buy_', '');
            const item = gameData.shopItems.find(i => i.id === itemId);
            
            if (!item) {
                return await interaction.reply({ content: '❌ Item not found!', ephemeral: true });
            }
            
            const currency = item.currency || 'snowflakes';
            const currencyEmoji = currency === 'cookies' ? '🍪' : '❄️';
            const userBalance = currency === 'cookies' ? user.cookies : user.snowflakes;
            
            if (userBalance < item.price) {
                return await interaction.reply({ content: `❌ Not enough ${currency}! You need ${item.price} ${currencyEmoji}`, ephemeral: true });
            }
            
            if (currency === 'cookies') {
                user.cookies -= item.price;
            } else {
                user.snowflakes -= item.price;
            }
            
            if (item.type === 'upgrade') {
                if (user.upgrades.includes(item.id)) {
                    if (currency === 'cookies') {
                        user.cookies += item.price;
                    } else {
                        user.snowflakes += item.price;
                    }
                    return await interaction.reply({ content: '❌ You already own this upgrade!', ephemeral: true });
                }
                user.upgrades.push(item.id);
            } else if (item.type === 'decoration') {
                user.decorations.push(item.id);
                gameData.tree.decorations.push(item.id);
            } else if (item.type === 'role') {
                try {
                    const member = await interaction.guild.members.fetch(interaction.user.id);
                    const role = await interaction.guild.roles.fetch(item.roleId);
                    
                    if (!role) {
                        if (currency === 'cookies') {
                            user.cookies += item.price;
                        } else {
                            user.snowflakes += item.price;
                        }
                        await saveData();
                        return await interaction.reply({ content: '❌ Role not found in server!', ephemeral: true });
                    }
                    
                    if (member.roles.cache.has(item.roleId)) {
                        if (currency === 'cookies') {
                            user.cookies += item.price;
                        } else {
                            user.snowflakes += item.price;
                        }
                        await saveData();
                        return await interaction.reply({ content: '❌ You already have this role!', ephemeral: true });
                    }
                    
                    await member.roles.add(role);
                    if (!user.ownedRoles.includes(item.id)) {
                        user.ownedRoles.push(item.id);
                    }
                    await saveData();
                    return await interaction.reply({ content: `✅ Successfully purchased **${item.name}**! Role granted! Use \`!equip ${item.id}\` to show it off!`, ephemeral: true });
                } catch (error) {
                    if (currency === 'cookies') {
                        user.cookies += item.price;
                    } else {
                        user.snowflakes += item.price;
                    }
                    await saveData();
                    return await interaction.reply({ content: '❌ Failed to grant role!', ephemeral: true });
                }
            }
            
            await saveData();
            await interaction.reply({ content: `✅ Successfully purchased **${item.name}**!`, ephemeral: true });
        }
        
        else if (interaction.customId.startsWith('craft_')) {
            const recipeId = interaction.customId.replace('craft_', '');
            const recipe = gameData.craftingRecipes.find(r => r.id === recipeId);
            
            if (!recipe) {
                return await interaction.reply({ content: '❌ Recipe not found!', ephemeral: true });
            }
            
            for (const [material, amount] of Object.entries(recipe.materials)) {
                if (!user.materials[material] || user.materials[material] < amount) {
                    return await interaction.reply({ 
                        content: `❌ You don't have enough ${material}! You need ${amount} but have ${user.materials[material] || 0}.`, 
                        ephemeral: true 
                    });
                }
            }
            
            for (const [material, amount] of Object.entries(recipe.materials)) {
                user.materials[material] -= amount;
            }
            
            user.craftedGifts.push({ type: recipe.id, rarity: recipe.rarity, timestamp: Date.now() });
            user.gifts.push({ type: recipe.id, rarity: recipe.rarity, timestamp: Date.now() });
            
            await saveData();
            
            await interaction.reply({ content: `✅ Successfully crafted **${recipe.name}** (${recipe.rarity})!`, ephemeral: true });
        }
        
        else if (interaction.customId.startsWith('snowman_')) {
            if (!gameData.snowmanBuilder || !gameData.snowmanBuilder.active) {
                return await interaction.reply({ content: '❌ No snowman building session active!', ephemeral: true });
            }
            
            const part = interaction.customId.replace('snowman_', '');
            
            if (gameData.snowmanBuilder.parts[part]) {
                return await interaction.reply({ content: `❌ The ${part} has already been added by <@${gameData.snowmanBuilder.parts[part]}>!`, ephemeral: true });
            }
            
            gameData.snowmanBuilder.parts[part] = interaction.user.id;
            await saveData();
            
            const remaining = gameData.snowmanBuilder.needed.filter(p => !gameData.snowmanBuilder.parts[p]);
            
            if (remaining.length === 0) {
                const participants = new Set(Object.values(gameData.snowmanBuilder.parts));
                participants.forEach(userId => {
                    const u = getUser(userId);
                    u.snowflakes += 500;
                    u.cookies += 100;
                });
                
                gameData.snowmanBuilder.active = false;
                await saveData();
                
                const completionEmbed = new EmbedBuilder()
                    .setColor('#00FF00')
                    .setTitle('⛄ SNOWMAN COMPLETE!')
                    .setDescription(`Amazing teamwork! All participants earned 500 ❄️ and 100 🍪!\n\n**Participants:**\n${Array.from(participants).map(id => `<@${id}>`).join('\n')}`)
                    .setTimestamp();
                
                await interaction.update({ embeds: [completionEmbed], components: [] });
            } else {
                const embed = new EmbedBuilder()
                    .setColor('#FFFFFF')
                    .setTitle('⛄ Community Snowman Building!')
                    .setDescription(`**Parts Added:**\n${Object.entries(gameData.snowmanBuilder.parts).map(([p, u]) => `✅ ${p} - <@${u}>`).join('\n')}\n\n**Still Needed:**\n${remaining.map(p => `❌ ${p}`).join('\n')}`)
                    .setTimestamp();
                
                await interaction.update({ embeds: [embed] });
            }
        }
        
        else if (interaction.customId === 'reindeer_join') {
            if (!gameData.reindeerRace || !gameData.reindeerRace.active) {
                return await interaction.reply({ content: '❌ No reindeer race is active!', ephemeral: true });
            }
            
            if (gameData.reindeerRace.participants.includes(interaction.user.id)) {
                return await interaction.reply({ content: '❌ You already joined the race!', ephemeral: true });
            }
            
            gameData.reindeerRace.participants.push(interaction.user.id);
            gameData.reindeerRace.positions[interaction.user.id] = 0;
            await saveData();
            
            await interaction.reply({ content: `🦌 ${interaction.user.username} joined the race!`, ephemeral: false });
        }
        
        else if (interaction.customId === 'reindeer_move') {
            if (!gameData.reindeerRace || !gameData.reindeerRace.active) {
                return await interaction.reply({ content: '❌ No reindeer race is active!', ephemeral: true });
            }
            
            if (!gameData.reindeerRace.participants.includes(interaction.user.id)) {
                return await interaction.reply({ content: '❌ You are not in this race!', ephemeral: true });
            }
            
            const move = Math.floor(Math.random() * 15) + 5;
            gameData.reindeerRace.positions[interaction.user.id] += move;
            
            if (gameData.reindeerRace.positions[interaction.user.id] >= 100) {
                user.snowflakes += 1000;
                user.cookies += 500;
                user.reindeerWins++;
                
                const secondPlace = Object.entries(gameData.reindeerRace.positions)
                    .filter(([id, pos]) => id !== interaction.user.id)
                    .sort((a, b) => b[1] - a[1])[0];
                
                if (secondPlace) {
                    const secondUser = getUser(secondPlace[0]);
                    secondUser.snowflakes += 500;
                    secondUser.cookies += 250;
                }
                
                gameData.reindeerRace.active = false;
                await saveData();
                
                const winEmbed = new EmbedBuilder()
                    .setColor('#FFD700')
                    .setTitle('🏆 RACE WINNER!')
                    .setDescription(`🦌 ${interaction.user.username} won the Reindeer Race!\n\n**Rewards:**\n1st Place: 1000 ❄️ + 500 🍪${secondPlace ? `\n2nd Place: <@${secondPlace[0]}> - 500 ❄️ + 250 🍪` : ''}`)
                    .setTimestamp();
                
                await interaction.update({ embeds: [winEmbed], components: [] });
            } else {
                await interaction.reply({ content: `🦌 You moved ${move}m! Total: ${gameData.reindeerRace.positions[interaction.user.id]}m/100m`, ephemeral: true });
                await saveData();
            }
        }
        
        else if (interaction.customId.startsWith('duel_accept_') || interaction.customId.startsWith('duel_decline_')) {
            const action = interaction.customId.split('_')[1];
            const challengerId = interaction.customId.split('_')[2];
            
            if (!gameData.activeDuels || !gameData.activeDuels[challengerId]) {
                return await interaction.update({ content: '❌ This duel invitation has expired!', embeds: [], components: [] });
            }
            
            const duel = gameData.activeDuels[challengerId];
            
            if (interaction.user.id !== duel.opponent) {
                return await interaction.reply({ content: '❌ This duel challenge is not for you!', ephemeral: true });
            }
            
            if (action === 'decline') {
                delete gameData.activeDuels[duel.challenger];
                delete gameData.activeDuels[duel.opponent];
                await saveData();
                
                const embed = new EmbedBuilder()
                    .setColor('#808080')
                    .setTitle('⚔️ Duel Declined')
                    .setDescription(`${interaction.user.username} declined the duel challenge.`)
                    .setTimestamp();
                
                return await interaction.update({ embeds: [embed], components: [] });
            }
            
            duel.status = 'active';
            duel.rounds = [];
            duel.scores = { [duel.challenger]: 0, [duel.opponent]: 0 };
            duel.currentRound = 1;
            duel.moves = {};
            await saveData();
            
            const embed = new EmbedBuilder()
                .setColor('#FFD700')
                .setTitle('⚔️ DUEL BEGINS!')
                .setDescription(`**Round 1 of 3**\n\nBoth players, choose your move!\n\n⚔️ **Attack** - Beats Special, loses to Defend\n🛡️ **Defend** - Beats Attack, loses to Special\n✨ **Special** - Beats Defend, loses to Attack`)
                .setFooter({ text: 'Choose wisely! Best of 3 wins!' })
                .setTimestamp();
            
            const row = new ActionRowBuilder()
                .addComponents(
                    new ButtonBuilder()
                        .setCustomId(`duel_move_attack_${challengerId}`)
                        .setLabel('⚔️ Attack')
                        .setStyle(ButtonStyle.Danger),
                    new ButtonBuilder()
                        .setCustomId(`duel_move_defend_${challengerId}`)
                        .setLabel('🛡️ Defend')
                        .setStyle(ButtonStyle.Primary),
                    new ButtonBuilder()
                        .setCustomId(`duel_move_special_${challengerId}`)
                        .setLabel('✨ Special')
                        .setStyle(ButtonStyle.Success)
                );
            
            await interaction.update({ embeds: [embed], components: [row] });
        }
        
        else if (interaction.customId.startsWith('duel_move_')) {
            const parts = interaction.customId.split('_');
            const move = parts[2];
            const challengerId = parts[3];
            
            if (!gameData.activeDuels || !gameData.activeDuels[challengerId]) {
                return await interaction.reply({ content: '❌ This duel is no longer active!', ephemeral: true });
            }
            
            const duel = gameData.activeDuels[challengerId];
            
            if (interaction.user.id !== duel.challenger && interaction.user.id !== duel.opponent) {
                return await interaction.reply({ content: '❌ You are not part of this duel!', ephemeral: true });
            }
            
            if (duel.moves[interaction.user.id]) {
                return await interaction.reply({ content: '❌ You already chose your move this round!', ephemeral: true });
            }
            
            duel.moves[interaction.user.id] = move;
            await saveData();
            
            if (!duel.moves[duel.challenger] || !duel.moves[duel.opponent]) {
                return await interaction.reply({ content: `✅ You chose **${move}**! Waiting for opponent...`, ephemeral: true });
            }
            
            const challengerMove = duel.moves[duel.challenger];
            const opponentMove = duel.moves[duel.opponent];
            
            let roundWinner = null;
            if (challengerMove === opponentMove) {
                roundWinner = 'tie';
            } else if (
                (challengerMove === 'attack' && opponentMove === 'special') ||
                (challengerMove === 'defend' && opponentMove === 'attack') ||
                (challengerMove === 'special' && opponentMove === 'defend')
            ) {
                roundWinner = duel.challenger;
                duel.scores[duel.challenger]++;
            } else {
                roundWinner = duel.opponent;
                duel.scores[duel.opponent]++;
            }
            
            duel.rounds.push({
                round: duel.currentRound,
                moves: { [duel.challenger]: challengerMove, [duel.opponent]: opponentMove },
                winner: roundWinner
            });
            
            const challengerScore = duel.scores[duel.challenger];
            const opponentScore = duel.scores[duel.opponent];
            
            let resultText = '';
            if (roundWinner === 'tie') {
                resultText = `**Round ${duel.currentRound}: TIE!**\nBoth chose ${challengerMove}!`;
            } else {
                const winnerUser = await client.users.fetch(roundWinner);
                resultText = `**Round ${duel.currentRound}: ${winnerUser.username} wins!**\n<@${duel.challenger}>: ${challengerMove} vs <@${duel.opponent}>: ${opponentMove}`;
            }
            
            if (challengerScore >= 2 || opponentScore >= 2 || duel.currentRound >= 3) {
                if (challengerScore === opponentScore) {
                    const challenger = getUser(duel.challenger);
                    const opponent = getUser(duel.opponent);
                    challenger.snowflakes += duel.bet;
                    opponent.snowflakes += duel.bet;
                    
                    delete gameData.activeDuels[duel.challenger];
                    delete gameData.activeDuels[duel.opponent];
                    await saveData();
                    
                    const embed = new EmbedBuilder()
                        .setColor('#FFAA00')
                        .setTitle('🤝 DUEL TIED!')
                        .setDescription(`${resultText}\n\n**IT'S A DRAW!**\n\n📊 **Final Score:** ${challengerScore} - ${opponentScore}\n💰 **Bets Returned:** ${duel.bet} ❄️ each`)
                        .setFooter({ text: 'Both warriors fought with honor!' })
                        .setTimestamp();
                    
                    await interaction.update({ embeds: [embed], components: [] });
                } else {
                    const finalWinnerId = challengerScore >= 2 ? duel.challenger : duel.opponent;
                    const finalLoserId = challengerScore >= 2 ? duel.opponent : duel.challenger;
                    
                    const winner = getUser(finalWinnerId);
                    const loser = getUser(finalLoserId);
                    
                    winner.snowflakes += duel.bet * 2;
                    loser.snowflakes = Math.max(0, loser.snowflakes);
                    winner.snowballStats.wins++;
                    loser.snowballStats.losses++;
                    
                    delete gameData.activeDuels[duel.challenger];
                    delete gameData.activeDuels[duel.opponent];
                    await saveData();
                    
                    const finalWinnerUser = await client.users.fetch(finalWinnerId);
                    const embed = new EmbedBuilder()
                        .setColor('#FFD700')
                        .setTitle('🏆 DUEL COMPLETE!')
                        .setDescription(`${resultText}\n\n**WINNER: ${finalWinnerUser.username}!**\n\n📊 **Final Score:** ${challengerScore} - ${opponentScore}\n💰 **Prize:** ${duel.bet * 2} ❄️`)
                        .setTimestamp();
                    
                    await interaction.update({ embeds: [embed], components: [] });
                }
            } else {
                duel.currentRound++;
                duel.moves = {};
                await saveData();
                
                const embed = new EmbedBuilder()
                    .setColor('#FFD700')
                    .setTitle(`⚔️ Round ${duel.currentRound} of 3`)
                    .setDescription(`${resultText}\n\n📊 **Score:** <@${duel.challenger}> ${challengerScore} - ${opponentScore} <@${duel.opponent}>\n\nChoose your next move!`)
                    .setTimestamp();
                
                const row = new ActionRowBuilder()
                    .addComponents(
                        new ButtonBuilder()
                            .setCustomId(`duel_move_attack_${challengerId}`)
                            .setLabel('⚔️ Attack')
                            .setStyle(ButtonStyle.Danger),
                        new ButtonBuilder()
                            .setCustomId(`duel_move_defend_${challengerId}`)
                            .setLabel('🛡️ Defend')
                            .setStyle(ButtonStyle.Primary),
                        new ButtonBuilder()
                            .setCustomId(`duel_move_special_${challengerId}`)
                            .setLabel('✨ Special')
                            .setStyle(ButtonStyle.Success)
                    );
                
                await interaction.update({ embeds: [embed], components: [row] });
            }
        }
        
    } catch (error) {
        console.error('Error handling interaction:', error);
        if (!interaction.replied && !interaction.deferred) {
            await interaction.reply({ content: '❌ An error occurred!', ephemeral: true }).catch(() => {});
        }
    }
});

client.login(process.env.DISCORD_TOKEN);
