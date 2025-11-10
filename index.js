const { Client, GatewayIntentBits, EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle, AttachmentBuilder, ModalBuilder, TextInputBuilder, TextInputStyle } = require('discord.js');
const db = require('./server/storage');

const client = new Client({
    intents: [
        GatewayIntentBits.Guilds,
        GatewayIntentBits.GuildMessages,
        GatewayIntentBits.MessageContent,
        GatewayIntentBits.GuildMembers,
    ]
});

const DEFAULT_TREE_CHANNEL_ID = '1432733647663927347';
const DEFAULT_TREE_NOTIFICATION_CHANNEL = '1414699786745024612';
const DEFAULT_NEWS_CHANNEL_ID = '1414699786745024612';
const DEFAULT_NEWS_ROLE_ID = '1433844612002218014';
const DEFAULT_ACCESSORY_PING_ROLE_ID = '1433844612002218014';
const PREFIX = '!';

const DEFAULT_CHRISTMAS_25TH_ROLE_ID = '1433844612002218014';

async function getConfigValue(key, defaultValue) {
    const gameState = await db.getGameState();
    const config = gameState.config || {};
    return config[key] || defaultValue;
}

async function applyEconomyMultipliers(snowflakes = 0, cookies = 0) {
    const gameState = await db.getGameState();
    const config = gameState.config || {};
    const snowMult = config.snowflakeMultiplier || 1.0;
    const cookieMult = config.cookieMultiplier || 1.0;
    return {
        snowflakes: Math.floor(snowflakes * snowMult),
        cookies: Math.floor(cookies * cookieMult)
    };
}

const pendingConfirmations = new Map();
const snowballCooldowns = new Map();
const activePurchases = new Map();
const duelLobbies = new Map();
const activeMonsters = new Map();

const shopItems = [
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
    { id: 'role11', name: '🧁 Gingerbread Baker', type: 'role', price: 600, currency: 'cookies', roleId: '1437459710910529556' },
    { id: 'role12', name: '🎨 Elf Artisan', type: 'role', price: 1000, currency: 'cookies', roleId: '1437459823263350834' },
    { id: 'role13', name: '🔔 Jingle Bell Champion', type: 'role', price: 1500, currency: 'cookies', roleId: '1437460051563647076' },
    { id: 'role14', name: '🌙 North Star Navigator', type: 'role', price: 1800, currency: 'cookies', roleId: '1437460235387404298' },
    { id: 'role15', name: '🎭 Carol Conductor', type: 'role', price: 2000, currency: 'cookies', roleId: '1437460266458546237' },
    { id: 'role16', name: '👑 Winter Royalty', type: 'role', price: 2500, currency: 'cookies', roleId: '1437460291679027213' },
    { id: 'role17', name: '⚡ Blizzard Legend', type: 'role', price: 3000, currency: 'cookies', roleId: '1437460321798328373' },
    { id: 'role18', name: '🏆 Christmas Champion', type: 'role', price: 5000, currency: 'cookies', roleId: '1437460352974585958' },
    { id: 'snowball_speed', name: 'Speed Snowball', type: 'upgrade', price: 300, currency: 'snowflakes', description: '+10% accuracy' },
    { id: 'snowball_heavy', name: 'Heavy Snowball', type: 'upgrade', price: 400, currency: 'snowflakes', description: '+20% damage' },
    { id: 'lucky_charm', name: '🍀 Lucky Charm', type: 'upgrade', price: 250, currency: 'cookies', description: '+15% reward bonus' },
    { id: 'cookie_magnet', name: '🧲 Cookie Magnet', type: 'upgrade', price: 350, currency: 'cookies', description: '+2 cookies per activity' },
    { id: 'dodge_master', name: '🥷 Dodge Master', type: 'upgrade', price: 500, currency: 'snowflakes', description: '+15% dodge chance' },
    { id: 'critical_striker', name: '💥 Critical Striker', type: 'upgrade', price: 600, currency: 'snowflakes', description: '20% chance for 2x damage' },
    { id: 'fortune_finder', name: '💰 Fortune Finder', type: 'upgrade', price: 450, currency: 'cookies', description: '+25% all rewards' },
    { id: 'time_bender', name: '⏰ Time Bender', type: 'upgrade', price: 800, currency: 'cookies', description: '-25% cooldown times' },
    { id: 'iron_will', name: '🛡️ Iron Will', type: 'upgrade', price: 700, currency: 'snowflakes', description: 'Immune to naughty point penalties' },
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
];

const craftingRecipes = [
    { id: 'common_gift', name: 'Common Gift', materials: { 'wrapping_paper': 2, 'ribbon': 1 }, rarity: 'common' },
    { id: 'rare_gift', name: 'Rare Gift', materials: { 'wrapping_paper': 3, 'ribbon': 2, 'bow': 1 }, rarity: 'rare' },
    { id: 'epic_gift', name: 'Epic Gift', materials: { 'wrapping_paper': 5, 'ribbon': 3, 'bow': 2, 'glitter': 1 }, rarity: 'epic' },
    { id: 'legendary_gift', name: 'Legendary Gift', materials: { 'wrapping_paper': 10, 'ribbon': 5, 'bow': 3, 'glitter': 3, 'star_dust': 1 }, rarity: 'legendary' },
];

const triviaQuestions = [
    { question: 'What is the freezing point of water in Celsius?', answer: '0', reward: 50 },
    { question: 'How many sides does a snowflake typically have?', answer: '6', reward: 50 },
    { question: 'What do you call a severe snowstorm?', answer: 'blizzard', reward: 75 },
    { question: 'In what month does winter start in the Northern Hemisphere?', answer: 'december', reward: 50 },
    { question: 'What is frozen rain called?', answer: 'hail', reward: 50 },
    { question: 'Who is the best snowballer?', answer: 'Tymmeczek', reward: 1000 },
];

const hotChocolateRecipes = [
    { id: 'classic', name: '☕ Classic Hot Chocolate', ingredients: { milk: 1, cocoa: 1 }, reward: 50, cookieReward: 10 },
    { id: 'peppermint', name: '🍬 Peppermint Hot Chocolate', ingredients: { milk: 1, cocoa: 1, peppermint: 1 }, reward: 100, cookieReward: 20 },
    { id: 'marshmallow', name: '🍡 Marshmallow Delight', ingredients: { milk: 1, cocoa: 1, marshmallow: 2 }, reward: 150, cookieReward: 30 },
    { id: 'deluxe', name: '⭐ Deluxe Hot Chocolate', ingredients: { milk: 2, cocoa: 2, peppermint: 1, marshmallow: 2, whipped_cream: 1 }, reward: 500, cookieReward: 100 },
];

const christmasLyrics = [
    { song: 'Jingle Bells', lyric: 'Dashing through the', answer: 'snow', reward: 75 },
    { song: 'Silent Night', lyric: 'Silent night, holy', answer: 'night', reward: 75 },
    { song: 'Deck the Halls', lyric: 'Deck the halls with boughs of', answer: 'holly', reward: 80 },
    { song: 'Rudolph', lyric: 'Rudolph the red nosed', answer: 'reindeer', reward: 75 },
    { song: 'Frosty', lyric: 'Frosty the snowman was a jolly happy', answer: 'soul', reward: 80 },
    { song: 'Joy to the World', lyric: 'Joy to the', answer: 'world', reward: 70 },
    { song: 'We Wish You', lyric: 'We wish you a merry', answer: 'christmas', reward: 70 },
    { song: 'Santa Claus is Coming', lyric: 'Santa Claus is coming to', answer: 'town', reward: 75 },
    { song: 'Let It Snow', lyric: 'Oh the weather outside is', answer: 'frightful', reward: 85 },
    { song: 'Winter Wonderland', lyric: 'Walking in a winter', answer: 'wonderland', reward: 80 },
];

const sellableItems = [
    { id: 'pinecone', name: '🌲 Pinecone', sellPrice: 25, rarity: 'common' },
    { id: 'holly_berry', name: '🔴 Holly Berry', sellPrice: 30, rarity: 'common' },
    { id: 'icicle', name: '🧊 Icicle', sellPrice: 40, rarity: 'common' },
    { id: 'snowglobe', name: '🔮 Snow Globe', sellPrice: 100, rarity: 'uncommon' },
    { id: 'candy_cane', name: '🍭 Candy Cane', sellPrice: 50, rarity: 'uncommon' },
    { id: 'christmas_card', name: '💌 Christmas Card', sellPrice: 75, rarity: 'uncommon' },
    { id: 'frozen_coin', name: '💎 Frozen Coin', sellPrice: 200, rarity: 'rare' },
    { id: 'golden_bell', name: '🔔 Golden Bell', sellPrice: 300, rarity: 'rare' },
    { id: 'north_star', name: '⭐ North Star Fragment', sellPrice: 500, rarity: 'epic' },
    { id: 'santa_sleigh_part', name: '🛷 Sleigh Part', sellPrice: 1000, rarity: 'legendary' },
];

const missions = [
    { id: 'chat_warrior', name: '💬 Chat Warrior', description: 'Send 50 messages', requirement: { type: 'chats', amount: 50 }, reward: { snowflakes: 200, cookies: 30 }, repeatable: true },
    { id: 'snowball_master', name: '❄️ Snowball Master', description: 'Hit 25 snowballs', requirement: { type: 'snowball_hits', amount: 25 }, reward: { snowflakes: 300, cookies: 50 }, repeatable: true },
    { id: 'tree_hugger', name: '🎄 Tree Hugger', description: 'Contribute 100 XP to tree', requirement: { type: 'tree_contributions', amount: 100 }, reward: { snowflakes: 400, cookies: 60 }, repeatable: true },
    { id: 'gift_giver', name: '🎁 Gift Giver', description: 'Send 5 gifts to others', requirement: { type: 'gifts_sent', amount: 5 }, reward: { snowflakes: 250, cookies: 40 }, repeatable: true },
    { id: 'daily_devotee', name: '🔥 Daily Devotee', description: 'Maintain 14-day streak', requirement: { type: 'daily_streak', amount: 14 }, reward: { snowflakes: 1000, cookies: 200 }, repeatable: false },
    { id: 'collector', name: '📦 Collector', description: 'Find 20 random items', requirement: { type: 'found_items', amount: 20 }, reward: { snowflakes: 350, cookies: 70 }, repeatable: true },
    { id: 'duel_champion', name: '⚔️ Duel Champion', description: 'Win 10 duels', requirement: { type: 'duels_won', amount: 10 }, reward: { snowflakes: 500, cookies: 100 }, repeatable: true },
    { id: 'cookie_hunter', name: '🍪 Cookie Hunter', description: 'Collect 500 cookies total', requirement: { type: 'total_cookies', amount: 500 }, reward: { snowflakes: 600, cookies: 150 }, repeatable: true },
];

const activeShopSessions = new Map();

function checkMissionProgress(user, mission) {
    const reqType = mission.requirement.type;
    const reqAmount = mission.requirement.amount;
    
    let userProgress = 0;
    switch(reqType) {
        case 'chats': userProgress = user.total_chats || 0; break;
        case 'snowball_hits': userProgress = user.snowball_hits || 0; break;
        case 'tree_contributions': userProgress = user.tree_contributions || 0; break;
        case 'gifts_sent': userProgress = (user.quest_progress?.gifts_sent || 0); break;
        case 'daily_streak': userProgress = user.daily_streak || 0; break;
        case 'found_items': userProgress = (user.found_items || []).length; break;
        case 'duels_won': userProgress = user.duels_won || 0; break;
        case 'total_cookies': userProgress = (user.total_cookies || 0) + (user.cookies || 0); break;
        default: userProgress = 0;
    }
    
    return {
        progress: userProgress,
        required: reqAmount,
        completed: userProgress >= reqAmount
    };
}

async function tryFindItem(user, userId) {
    const now = Date.now();
    const cooldown = 60000;
    
    if (user.last_item_find && now - user.last_item_find < cooldown) {
        return null;
    }
    
    await db.updateUser(userId, { last_item_find: now });
    
    const findChance = 0.08;
    if (Math.random() < findChance) {
        const commonItems = sellableItems.filter(i => i.rarity === 'common');
        const uncommonItems = sellableItems.filter(i => i.rarity === 'uncommon');
        const rareItems = sellableItems.filter(i => i.rarity === 'rare');
        const epicItems = sellableItems.filter(i => i.rarity === 'epic');
        const legendaryItems = sellableItems.filter(i => i.rarity === 'legendary');
        
        const rarityRoll = Math.random();
        let foundItem;
        if (rarityRoll < 0.50) {
            foundItem = commonItems[Math.floor(Math.random() * commonItems.length)];
        } else if (rarityRoll < 0.75) {
            foundItem = uncommonItems[Math.floor(Math.random() * uncommonItems.length)];
        } else if (rarityRoll < 0.90) {
            foundItem = rareItems[Math.floor(Math.random() * rareItems.length)];
        } else if (rarityRoll < 0.98) {
            foundItem = epicItems[Math.floor(Math.random() * epicItems.length)];
        } else {
            foundItem = legendaryItems[Math.floor(Math.random() * legendaryItems.length)];
        }
        
        if (foundItem) {
            const foundItems = user.found_items || [];
            foundItems.push({ ...foundItem, foundAt: Date.now() });
            await db.updateUser(userId, { found_items: foundItems });
            return foundItem;
        }
    }
    return null;
}

function createShopEmbed(category, page = 0) {
    const itemsPerPage = 6;
    const categoryMap = {
        'roles': 'role',
        'upgrades': 'upgrade',
        'decorations': 'decoration',
        'role': 'role',
        'upgrade': 'upgrade',
        'decoration': 'decoration'
    };
    const itemType = categoryMap[category] || category;
    const categoryItems = shopItems.filter(item => item.type === itemType);
    const totalPages = Math.ceil(categoryItems.length / itemsPerPage);
    const startIdx = page * itemsPerPage;
    const pageItems = categoryItems.slice(startIdx, startIdx + itemsPerPage);
    
    const categoryName = category.endsWith('s') ? category.charAt(0).toUpperCase() + category.slice(1) : category.charAt(0).toUpperCase() + category.slice(1) + 's';
    
    const embed = new EmbedBuilder()
        .setColor('#FFD700')
        .setTitle(`🎄 Winter Shop - ${categoryName}`)
        .setDescription(`Browse and purchase items!\nPage ${page + 1} of ${totalPages}`)
        .setFooter({ text: 'Click a button to purchase!' })
        .setTimestamp();
    
    pageItems.forEach(item => {
        const currencyEmoji = item.currency === 'cookies' ? '🍪' : '❄️';
        embed.addFields({
            name: item.name,
            value: `**Price:** ${item.price} ${currencyEmoji}\n${item.description || 'A wonderful item!'}`,
            inline: true
        });
    });
    
    return { embed, pageItems, totalPages };
}

function getTreeAttachment() {
    try {
        return new AttachmentBuilder('./attached_assets/image_1761924468534.png', { name: 'tree.png' });
    } catch (error) {
        console.log('Tree image not found, continuing without image');
        return null;
    }
}

async function updateTree(channel, xpGain) {
    const gameState = await db.getGameState();
    const { tree } = gameState;
    
    tree.xp += Math.floor(xpGain * tree.modifier);
    
    while (tree.xp >= tree.xpNeeded) {
        tree.xp -= tree.xpNeeded;
        tree.level++;
        tree.xpNeeded = Math.floor(tree.xpNeeded * 1.5);
        
        const embed = new EmbedBuilder()
            .setColor('#2ECC71')
            .setTitle(`🎄 THE TREE GREW! 🎄`)
            .setDescription(`The community tree reached **Level ${tree.level}**!\n\nKeep chatting and using commands to grow it even more!`)
            .addFields(
                { name: '🌟 Current Level', value: `${tree.level}`, inline: true },
                { name: '⚡ XP Multiplier', value: `x${tree.modifier}`, inline: true },
                { name: '📊 Progress', value: `${tree.xp}/${tree.xpNeeded} XP`, inline: true }
            )
            .setTimestamp();
        
        const attachment = getTreeAttachment();
        if (attachment) {
            embed.setImage('attachment://tree.png');
        }
        
        try {
            const configuredTreeChannel = await getConfigValue('treeChannel', DEFAULT_TREE_CHANNEL_ID);
            const treeChannel = await client.channels.fetch(configuredTreeChannel).catch(() => channel);
            if (attachment) {
                await treeChannel.send({ embeds: [embed], files: [attachment] });
            } else {
                await treeChannel.send({ embeds: [embed] });
            }
        } catch (error) {
            console.error('Error sending tree update:', error);
        }
    }
    
    gameState.tree = tree;
    await db.updateGameState('main', gameState);
}

function grantAchievement(achievements, achievementId, name, reward) {
    if (achievements.includes(achievementId)) return null;
    achievements.push(achievementId);
    return `\n🏆 **Achievement Unlocked:** ${name}! (+${reward} ❄️)`;
}

async function handleDailyReward(user, userId, username) {
    const now = Date.now();
    const oneDayMs = 86400000;
    
    if (user.last_daily && now - user.last_daily < oneDayMs) {
        const timeLeft = oneDayMs - (now - user.last_daily);
        const hoursLeft = Math.floor(timeLeft / 3600000);
        const minutesLeft = Math.floor((timeLeft % 3600000) / 60000);
        return `⏰ Daily reward cooldown! Come back in ${hoursLeft}h ${minutesLeft}m.`;
    }
    
    if (!user.last_daily || now - user.last_daily < oneDayMs * 2) {
        user.daily_streak++;
    } else {
        user.daily_streak = 1;
    }
    
    await db.updateUser(userId, { last_daily: now, daily_streak: user.daily_streak });
    
    const baseReward = 50;
    const streakBonus = Math.min(user.daily_streak * 10, 200);
    const totalReward = baseReward + streakBonus;
    
    user.snowflakes += totalReward;
    await db.updateUser(userId, { snowflakes: user.snowflakes });
    
    let message = `🎁 **Daily Reward:** ${totalReward} ❄️\n🔥 **Streak:** ${user.daily_streak} days`;
    
    if (user.daily_streak >= 7) {
        const ach = grantAchievement(user.achievements, 'week_streak', 'Week Warrior', 300);
        if (ach) {
            message += '\n' + ach;
            user.snowflakes += 300;
            await db.updateUser(userId, { achievements: user.achievements, snowflakes: user.snowflakes });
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
    const gameState = await db.getGameState();
    gameState.currentWeather = weather;
    gameState.weatherEnd = Date.now() + weather.duration;
    await db.updateGameState('main', gameState);
    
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
        const gs = await db.getGameState();
        gs.currentWeather = null;
        await db.updateGameState('main', gs);
    }, weather.duration);
}

async function checkChristmas25thGift() {
    const now = new Date();
    if (now.getMonth() === 11 && now.getDate() === 25) {
        const gameState = await db.getGameState();
        if (!gameState.christmas25thGiftGiven) {
            const allUsers = await db.getAllUsers();
            const guild = client.guilds.cache.first();
            
            for (const user of allUsers) {
                try {
                    const member = await guild.members.fetch(user.user_id).catch(() => null);
                    if (member) {
                        const configuredRoleId = await getConfigValue('christmasRole', DEFAULT_CHRISTMAS_25TH_ROLE_ID);
                        const role = guild.roles.cache.get(configuredRoleId);
                        if (role) {
                            await member.roles.add(role);
                        }
                        
                        user.snowflakes += 5000;
                        user.cookies += 1000;
                        await db.updateUser(user.user_id, { 
                            snowflakes: user.snowflakes, 
                            cookies: user.cookies 
                        });
                        
                        try {
                            const dmEmbed = new EmbedBuilder()
                                .setColor('#FFD700')
                                .setTitle('🎅 MERRY CHRISTMAS! 🎄')
                                .setDescription(`**SPECIAL CHRISTMAS DAY GIFT!**\n\nYou received:\n• 5,000 ❄️ Snowflakes\n• 1,000 🍪 Cookies\n• A special Christmas role!\n\nThank you for being part of our community! 🎁`)
                                .setTimestamp();
                            
                            const discordUser = await client.users.fetch(user.user_id);
                            await discordUser.send({ embeds: [dmEmbed] });
                        } catch (dmError) {
                            console.log('Could not DM user about Christmas gift');
                        }
                    }
                } catch (error) {
                    console.error(`Error granting Christmas gift to user ${user.user_id}:`, error);
                }
            }
            
            gameState.christmas25thGiftGiven = true;
            await db.updateGameState('main', gameState);
            
            const channel = await client.channels.fetch(TREE_NOTIFICATION_CHANNEL).catch(() => null);
            if (channel) {
                const embed = new EmbedBuilder()
                    .setColor('#FF0000')
                    .setTitle('🎅 MERRY CHRISTMAS EVERYONE! 🎄')
                    .setDescription(`**SPECIAL CHRISTMAS DAY GIFTS DELIVERED!**\n\nEveryone received:\n• 5,000 ❄️ Snowflakes\n• 1,000 🍪 Cookies\n• A special Christmas role!\n\nThank you all for making this community amazing! 🎁`)
                    .setTimestamp();
                await channel.send({ embeds: [embed] });
            }
        }
    }
}

async function resolveDuel(lobbyId, channel) {
    const lobby = duelLobbies.get(lobbyId);
    if (!lobby) return;
    
    const playerIds = Object.keys(lobby.players);
    
    if (playerIds.length < 2) {
        const embed = new EmbedBuilder()
            .setColor('#FF0000')
            .setTitle('❄️ Duel Cancelled')
            .setDescription('Not enough players joined the duel! Minimum 2 players required.')
            .setTimestamp();
        
        await channel.send({ embeds: [embed] });
        duelLobbies.delete(lobbyId);
        return;
    }
    
    const weapons = { snowball: '❄️', icicle: '🧊', mittens: '🧤' };
    const beats = { snowball: 'icicle', icicle: 'mittens', mittens: 'snowball' };
    
    const results = {};
    for (const playerId of playerIds) {
        const weapon = lobby.players[playerId];
        if (!results[weapon]) results[weapon] = [];
        results[weapon].push(playerId);
    }
    
    let winners = [];
    let weaponCount = Object.keys(results).length;
    let isTie = false;
    
    if (weaponCount === 1 || weaponCount === 3) {
        isTie = true;
    } else if (weaponCount === 2) {
        const [w1, w2] = Object.keys(results);
        if (beats[w1] === w2) winners = results[w1];
        else winners = results[w2];
    }
    
    const pot = playerIds.length * lobby.bet;
    const winPerPlayer = winners.length > 0 ? Math.floor(pot / winners.length) : 0;
    
    if (!isTie) {
        for (const playerId of playerIds) {
            const user = await db.getUser(playerId);
            if (winners.includes(playerId)) {
                await db.updateUser(playerId, { 
                    snowflakes: user.snowflakes + winPerPlayer - lobby.bet,
                    duels_won: (user.duels_won || 0) + 1
                });
            } else {
                await db.updateUser(playerId, { 
                    snowflakes: user.snowflakes - lobby.bet,
                    duels_lost: (user.duels_lost || 0) + 1
                });
            }
        }
    }
    
    const playerList = await Promise.all(playerIds.map(async id => {
        const u = await client.users.fetch(id);
        return `${weapons[lobby.players[id]]} ${u.username}`;
    }));
    
    let description;
    if (isTie) {
        description = `**TIE!**\n\n**Players:**\n${playerList.join('\n')}\n\n💰 Everyone gets their bet back! No wins or losses recorded.`;
    } else {
        const winnerList = await Promise.all(winners.map(async id => {
            const u = await client.users.fetch(id);
            return u.username;
        }));
        description = `**Winners: ${winnerList.join(', ')}**\n\n**Players:**\n${playerList.join('\n')}\n\n💰 Pot: ${pot} ❄️\nWinners each receive: ${winPerPlayer} ❄️ (net: +${winPerPlayer - lobby.bet} ❄️)`;
    }
    
    const embed = new EmbedBuilder()
        .setColor(isTie ? '#FFD700' : '#00FF00')
        .setTitle('⚔️ Duel Results!')
        .setDescription(description)
        .setTimestamp();
    
    await channel.send({ embeds: [embed] });
    duelLobbies.delete(lobbyId);
}

async function resolveMonster(monsterId, channel) {
    const monster = activeMonsters.get(monsterId);
    if (!monster) return;
    
    const participantIds = Object.keys(monster.participants);
    
    if (participantIds.length === 0) {
        const embed = new EmbedBuilder()
            .setColor('#FF0000')
            .setTitle(`${monster.emoji} Monster Fled!`)
            .setDescription(`The **${monster.name}** fled! No one attacked it.`)
            .setTimestamp();
        
        await channel.send({ embeds: [embed] });
        activeMonsters.delete(monsterId);
        return;
    }
    
    const totalDamage = Object.values(monster.participants).reduce((sum, dmg) => sum + dmg, 0);
    const wasDefeated = monster.currentHp <= 0;
    
    if (wasDefeated) {
        for (const playerId of participantIds) {
            const contribution = monster.participants[playerId] / totalDamage;
            const reward = Math.floor(monster.reward * contribution);
            const cookieReward = Math.floor(monster.cookieReward * contribution);
            
            const user = await db.getUser(playerId);
            await db.updateUser(playerId, {
                snowflakes: user.snowflakes + reward,
                cookies: user.cookies + cookieReward
            });
        }
        
        const topDamagers = Object.entries(monster.participants)
            .sort((a, b) => b[1] - a[1])
            .slice(0, 5);
        
        const topList = await Promise.all(topDamagers.map(async ([id, dmg]) => {
            const u = await client.users.fetch(id);
            return `${u.username}: ${dmg} damage`;
        }));
        
        const embed = new EmbedBuilder()
            .setColor('#00FF00')
            .setTitle(`${monster.emoji} VICTORY!`)
            .setDescription(`**${monster.name}** has been defeated!\n\n**Participants:** ${participantIds.length}\n**Total Damage:** ${totalDamage}\n\n**Top Fighters:**\n${topList.join('\n')}\n\n💰 Rewards distributed based on contribution!`)
            .setTimestamp();
        
        await channel.send({ embeds: [embed] });
    } else {
        const embed = new EmbedBuilder()
            .setColor('#FF0000')
            .setTitle(`${monster.emoji} Monster Survived!`)
            .setDescription(`**${monster.name}** survived the assault!\n\n💪 Remaining HP: ${monster.currentHp}/${monster.maxHp}\n**Total Damage Dealt:** ${totalDamage}\n\nNo rewards this time!`)
            .setTimestamp();
        
        await channel.send({ embeds: [embed] });
    }
    
    activeMonsters.delete(monsterId);
}

async function triggerAvalanche() {
    const gameState = await db.getGameState();
    gameState.avalancheActive = true;
    gameState.avalancheCaught = [];
    await db.updateGameState('main', gameState);
    
    const configuredNewsChannel = await getConfigValue('newsChannel', DEFAULT_NEWS_CHANNEL_ID);
    const channel = await client.channels.fetch(configuredNewsChannel).catch(() => null);
    if (channel) {
        const embed = new EmbedBuilder()
            .setColor('#87CEEB')
            .setTitle('❄️ AVALANCHE EVENT!')
            .setDescription('An avalanche is happening! Type `!catch` within 30 seconds to collect bonus snowflakes!')
            .setTimestamp();
        
        await channel.send({ embeds: [embed] });
    }
    
    setTimeout(async () => {
        const gs = await db.getGameState();
        gs.avalancheActive = false;
        await db.updateGameState('main', gs);
    }, 30000);
}

client.on('ready', async () => {
    console.log(`✅ Logged in as ${client.user.tag}!`);
    
    try {
        await db.initDatabase();
        console.log('✅ Database initialized successfully');
        
        await checkChristmas25thGift();
        
        setInterval(checkChristmas25thGift, 3600000);
        setInterval(triggerAvalanche, 300000);
        
    } catch (error) {
        console.error('❌ Error initializing database:', error);
    }
});

client.on('messageCreate', async (message) => {
    if (message.author.bot) return;
    
    if (message.content.startsWith('?warn') && message.mentions.users.size > 0) {
        const warnedUser = message.mentions.users.first();
        const reason = message.content.split(' ').slice(2).join(' ') || 'No reason provided';
        
        try {
            await db.addNaughtyNicePoints(warnedUser.id, 1, 'naughty', reason, message.author.id);
            
            const user = await db.getUser(warnedUser.id);
            
            let warningMsg = `⚠️ ${warnedUser.username} received 1 naughty point!`;
            if (user.naughty_points >= 3) {
                warningMsg += `\n\n❌ **Warning:** ${warnedUser.username} now has ${user.naughty_points} naughty points and will receive limited rewards!`;
            }
            
            await message.channel.send(warningMsg);
        } catch (error) {
            console.error('Error adding naughty points:', error);
        }
    }
    
    const user = await db.getUser(message.author.id);
    const now = Date.now();
    const chatCooldown = 60000;
    
    if (!message.content.startsWith(PREFIX)) {
        if (!user.frozen && (!user.last_chat || now - user.last_chat >= chatCooldown)) {
            const baseReward = Math.floor(Math.random() * 5) + 3;
            const cookieReward = Math.floor(Math.random() * 2) + 1;
            
            const gameState = await db.getGameState();
            let weatherMultiplier = 1;
            if (gameState.currentWeather && now < gameState.weatherEnd) {
                weatherMultiplier = gameState.currentWeather.snowflakeBonus || 1;
            }
            
            let rewardMultiplier = 1;
            if (user.naughty_points >= 3) {
                rewardMultiplier = 0.5;
            }
            
            const totalSnowflakes = Math.floor(baseReward * weatherMultiplier * rewardMultiplier);
            const totalCookies = Math.floor(cookieReward * rewardMultiplier);
            
            await db.updateUser(message.author.id, {
                snowflakes: user.snowflakes + totalSnowflakes,
                cookies: user.cookies + totalCookies,
                tree_contributions: user.tree_contributions + 1,
                total_chats: user.total_chats + 1,
                last_chat: now
            });
            
            await updateTree(message.channel, 2);
            
            const foundItem = await tryFindItem(user, message.author.id);
            if (foundItem) {
                try {
                    await message.react('🎁');
                    const rarityColors = { common: '⚪', uncommon: '🟢', rare: '🔵', epic: '🟣', legendary: '🟠' };
                    const rarityColor = rarityColors[foundItem.rarity] || '⚪';
                    await message.reply(`✨ While chatting, you found ${rarityColor} **${foundItem.name}**! (Worth ${foundItem.sellPrice} ❄️)`);
                } catch (e) {}
            }
        }
        return;
    }
    
    const args = message.content.slice(PREFIX.length).trim().split(/ +/);
    const command = args.shift().toLowerCase();
    
    try {
        if (command === 'setup') {
            if (!message.member.permissions.has('Administrator')) {
                return message.reply('❌ You need administrator permissions to use this command!');
            }
            
            const embed = new EmbedBuilder()
                .setColor('#FF6B6B')
                .setTitle('⚙️ SUPER ADVANCED BOT SETUP')
                .setDescription('Configure all bot settings using the buttons below!\n\nThis is an interactive setup wizard for administrators.')
                .addFields(
                    { name: '📍 Channels', value: 'Set tree channel, news channel, etc.', inline: true },
                    { name: '🎭 Roles', value: 'Configure role rewards and permissions', inline: true },
                    { name: '💰 Economy', value: 'Adjust reward rates and prices', inline: true },
                    { name: '🎄 Tree', value: 'Configure tree XP and modifiers', inline: true },
                    { name: '🎁 Events', value: 'Enable/disable auto events', inline: true },
                    { name: '⚙️ Advanced', value: 'Database backup & restore', inline: true }
                )
                .setFooter({ text: 'Click a button to configure that category' })
                .setTimestamp();
            
            const row1 = new ActionRowBuilder()
                .addComponents(
                    new ButtonBuilder()
                        .setCustomId('setup_channels')
                        .setLabel('📍 Channels')
                        .setStyle(ButtonStyle.Primary),
                    new ButtonBuilder()
                        .setCustomId('setup_roles')
                        .setLabel('🎭 Roles')
                        .setStyle(ButtonStyle.Primary),
                    new ButtonBuilder()
                        .setCustomId('setup_economy')
                        .setLabel('💰 Economy')
                        .setStyle(ButtonStyle.Success)
                );
            
            const row2 = new ActionRowBuilder()
                .addComponents(
                    new ButtonBuilder()
                        .setCustomId('setup_tree')
                        .setLabel('🎄 Tree')
                        .setStyle(ButtonStyle.Success),
                    new ButtonBuilder()
                        .setCustomId('setup_events')
                        .setLabel('🎁 Events')
                        .setStyle(ButtonStyle.Secondary),
                    new ButtonBuilder()
                        .setCustomId('setup_advanced')
                        .setLabel('⚙️ Advanced')
                        .setStyle(ButtonStyle.Danger)
                );
            
            await message.reply({ embeds: [embed], components: [row1, row2] });
        }
        
        else if (command === 'nicelist') {
            const niceUsers = await db.getNiceList(15);
            
            if (niceUsers.length === 0) {
                return message.reply('📝 No one has nice points yet! Be kind and helpful to earn nice points!');
            }
            
            let description = '**Top users on Santa\'s Nice List:**\n\n';
            
            for (let i = 0; i < niceUsers.length; i++) {
                const u = niceUsers[i];
                try {
                    const discordUser = await client.users.fetch(u.user_id);
                    const medal = i === 0 ? '🥇' : i === 1 ? '🥈' : i === 2 ? '🥉' : '📜';
                    description += `${medal} **${discordUser.username}** - ${u.nice_points} nice points (${u.naughty_points} naughty)\n`;
                } catch (error) {
                    description += `${i + 1}. User ${u.user_id} - ${u.nice_points} nice points\n`;
                }
            }
            
            const embed = new EmbedBuilder()
                .setColor('#00FF00')
                .setTitle('🎅 Santa\'s Nice List')
                .setDescription(description)
                .setFooter({ text: 'Keep being kind to stay on the nice list!' })
                .setTimestamp();
            
            await message.reply({ embeds: [embed] });
        }
        
        else if (command === 'naughtylist') {
            const naughtyUsers = await db.getNaughtyList(15);
            
            if (naughtyUsers.length === 0) {
                return message.reply('📝 No one has naughty points yet! Keep it that way! 😇');
            }
            
            let description = '**Users on Santa\'s Naughty List:**\n\n';
            
            for (let i = 0; i < naughtyUsers.length; i++) {
                const u = naughtyUsers[i];
                try {
                    const discordUser = await client.users.fetch(u.user_id);
                    const icon = u.naughty_points >= 5 ? '😈' : u.naughty_points >= 3 ? '😠' : '😔';
                    description += `${icon} **${discordUser.username}** - ${u.naughty_points} naughty points (${u.nice_points} nice)\n`;
                } catch (error) {
                    description += `${i + 1}. User ${u.user_id} - ${u.naughty_points} naughty points\n`;
                }
            }
            
            const embed = new EmbedBuilder()
                .setColor('#FF0000')
                .setTitle('😈 Santa\'s Naughty List')
                .setDescription(description)
                .setFooter({ text: '3+ naughty points = reduced rewards. Be good!' })
                .setTimestamp();
            
            await message.reply({ embeds: [embed] });
        }
        
        else if (command === 'addnicepoints' || command === 'removenicepoints') {
            if (!message.member.permissions.has('Administrator')) {
                return message.reply('❌ You need administrator permissions to use this command!');
            }
            
            const target = message.mentions.users.first();
            const points = parseInt(args[1]) || 1;
            
            if (!target) {
                return message.reply(`❌ Usage: \`!${command} @user <points>\``);
            }
            
            if (isNaN(points) || points <= 0) {
                return message.reply('❌ Please provide a valid positive number of points!');
            }
            
            const finalPoints = command === 'removenicepoints' ? -points : points;
            const reason = args.slice(2).join(' ') || (command === 'removenicepoints' ? 'Admin removed points' : 'Admin awarded points');
            
            await db.addNaughtyNicePoints(target.id, Math.abs(finalPoints), 'nice', reason, message.author.id);
            
            await message.reply(`✅ ${command === 'removenicepoints' ? 'Removed' : 'Added'} ${points} nice points ${command === 'removenicepoints' ? 'from' : 'to'} ${target.username}!`);
        }
        
        else if (command === 'addnaughtypoints' || command === 'removenaughtypoints') {
            if (!message.member.permissions.has('Administrator')) {
                return message.reply('❌ You need administrator permissions to use this command!');
            }
            
            const target = message.mentions.users.first();
            const points = parseInt(args[1]) || 1;
            
            if (!target) {
                return message.reply(`❌ Usage: \`!${command} @user <points>\``);
            }
            
            if (isNaN(points) || points <= 0) {
                return message.reply('❌ Please provide a valid positive number of points!');
            }
            
            const finalPoints = command === 'removenaughtypoints' ? -points : points;
            const reason = args.slice(2).join(' ') || (command === 'removenaughtypoints' ? 'Admin removed points' : 'Admin warned user');
            
            await db.addNaughtyNicePoints(target.id, Math.abs(finalPoints), 'naughty', reason, message.author.id);
            
            await message.reply(`✅ ${command === 'removenaughtypoints' ? 'Removed' : 'Added'} ${points} naughty points ${command === 'removenaughtypoints' ? 'from' : 'to'} ${target.username}!`);
        }
        
        else if (command === 'removesnowflakes') {
            if (!message.member.permissions.has('Administrator')) {
                return message.reply('❌ You need administrator permissions to use this command!');
            }
            
            const target = message.mentions.users.first();
            const amount = parseInt(args[1]);
            
            if (!target) {
                return message.reply('❌ Usage: `!removesnowflakes @user <amount>`');
            }
            
            if (isNaN(amount) || amount <= 0) {
                return message.reply('❌ Please provide a valid positive amount!');
            }
            
            const confirmId = `remove_sf_${target.id}_${amount}_${Date.now()}`;
            
            const embed = new EmbedBuilder()
                .setColor('#FF6B6B')
                .setTitle('⚠️ Confirm Snowflake Removal')
                .setDescription(`Are you sure you want to remove **${amount} ❄️** from ${target.username}?`)
                .addFields(
                    { name: 'Target User', value: target.username, inline: true },
                    { name: 'Amount', value: `${amount} ❄️`, inline: true }
                )
                .setFooter({ text: 'This action will be logged' })
                .setTimestamp();
            
            const row = new ActionRowBuilder()
                .addComponents(
                    new ButtonBuilder()
                        .setCustomId(`${confirmId}_confirm`)
                        .setLabel('✅ Confirm')
                        .setStyle(ButtonStyle.Danger),
                    new ButtonBuilder()
                        .setCustomId(`${confirmId}_cancel`)
                        .setLabel('❌ Cancel')
                        .setStyle(ButtonStyle.Secondary)
                );
            
            pendingConfirmations.set(confirmId, { type: 'remove_snowflakes', targetId: target.id, amount, adminId: message.author.id });
            
            await message.reply({ embeds: [embed], components: [row] });
            
            setTimeout(() => pendingConfirmations.delete(confirmId), 60000);
        }
        
        else if (command === 'removecookies') {
            if (!message.member.permissions.has('Administrator')) {
                return message.reply('❌ You need administrator permissions to use this command!');
            }
            
            const target = message.mentions.users.first();
            const amount = parseInt(args[1]);
            
            if (!target) {
                return message.reply('❌ Usage: `!removecookies @user <amount>`');
            }
            
            if (isNaN(amount) || amount <= 0) {
                return message.reply('❌ Please provide a valid positive amount!');
            }
            
            const confirmId = `remove_ck_${target.id}_${amount}_${Date.now()}`;
            
            const embed = new EmbedBuilder()
                .setColor('#FF6B6B')
                .setTitle('⚠️ Confirm Cookie Removal')
                .setDescription(`Are you sure you want to remove **${amount} 🍪** from ${target.username}?`)
                .addFields(
                    { name: 'Target User', value: target.username, inline: true },
                    { name: 'Amount', value: `${amount} 🍪`, inline: true }
                )
                .setFooter({ text: 'This action will be logged' })
                .setTimestamp();
            
            const row = new ActionRowBuilder()
                .addComponents(
                    new ButtonBuilder()
                        .setCustomId(`${confirmId}_confirm`)
                        .setLabel('✅ Confirm')
                        .setStyle(ButtonStyle.Danger),
                    new ButtonBuilder()
                        .setCustomId(`${confirmId}_cancel`)
                        .setLabel('❌ Cancel')
                        .setStyle(ButtonStyle.Secondary)
                );
            
            pendingConfirmations.set(confirmId, { type: 'remove_cookies', targetId: target.id, amount, adminId: message.author.id });
            
            await message.reply({ embeds: [embed], components: [row] });
            
            setTimeout(() => pendingConfirmations.delete(confirmId), 60000);
        }
        
        else if (command === 'profit') {
            if (!message.member.permissions.has('Administrator')) {
                return message.reply('❌ You need administrator permissions to use this command!');
            }
            
            const target = message.mentions.users.first();
            if (!target) {
                return message.reply('❌ Usage: `!profit @user` - Removes 10000❄️ and 2500🍪 but grants 100% snowball accuracy');
            }
            
            const targetUser = await db.getUser(target.id);
            
            if (targetUser.profit_mode) {
                return message.reply(`❌ ${target.username} is already in profit mode!`);
            }
            
            const newSnowflakes = targetUser.snowflakes - 10000;
            const newCookies = targetUser.cookies - 2500;
            
            await db.updateUser(target.id, {
                snowflakes: newSnowflakes,
                cookies: newCookies,
                profit_mode: true
            });
            
            await db.logAdminAction(message.author.id, 'profit_mode_enabled', target.id, { snowflakes: -10000, cookies: -2500 });
            
            const embed = new EmbedBuilder()
                .setColor('#FF0000')
                .setTitle('💀 PROFIT MODE ACTIVATED')
                .setDescription(`${target.username} has entered **PROFIT MODE**!`)
                .addFields(
                    { name: '📉 Penalties', value: `-10,000 ❄️ Snowflakes\n-2,500 🍪 Cookies`, inline: true },
                    { name: '📈 Benefits', value: `🎯 **100% Hit Chance** in !snowball`, inline: true },
                    { name: '💰 New Balance', value: `${newSnowflakes} ❄️\n${newCookies} 🍪`, inline: true }
                )
                .setFooter({ text: 'Use !unprofit to remove this status' })
                .setTimestamp();
            
            await message.reply({ embeds: [embed] });
        }
        
        else if (command === 'unprofit') {
            if (!message.member.permissions.has('Administrator')) {
                return message.reply('❌ You need administrator permissions to use this command!');
            }
            
            const target = message.mentions.users.first();
            if (!target) {
                return message.reply('❌ Usage: `!unprofit @user` - Removes profit mode status');
            }
            
            const targetUser = await db.getUser(target.id);
            
            if (!targetUser.profit_mode) {
                return message.reply(`❌ ${target.username} is not in profit mode!`);
            }
            
            await db.updateUser(target.id, { profit_mode: false });
            await db.logAdminAction(message.author.id, 'profit_mode_disabled', target.id, {});
            
            await message.reply(`✅ Removed profit mode from ${target.username}. They no longer have 100% snowball accuracy.`);
        }
        
        else if (command === 'spawn') {
            if (!message.member.permissions.has('Administrator')) {
                return message.reply('❌ You need administrator permissions to use this command!');
            }
            
            const monsterTypes = [
                { name: 'Ice Golem', emoji: '🧊', hp: 500, reward: 1000, cookieReward: 200 },
                { name: 'Frost Dragon', emoji: '🐉', hp: 1000, reward: 2500, cookieReward: 500 },
                { name: 'Snowman Army', emoji: '⛄', hp: 300, reward: 600, cookieReward: 100 },
                { name: 'Winter Wolf Pack', emoji: '🐺', hp: 700, reward: 1500, cookieReward: 300 },
                { name: 'Blizzard Beast', emoji: '❄️', hp: 1500, reward: 4000, cookieReward: 800 }
            ];
            
            const monsterType = monsterTypes[Math.floor(Math.random() * monsterTypes.length)];
            const monsterId = `monster_${Date.now()}`;
            
            const monster = {
                ...monsterType,
                id: monsterId,
                currentHp: monsterType.hp,
                maxHp: monsterType.hp,
                participants: {},
                spawnTime: Date.now()
            };
            
            activeMonsters.set(monsterId, monster);
            
            const embed = new EmbedBuilder()
                .setColor('#FF0000')
                .setTitle(`${monster.emoji} MONSTER RAID: ${monster.name}!`)
                .setDescription(`A wild **${monster.name}** has appeared!\n\n💪 HP: ${monster.currentHp}/${monster.maxHp}\n💰 Rewards: ${monster.reward} ❄️ + ${monster.cookieReward} 🍪\n\n**Click Attack to join the battle!**`)
                .addFields(
                    { name: '⚔️ Damage', value: 'Each attack deals 50-100 damage', inline: true },
                    { name: '⏱️ Time Limit', value: '5 minutes', inline: true }
                )
                .setFooter({ text: 'Rewards are distributed based on participation!' })
                .setTimestamp();
            
            const row = new ActionRowBuilder()
                .addComponents(
                    new ButtonBuilder()
                        .setCustomId(`monster_attack_${monsterId}`)
                        .setLabel('⚔️ Attack!')
                        .setStyle(ButtonStyle.Danger)
                );
            
            const msg = await message.reply({ embeds: [embed], components: [row] });
            monster.messageId = msg.id;
            monster.channelId = message.channel.id;
            
            setTimeout(async () => {
                if (activeMonsters.has(monsterId)) {
                    await resolveMonster(monsterId, message.channel);
                }
            }, 300000);
        }
        
        else if (command === 'snowangel') {
            const cooldownTime = 120000;
            const now = Date.now();
            
            if (user.last_snowangel && now - user.last_snowangel < cooldownTime) {
                const timeLeft = Math.ceil((cooldownTime - (now - user.last_snowangel)) / 1000);
                return message.reply(`⏰ You can make a snow angel again in ${timeLeft} seconds!`);
            }
            
            const reward = Math.floor(Math.random() * 50) + 30;
            const cookieReward = Math.floor(Math.random() * 10) + 5;
            
            await db.updateUser(message.author.id, {
                snowflakes: user.snowflakes + reward,
                cookies: user.cookies + cookieReward,
                last_snowangel: now
            });
            
            const messages = [
                `❄️ You made a beautiful snow angel! Found ${reward} ❄️ and ${cookieReward} 🍪 in the snow!`,
                `😇 Your snow angel is so perfect, the neighbors gave you ${reward} ❄️ and ${cookieReward} 🍪!`,
                `⭐ You created a masterpiece snow angel! Earned ${reward} ❄️ and ${cookieReward} 🍪!`,
            ];
            
            await message.reply(messages[Math.floor(Math.random() * messages.length)]);
        }
        
        else if (command === 'iceskate') {
            const cooldownTime = 180000;
            const now = Date.now();
            
            if (user.last_iceskate && now - user.last_iceskate < cooldownTime) {
                const timeLeft = Math.ceil((cooldownTime - (now - user.last_iceskate)) / 1000);
                return message.reply(`⏰ You can ice skate again in ${timeLeft} seconds!`);
            }
            
            const success = Math.random() > 0.3;
            
            if (success) {
                const reward = Math.floor(Math.random() * 80) + 40;
                const cookieReward = Math.floor(Math.random() * 15) + 10;
                
                await db.updateUser(message.author.id, {
                    snowflakes: user.snowflakes + reward,
                    cookies: user.cookies + cookieReward,
                    last_iceskate: now
                });
                
                await message.reply(`⛸️ You gracefully glided across the ice! Earned ${reward} ❄️ and ${cookieReward} 🍪!`);
            } else {
                await db.updateUser(message.author.id, { last_iceskate: now });
                await message.reply(`💥 Oops! You slipped on the ice and didn't earn anything. Better luck next time!`);
            }
        }
        
        else if (command === 'caroling') {
            const cooldownTime = 300000;
            const now = Date.now();
            
            if (user.last_caroling && now - user.last_caroling < cooldownTime) {
                const timeLeft = Math.ceil((cooldownTime - (now - user.last_caroling)) / 1000 / 60);
                return message.reply(`⏰ You can go caroling again in ${timeLeft} minutes!`);
            }
            
            const reward = Math.floor(Math.random() * 120) + 80;
            const cookieReward = Math.floor(Math.random() * 25) + 15;
            
            await db.updateUser(message.author.id, {
                snowflakes: user.snowflakes + reward,
                cookies: user.cookies + cookieReward,
                last_caroling: now
            });
            
            const carols = [
                '🎵 Jingle Bells',
                '🎄 O Christmas Tree',
                '⛄ Frosty the Snowman',
                '🎅 Santa Claus is Coming to Town',
                '❄️ Let It Snow',
                '🌟 Silent Night',
                '🎁 Deck the Halls'
            ];
            
            const carol = carols[Math.floor(Math.random() * carols.length)];
            
            await message.reply(`🎵 You sang **${carol}** and the neighbors loved it! Earned ${reward} ❄️ and ${cookieReward} 🍪!`);
        }
        
        else if (command === 'mistletoe') {
            const target = message.mentions.users.first();
            
            if (!target) {
                return message.reply('❌ You need to mention someone to share the mistletoe moment with!');
            }
            
            if (target.id === message.author.id) {
                return message.reply('❌ You can\'t use mistletoe on yourself!');
            }
            
            const cooldownTime = 600000;
            const now = Date.now();
            
            if (user.last_mistletoe && now - user.last_mistletoe < cooldownTime) {
                const timeLeft = Math.ceil((cooldownTime - (now - user.last_mistletoe)) / 1000 / 60);
                return message.reply(`⏰ You can use mistletoe again in ${timeLeft} minutes!`);
            }
            
            const reward = Math.floor(Math.random() * 60) + 40;
            const cookieReward = Math.floor(Math.random() * 15) + 10;
            
            const targetUser = await db.getUser(target.id);
            
            await db.updateUser(message.author.id, {
                snowflakes: user.snowflakes + reward,
                cookies: user.cookies + cookieReward,
                last_mistletoe: now
            });
            
            await db.updateUser(target.id, {
                snowflakes: targetUser.snowflakes + reward,
                cookies: targetUser.cookies + cookieReward
            });
            
            await message.reply(`🎄 ${message.author.username} and ${target.username} shared a mistletoe moment! Both earned ${reward} ❄️ and ${cookieReward} 🍪! 💚`);
        }
        
        else if (command === 'sledding') {
            const cooldownTime = 240000;
            const now = Date.now();
            
            if (user.last_sledding && now - user.last_sledding < cooldownTime) {
                const timeLeft = Math.ceil((cooldownTime - (now - user.last_sledding)) / 1000 / 60);
                return message.reply(`⏰ You can go sledding again in ${timeLeft} minutes!`);
            }
            
            const distance = Math.floor(Math.random() * 500) + 100;
            const reward = Math.floor(distance * 0.3);
            const cookieReward = Math.floor(distance * 0.05);
            
            await db.updateUser(message.author.id, {
                snowflakes: user.snowflakes + reward,
                cookies: user.cookies + cookieReward,
                last_sledding: now
            });
            
            await message.reply(`🛷 You sledded down the hill for ${distance} meters! Earned ${reward} ❄️ and ${cookieReward} 🍪!`);
        }
        
        else if (command === 'gift') {
            const target = message.mentions.users.first();
            const amount = parseInt(args[1]);
            const giftMessage = args.slice(2).join(' ');
            
            if (!target) return message.reply('❌ Please mention a user to gift to!');
            if (target.id === message.author.id) return message.reply('❌ You cannot gift yourself!');
            if (isNaN(amount) || amount <= 0) return message.reply('❌ Please specify a valid amount!');
            if (user.snowflakes < amount) return message.reply('❌ You don\'t have enough snowflakes!');
            
            await db.updateUser(message.author.id, { snowflakes: user.snowflakes - amount });
            
            const targetUser = await db.getUser(target.id);
            await db.updateUser(target.id, { snowflakes: targetUser.snowflakes + amount });
            
            await db.logGift(message.author.id, target.id, amount, 'snowflakes');
            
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
        
        else if (command === 'daily') {
            const result = await handleDailyReward(user, message.author.id, message.author.username);
            await message.reply(result);
        }
        
        else if (command === 'snowflakes' || command === 'balance' || command === 'bal') {
            const target = message.mentions.users.first() || message.author;
            const targetUser = await db.getUser(target.id);
            
            const embed = new EmbedBuilder()
                .setColor('#3498db')
                .setTitle(`💰 ${target.username}'s Balance`)
                .addFields(
                    { name: '❄️ Snowflakes', value: `${targetUser.snowflakes}`, inline: true },
                    { name: '🍪 Cookies', value: `${targetUser.cookies}`, inline: true },
                    { name: '😇 Nice Points', value: `${targetUser.nice_points}`, inline: true },
                    { name: '😈 Naughty Points', value: `${targetUser.naughty_points}`, inline: true }
                )
                .setTimestamp();
            
            await message.reply({ embeds: [embed] });
        }
        
        else if (command === 'help' || command === 'cmds') {
            const embed1 = new EmbedBuilder()
                .setColor('#3498db')
                .setTitle('🎄 Christmas Bot Commands - Page 1/5')
                .setDescription('Welcome to the Christmas Bot! Here are all available commands.')
                .addFields(
                    { name: '💰 Economy Commands', value: '`!snowflakes [@user]` or `!bal` - Check balance\n`!daily` - Claim daily reward\n`!mine` - Mine for snowflakes\n`!gift @user <amt> [msg]` - Gift snowflakes\n`!exchange <cookies>` - Exchange cookies for snowflakes\n`!sell` - Sell found items\n`!deliver` - Deliver snowflakes to random user\n`!advent` - Advent calendar (December only)', inline: false },
                    { name: '🛍️ Shop & Items', value: '`!shop` - Browse the shop\n`!buy <item_id>` - Purchase an item\n`!inventory` or `!inv` - View your items\n`!auction <role> <duration>` - Start auction (admin)\n`!bid <amount>` - Bid in active auction', inline: false }
                )
                .setFooter({ text: 'Page 1/5 • Use the buttons to navigate' });
            
            const row = new ActionRowBuilder()
                .addComponents(
                    new ButtonBuilder()
                        .setCustomId('help_page_2')
                        .setLabel('Next Page ▶')
                        .setStyle(ButtonStyle.Primary)
                );
            
            await message.reply({ embeds: [embed1], components: [row] });
        }
        
        else if (command === 'tree') {
            const gameState = await db.getGameState();
            const { tree } = gameState;
            
            const embed = new EmbedBuilder()
                .setColor('#2ECC71')
                .setTitle('🎄 Community Christmas Tree')
                .addFields(
                    { name: '🌟 Level', value: `${tree.level}`, inline: true },
                    { name: '⚡ XP Multiplier', value: `x${tree.modifier}`, inline: true },
                    { name: '📊 Progress', value: `${tree.xp}/${tree.xpNeeded} XP`, inline: true }
                )
                .setDescription('The community tree grows as everyone participates! Keep chatting and using commands to level it up!')
                .setTimestamp();
            
            const attachment = getTreeAttachment();
            if (attachment) {
                embed.setImage('attachment://tree.png');
                await message.reply({ embeds: [embed], files: [attachment] });
            } else {
                await message.reply({ embeds: [embed] });
            }
        }
        
        else if (command === 'treemodifier') {
            if (!message.member.permissions.has('Administrator')) {
                return message.reply('❌ You need administrator permissions!');
            }
            
            const modifier = parseFloat(args[0]);
            if (isNaN(modifier) || modifier < 0.1 || modifier > 10) {
                return message.reply('❌ Please provide a valid modifier between 0.1 and 10!');
            }
            
            const gameState = await db.getGameState();
            gameState.tree.modifier = modifier;
            await db.updateGameState('main', gameState);
            
            await message.reply(`✅ Tree XP modifier set to x${modifier}!`);
        }
        
        else if (command === 'shop') {
            const embed = new EmbedBuilder()
                .setColor('#FFD700')
                .setTitle('🛒 Winter Shop')
                .setDescription('Browse our selection of items! Click a category below to view items.')
                .addFields(
                    { name: '🎭 Roles', value: 'Special roles you can purchase', inline: true },
                    { name: '⚡ Upgrades', value: 'Improve your snowball abilities', inline: true },
                    { name: '🎄 Decorations', value: 'Decorate the community tree', inline: true }
                )
                .setFooter({ text: 'Select a category to browse items' })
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
                        .setLabel('🎄 Decorations')
                        .setStyle(ButtonStyle.Secondary)
                );
            
            await message.reply({ embeds: [embed], components: [row] });
        }
        
        else if (command === 'snowball') {
            const now = Date.now();
            let cooldownAmount = 2000;
            
            if (!message.mentions.users.size) {
                return message.reply('❌ You need to mention someone to throw a snowball at! Usage: `!snowball @user`');
            }
            
            const target = message.mentions.users.first();
            if (target.id === message.author.id) {
                return message.reply('❌ You can\'t throw snowballs at yourself!');
            }
            if (target.bot) {
                return message.reply('❌ You can\'t throw snowballs at bots!');
            }
            
            let attacker, targetUser;
            try {
                attacker = await db.getUser(message.author.id);
                targetUser = await db.getUser(target.id);
            } catch (dbError) {
                console.error('Snowball DB error (user fetch):', dbError);
                return message.reply('❌ Database error. Please try again in a moment.');
            }
            
            if (attacker.upgrades && attacker.upgrades.includes('time_bender')) {
                cooldownAmount = Math.floor(cooldownAmount * 0.75);
            }
            
            if (snowballCooldowns.has(message.author.id)) {
                const expirationTime = snowballCooldowns.get(message.author.id) + cooldownAmount;
                if (now < expirationTime) {
                    const timeLeft = ((expirationTime - now) / 1000).toFixed(1);
                    return message.reply(`❄️ Please wait ${timeLeft} seconds before throwing another snowball!`);
                }
            }
            
            snowballCooldowns.set(message.author.id, now);
            setTimeout(() => snowballCooldowns.delete(message.author.id), cooldownAmount);
            
            try {
                let accuracy = 0.6;
                if (attacker.profit_mode) {
                    accuracy = 1.0;
                } else {
                    if (attacker.upgrades && attacker.upgrades.includes('snowball_speed')) {
                        accuracy += 0.1;
                    }
                }
                
                let dodgeChance = 0.2;
                if (targetUser.upgrades && targetUser.upgrades.includes('dodge_master')) {
                    dodgeChance += 0.15;
                }
                
                const hitRoll = Math.random();
                const dodgeRoll = Math.random();
                
                let resultEmbed;
                
                if (dodgeRoll < dodgeChance) {
                    const dodges = (targetUser.snowball_dodges || 0) + 1;
                    await db.updateUser(target.id, { snowball_dodges: dodges });
                    
                    const hits = attacker.snowball_hits || 0;
                    const misses = (attacker.snowball_misses || 0) + 1;
                    await db.updateUser(message.author.id, { snowball_misses: misses });
                    
                    const totalThrows = hits + misses;
                    const hitRatio = totalThrows > 0 ? ((hits / totalThrows) * 100).toFixed(1) : 0;
                    const missRatio = totalThrows > 0 ? ((misses / totalThrows) * 100).toFixed(1) : 0;
                    
                    resultEmbed = new EmbedBuilder()
                        .setColor('#87CEEB')
                        .setTitle('❄️ Snowball Fight!')
                        .setDescription(`${message.author.username} threw a snowball at ${target.username}...\n\n💨 **${target.username} dodged!**`)
                        .addFields(
                            { name: '📊 Your Stats', value: `🎯 Hits: ${hits} (${hitRatio}%)\n❌ Misses: ${misses} (${missRatio}%)\n💨 Dodges by others: N/A`, inline: false }
                        )
                        .setTimestamp();
                } else if (hitRoll < accuracy) {
                    let damage = 10;
                    if (attacker.upgrades && attacker.upgrades.includes('snowball_heavy')) {
                        damage = Math.floor(damage * 1.2);
                    }
                    
                    const isCrit = attacker.upgrades && attacker.upgrades.includes('critical_striker') && Math.random() < 0.2;
                    if (isCrit) {
                        damage *= 2;
                    }
                    
                    let reward = Math.floor(Math.random() * 20) + 10;
                    if (attacker.upgrades && attacker.upgrades.includes('lucky_charm')) {
                        reward = Math.floor(reward * 1.15);
                    }
                    if (attacker.upgrades && attacker.upgrades.includes('fortune_finder')) {
                        reward = Math.floor(reward * 1.25);
                    }
                    
                    const adjustedReward = await applyEconomyMultipliers(reward, 0);
                    
                    const hits = (attacker.snowball_hits || 0) + 1;
                    const misses = attacker.snowball_misses || 0;
                    await db.updateUser(message.author.id, { 
                        snowball_hits: hits,
                        snowflakes: attacker.snowflakes + adjustedReward.snowflakes
                    });
                    
                    const totalThrows = hits + misses;
                    const hitRatio = totalThrows > 0 ? ((hits / totalThrows) * 100).toFixed(1) : 0;
                    const missRatio = totalThrows > 0 ? ((misses / totalThrows) * 100).toFixed(1) : 0;
                    
                    const ach = grantAchievement(attacker.achievements, 'first_blood', 'First Blood', 100);
                    if (ach) {
                        await db.updateUser(message.author.id, { 
                            achievements: attacker.achievements, 
                            snowflakes: attacker.snowflakes + adjustedReward.snowflakes + 100
                        });
                    }
                    
                    let achSharp = null;
                    if (hits >= 50) {
                        achSharp = grantAchievement(attacker.achievements, 'sharpshooter', 'Sharpshooter', 500);
                        if (achSharp) {
                            await db.updateUser(message.author.id, { 
                                achievements: attacker.achievements, 
                                snowflakes: attacker.snowflakes + adjustedReward.snowflakes + 500
                            });
                        }
                    }
                    
                    let descr = `${message.author.username} threw a snowball at ${target.username}...\n\n🎯 **Direct hit${isCrit ? ' - CRITICAL!' : ''}!** ${damage} damage!\n+${adjustedReward.snowflakes} ❄️`;
                    if (attacker.profit_mode) {
                        descr += '\n💀 **PROFIT MODE** - 100% accuracy!';
                    }
                    
                    resultEmbed = new EmbedBuilder()
                        .setColor(isCrit ? '#FF00FF' : '#00FF00')
                        .setTitle('❄️ Snowball Fight!')
                        .setDescription(descr)
                        .addFields(
                            { name: '📊 Your Stats', value: `🎯 Hits: ${hits} (${hitRatio}%)\n❌ Misses: ${misses} (${missRatio}%)\n💨 Dodges by others: N/A`, inline: false }
                        )
                        .setTimestamp();
                    
                    if (ach || achSharp) {
                        resultEmbed.addFields({ name: '🏆 Achievement Unlocked!', value: ach || achSharp || 'New Achievement!' });
                    }
                } else {
                    const hits = attacker.snowball_hits || 0;
                    const misses = (attacker.snowball_misses || 0) + 1;
                    await db.updateUser(message.author.id, { snowball_misses: misses });
                    
                    const totalThrows = hits + misses;
                    const hitRatio = totalThrows > 0 ? ((hits / totalThrows) * 100).toFixed(1) : 0;
                    const missRatio = totalThrows > 0 ? ((misses / totalThrows) * 100).toFixed(1) : 0;
                    
                    resultEmbed = new EmbedBuilder()
                        .setColor('#FF0000')
                        .setTitle('❄️ Snowball Fight!')
                        .setDescription(`${message.author.username} threw a snowball at ${target.username}...\n\n❌ **Missed!**`)
                        .addFields(
                            { name: '📊 Your Stats', value: `🎯 Hits: ${hits} (${hitRatio}%)\n❌ Misses: ${misses} (${missRatio}%)\n💨 Dodges by others: N/A`, inline: false }
                        )
                        .setTimestamp();
                }
                
                await updateTree(message.channel, 3);
                await message.reply({ embeds: [resultEmbed] });
            } catch (error) {
                console.error('Snowball combat error:', error.message, error.stack);
                snowballCooldowns.delete(message.author.id);
                return message.reply('❌ A snowstorm interfered! Please try again.');
            }
        }
        
        else if (command === 'leaderboard' || command === 'lb') {
            const allUsers = await db.getAllUsers();
            allUsers.sort((a, b) => (b.snowflakes || 0) - (a.snowflakes || 0));
            
            const topUsers = allUsers.slice(0, 10);
            
            let description = '';
            for (let i = 0; i < topUsers.length; i++) {
                const u = topUsers[i];
                try {
                    const discordUser = await client.users.fetch(u.user_id);
                    const medal = i === 0 ? '🥇' : i === 1 ? '🥈' : i === 2 ? '🥉' : `${i + 1}.`;
                    const hits = u.snowball_hits || 0;
                    const misses = u.snowball_misses || 0;
                    const accuracy = hits + misses > 0 ? Math.round((hits / (hits + misses)) * 100) : 0;
                    description += `${medal} **${discordUser.username}** - ${u.snowflakes || 0} ❄️ | ${hits} hits (${accuracy}%)\n`;
                } catch (error) {
                    const medal = i === 0 ? '🥇' : i === 1 ? '🥈' : i === 2 ? '🥉' : `${i + 1}.`;
                    description += `${medal} User ${u.user_id} - ${u.snowflakes || 0} ❄️\n`;
                }
            }
            
            const embed = new EmbedBuilder()
                .setColor('#FFD700')
                .setTitle('🏆 Winter Leaderboard')
                .setDescription(description || 'No players yet!')
                .setFooter({ text: 'Keep earning snowflakes to climb the ranks!' })
                .setTimestamp();
            
            await message.reply({ embeds: [embed] });
        }
        
        else if (command === 'mine') {
            const now = Date.now();
            const cooldown = 3600000;
            
            if (user.last_mine && now - user.last_mine < cooldown) {
                const timeLeft = cooldown - (now - user.last_mine);
                const minutesLeft = Math.floor(timeLeft / 60000);
                return message.reply(`⏰ Mining cooldown! Come back in ${minutesLeft} minutes.`);
            }
            
            const baseReward = Math.floor(Math.random() * 51) + 25;
            const adjustedReward = await applyEconomyMultipliers(baseReward, 0);
            
            await db.updateUser(message.author.id, {
                snowflakes: user.snowflakes + adjustedReward.snowflakes,
                last_mine: now
            });
            
            await updateTree(message.channel, 2);
            
            const embed = new EmbedBuilder()
                .setColor('#00FFFF')
                .setTitle('⛏️ Snowflake Mining')
                .setDescription(`You mined through the snow and found **${adjustedReward.snowflakes} ❄️**!\n\nCome back in 1 hour to mine again!`)
                .setTimestamp();
            
            await message.reply({ embeds: [embed] });
        }
        
        else if (command === 'trivia') {
            const now = Date.now();
            const cooldown = 600000;
            
            if (user.last_trivia && now - user.last_trivia < cooldown) {
                const timeLeft = cooldown - (now - user.last_trivia);
                const minutesLeft = Math.floor(timeLeft / 60000);
                return message.reply(`⏰ Trivia cooldown! Come back in ${minutesLeft} minutes.`);
            }
            
            const question = triviaQuestions[Math.floor(Math.random() * triviaQuestions.length)];
            
            const embed = new EmbedBuilder()
                .setColor('#9B59B6')
                .setTitle('❄️ Winter Trivia')
                .setDescription(`**${question.question}**\n\nReply with your answer within 30 seconds!\nReward: ${question.reward} ❄️`)
                .setTimestamp();
            
            await message.reply({ embeds: [embed] });
            
            const filter = m => m.author.id === message.author.id;
            const collector = message.channel.createMessageCollector({ filter, time: 30000, max: 1 });
            
            collector.on('collect', async m => {
                if (m.content.toLowerCase() === question.answer.toLowerCase()) {
                    const adjustedReward = await applyEconomyMultipliers(question.reward, 0);
                    await db.updateUser(message.author.id, {
                        snowflakes: user.snowflakes + adjustedReward.snowflakes,
                        last_trivia: now
                    });
                    await m.reply(`✅ Correct! You earned ${adjustedReward.snowflakes} ❄️!`);
                    await updateTree(message.channel, 2);
                } else {
                    await m.reply(`❌ Wrong! The correct answer was: **${question.answer}**`);
                }
            });
            
            collector.on('end', collected => {
                if (collected.size === 0) {
                    message.channel.send(`⏰ Time's up! The answer was: **${question.answer}**`);
                }
            });
        }
        
        else if (command === 'buildsnowman') {
            const parts = ['base', 'middle', 'head', 'carrot', 'coal_eyes', 'stick_arms'];
            const randomPart = parts[Math.floor(Math.random() * parts.length)];
            
            if (!user.snowman_parts) user.snowman_parts = [];
            
            if (user.snowman_parts.includes(randomPart)) {
                return message.reply(`❄️ You already have the ${randomPart} piece! Try again later.`);
            }
            
            user.snowman_parts.push(randomPart);
            await db.updateUser(message.author.id, { snowman_parts: user.snowman_parts });
            
            let replyMsg = `⛄ You found a ${randomPart}!\n\n**Your Progress:**\n`;
            parts.forEach(part => {
                replyMsg += user.snowman_parts.includes(part) ? `✅ ${part}\n` : `❌ ${part}\n`;
            });
            
            if (user.snowman_parts.length === parts.length) {
                const reward = 500;
                const adjustedReward = await applyEconomyMultipliers(reward, 0);
                await db.updateUser(message.author.id, {
                    snowflakes: user.snowflakes + adjustedReward.snowflakes,
                    snowman_parts: []
                });
                replyMsg += `\n🎉 **Snowman Complete!** You earned ${adjustedReward.snowflakes} ❄️!`;
                await updateTree(message.channel, 5);
            }
            
            await message.reply(replyMsg);
        }
        
        else if (command === 'duel') {
            const bet = parseInt(args[0]);
            if (isNaN(bet) || bet < 10) {
                return message.reply('❌ Usage: `!duel <bet>` - Creates an open duel lobby (minimum 10 ❄️)');
            }
            
            if (user.snowflakes < bet) {
                return message.reply(`❌ You don't have enough snowflakes! You have ${user.snowflakes} ❄️, need ${bet} ❄️`);
            }
            
            const lobbyId = `duel_${Date.now()}_${message.author.id}`;
            const lobby = {
                creator: message.author.id,
                bet: bet,
                players: {},
                startTime: Date.now(),
                messageId: null
            };
            
            duelLobbies.set(lobbyId, lobby);
            
            const embed = new EmbedBuilder()
                .setColor('#FF6B6B')
                .setTitle('❄️ Open Duel Lobby!')
                .setDescription(`${message.author.username} created a duel lobby!\n\n**Game:** Snowball ❄️ beats Icicle 🧊, Icicle 🧊 beats Mittens 🧤, Mittens 🧤 beats Snowball ❄️\n\n💰 Entry: ${bet} ❄️\n\n**Choose your weapon to join!**\n\n👥 Waiting for players...`)
                .addFields(
                    { name: '⏱️ Time Limit', value: '60 seconds', inline: true },
                    { name: '👤 Players', value: '0/∞', inline: true }
                )
                .setFooter({ text: 'Duel starts automatically when time expires or host starts it' })
                .setTimestamp();
            
            const row = new ActionRowBuilder()
                .addComponents(
                    new ButtonBuilder()
                        .setCustomId(`duel_join_${lobbyId}_snowball`)
                        .setLabel('❄️ Snowball')
                        .setStyle(ButtonStyle.Primary),
                    new ButtonBuilder()
                        .setCustomId(`duel_join_${lobbyId}_icicle`)
                        .setLabel('🧊 Icicle')
                        .setStyle(ButtonStyle.Primary),
                    new ButtonBuilder()
                        .setCustomId(`duel_join_${lobbyId}_mittens`)
                        .setLabel('🧤 Mittens')
                        .setStyle(ButtonStyle.Primary)
                );
            
            const row2 = new ActionRowBuilder()
                .addComponents(
                    new ButtonBuilder()
                        .setCustomId(`duel_start_${lobbyId}`)
                        .setLabel('🎮 Start Now')
                        .setStyle(ButtonStyle.Success),
                    new ButtonBuilder()
                        .setCustomId(`duel_cancel_${lobbyId}`)
                        .setLabel('❌ Cancel')
                        .setStyle(ButtonStyle.Danger)
                );
            
            const msg = await message.reply({ embeds: [embed], components: [row, row2] });
            lobby.messageId = msg.id;
            
            setTimeout(async () => {
                if (duelLobbies.has(lobbyId)) {
                    await resolveDuel(lobbyId, message.channel);
                }
            }, 60000);
        }
        
        else if (command === 'achievements') {
            const achievements = user.achievements || [];
            
            const allAchievements = [
                { id: 'first_blood', name: 'First Blood', description: 'Land your first snowball hit', reward: 100 },
                { id: 'sharpshooter', name: 'Sharpshooter', description: 'Land 50 snowball hits', reward: 500 },
                { id: 'week_streak', name: 'Week Warrior', description: 'Maintain a 7-day login streak', reward: 300 },
                { id: 'thousandaire', name: 'Thousandaire', description: 'Accumulate 1000 snowflakes', reward: 200 },
                { id: 'tree_lover', name: 'Tree Lover', description: 'Contribute 100 times to the tree', reward: 250 },
            ];
            
            let description = '';
            allAchievements.forEach(ach => {
                const unlocked = achievements.includes(ach.id);
                description += `${unlocked ? '✅' : '❌'} **${ach.name}** - ${ach.description} (${ach.reward} ❄️)\n`;
            });
            
            const embed = new EmbedBuilder()
                .setColor('#FFD700')
                .setTitle('🏆 Your Achievements')
                .setDescription(description)
                .setFooter({ text: `${achievements.length}/${allAchievements.length} achievements unlocked` })
                .setTimestamp();
            
            await message.reply({ embeds: [embed] });
        }
        
        else if (command === 'stats') {
            const targetUser = message.mentions.users.first() || message.author;
            const userData = await db.getUser(targetUser.id);
            
            const hits = userData.snowball_hits || 0;
            const misses = userData.snowball_misses || 0;
            const accuracy = hits + misses > 0 ? Math.round((hits / (hits + misses)) * 100) : 0;
            
            const embed = new EmbedBuilder()
                .setColor('#3498DB')
                .setTitle(`📊 Stats for ${targetUser.username}`)
                .addFields(
                    { name: '❄️ Snowflakes', value: `${userData.snowflakes || 0}`, inline: true },
                    { name: '🍪 Cookies', value: `${userData.cookies || 0}`, inline: true },
                    { name: '🔥 Daily Streak', value: `${userData.daily_streak || 0} days`, inline: true },
                    { name: '🎯 Snowball Hits', value: `${hits}`, inline: true },
                    { name: '❌ Snowball Misses', value: `${misses}`, inline: true },
                    { name: '📈 Accuracy', value: `${accuracy}%`, inline: true },
                    { name: '🎄 Tree Contributions', value: `${userData.tree_contributions || 0}`, inline: true },
                    { name: '💬 Total Chats', value: `${userData.total_chats || 0}`, inline: true },
                    { name: '🏆 Achievements', value: `${(userData.achievements || []).length}`, inline: true }
                )
                .setTimestamp();
            
            await message.reply({ embeds: [embed] });
        }
        
        else if (command === 'catch') {
            const gameState = await db.getGameState();
            if (!gameState.avalancheActive) {
                return message.reply('❌ No avalanche event is active right now!');
            }
            
            if (gameState.avalancheCaught && gameState.avalancheCaught.includes(message.author.id)) {
                return message.reply('❌ You already caught snowflakes from this avalanche!');
            }
            
            const reward = Math.floor(Math.random() * 101) + 50;
            const adjustedReward = await applyEconomyMultipliers(reward, 0);
            
            await db.updateUser(message.author.id, {
                snowflakes: user.snowflakes + adjustedReward.snowflakes
            });
            
            if (!gameState.avalancheCaught) gameState.avalancheCaught = [];
            gameState.avalancheCaught.push(message.author.id);
            await db.updateGameState('main', gameState);
            
            await message.reply(`❄️ You caught ${adjustedReward.snowflakes} ❄️ from the avalanche!`);
        }
        
        else if (command === 'shop') {
            const category = args[0] || 'role';
            if (!['role', 'upgrade', 'decoration'].includes(category)) {
                return message.reply('❌ Invalid category! Use: role, upgrade, or decoration');
            }
            
            const { embed, pageItems, totalPages } = createShopEmbed(category, 0);
            
            const row = new ActionRowBuilder();
            if (totalPages > 1) {
                row.addComponents(
                    new ButtonBuilder()
                        .setCustomId(`shop_prev_${category}_0`)
                        .setLabel('◀️ Previous')
                        .setStyle(ButtonStyle.Secondary)
                        .setDisabled(true),
                    new ButtonBuilder()
                        .setCustomId(`shop_next_${category}_0`)
                        .setLabel('Next ▶️')
                        .setStyle(ButtonStyle.Primary)
                );
            }
            
            pageItems.slice(0, 5).forEach((item, idx) => {
                if (row.components.length < 5) {
                    const currencyEmoji = item.currency === 'cookies' ? '🍪' : '❄️';
                    row.addComponents(
                        new ButtonBuilder()
                            .setCustomId(`buy_item_${item.id}`)
                            .setLabel(`${item.name.substring(0, 20)} (${item.price}${currencyEmoji})`)
                            .setStyle(ButtonStyle.Success)
                    );
                }
            });
            
            const msg = await message.reply({ embeds: [embed], components: row.components.length > 0 ? [row] : [] });
            activeShopSessions.set(message.author.id, { messageId: msg.id, category, page: 0 });
            
            setTimeout(() => activeShopSessions.delete(message.author.id), 300000);
        }
        
        else if (command === 'givesnowflakes') {
            if (!message.member.permissions.has('Administrator')) {
                return message.reply('❌ You need administrator permissions!');
            }
            
            if (!message.mentions.users.size || !args[1]) {
                return message.reply('❌ Usage: `!givesnowflakes @user <amount>`');
            }
            
            const target = message.mentions.users.first();
            const amount = parseInt(args[1]);
            
            if (isNaN(amount) || amount <= 0) {
                return message.reply('❌ Please provide a valid positive amount!');
            }
            
            const targetUser = await db.getUser(target.id);
            await db.updateUser(target.id, { snowflakes: targetUser.snowflakes + amount });
            await db.logAdminAction(message.author.id, 'give_snowflakes', target.id, { amount });
            
            await message.reply(`✅ Gave **${amount} ❄️** to ${target.username}!`);
        }
        
        else if (command === 'givecookies') {
            if (!message.member.permissions.has('Administrator')) {
                return message.reply('❌ You need administrator permissions!');
            }
            
            if (!message.mentions.users.size || !args[1]) {
                return message.reply('❌ Usage: `!givecookies @user <amount>`');
            }
            
            const target = message.mentions.users.first();
            const amount = parseInt(args[1]);
            
            if (isNaN(amount) || amount <= 0) {
                return message.reply('❌ Please provide a valid positive amount!');
            }
            
            const targetUser = await db.getUser(target.id);
            await db.updateUser(target.id, { cookies: targetUser.cookies + amount });
            await db.logAdminAction(message.author.id, 'give_cookies', target.id, { amount });
            
            await message.reply(`✅ Gave **${amount} 🍪** to ${target.username}!`);
        }
        
        else if (command === 'data') {
            if (!message.member.permissions.has('Administrator')) {
                return message.reply('❌ You need administrator permissions!');
            }
            
            const allUsers = await db.getAllUsers();
            const totalSnowflakes = allUsers.reduce((sum, u) => sum + (u.snowflakes || 0), 0);
            const totalCookies = allUsers.reduce((sum, u) => sum + (u.cookies || 0), 0);
            const topSnowflakes = allUsers.sort((a, b) => (b.snowflakes || 0) - (a.snowflakes || 0)).slice(0, 5);
            const topCookies = allUsers.sort((a, b) => (b.cookies || 0) - (a.cookies || 0)).slice(0, 5);
            
            let topSfText = '';
            for (let i = 0; i < topSnowflakes.length; i++) {
                try {
                    const u = await client.users.fetch(topSnowflakes[i].user_id);
                    topSfText += `${i+1}. ${u.username} - ${topSnowflakes[i].snowflakes} ❄️\n`;
                } catch(e) {}
            }
            
            let topCkText = '';
            for (let i = 0; i < topCookies.length; i++) {
                try {
                    const u = await client.users.fetch(topCookies[i].user_id);
                    topCkText += `${i+1}. ${u.username} - ${topCookies[i].cookies} 🍪\n`;
                } catch(e) {}
            }
            
            const embed = new EmbedBuilder()
                .setColor('#3498DB')
                .setTitle('📊 Server Database Statistics')
                .addFields(
                    { name: '👥 Total Users', value: `${allUsers.length}`, inline: true },
                    { name: '❄️ Total Snowflakes', value: `${totalSnowflakes}`, inline: true },
                    { name: '🍪 Total Cookies', value: `${totalCookies}`, inline: true },
                    { name: '🏆 Top Snowflakes', value: topSfText || 'None', inline: false },
                    { name: '🍪 Top Cookies', value: topCkText || 'None', inline: false }
                )
                .setTimestamp();
            
            await message.reply({ embeds: [embed] });
        }
        
        else if (command === 'resetserver') {
            if (!message.member.permissions.has('Administrator')) {
                return message.reply('❌ You need administrator permissions!');
            }
            
            const embed = new EmbedBuilder()
                .setColor('#FF0000')
                .setTitle('⚠️ RESET ENTIRE SERVER DATA?')
                .setDescription('This will DELETE ALL user data! This action cannot be undone!\n\nClick Confirm to proceed.')
                .setTimestamp();
            
            const row = new ActionRowBuilder()
                .addComponents(
                    new ButtonBuilder()
                        .setCustomId(`resetserver_confirm_${message.author.id}`)
                        .setLabel('✅ Confirm Reset')
                        .setStyle(ButtonStyle.Danger),
                    new ButtonBuilder()
                        .setCustomId(`resetserver_cancel_${message.author.id}`)
                        .setLabel('❌ Cancel')
                        .setStyle(ButtonStyle.Secondary)
                );
            
            await message.reply({ embeds: [embed], components: [row] });
        }
        
        else if (command === 'reset') {
            if (!message.member.permissions.has('Administrator')) {
                return message.reply('❌ You need administrator permissions!');
            }
            
            if (!message.mentions.users.size) {
                return message.reply('❌ Usage: `!reset @user`');
            }
            
            const target = message.mentions.users.first();
            
            const embed = new EmbedBuilder()
                .setColor('#FF6B6B')
                .setTitle('⚠️ Reset User Data?')
                .setDescription(`This will reset all data for ${target.username}!\n\nClick Confirm to proceed.`)
                .setTimestamp();
            
            const row = new ActionRowBuilder()
                .addComponents(
                    new ButtonBuilder()
                        .setCustomId(`resetuser_confirm_${message.author.id}_${target.id}`)
                        .setLabel('✅ Confirm')
                        .setStyle(ButtonStyle.Danger),
                    new ButtonBuilder()
                        .setCustomId(`resetuser_cancel_${message.author.id}`)
                        .setLabel('❌ Cancel')
                        .setStyle(ButtonStyle.Secondary)
                );
            
            await message.reply({ embeds: [embed], components: [row] });
        }
        
        else if (command === 'sendgift') {
            if (!message.mentions.users.size || !args[1]) {
                return message.reply('❌ Usage: `!sendgift @user <amount> [message]`');
            }
            
            const now = Date.now();
            const cooldown = 43200000;
            
            if (user.last_sendgift && now - user.last_sendgift < cooldown) {
                const timeLeft = cooldown - (now - user.last_sendgift);
                const hoursLeft = Math.floor(timeLeft / 3600000);
                return message.reply(`⏰ Cooldown! Come back in ${hoursLeft} hours.`);
            }
            
            const recipient = message.mentions.users.first();
            const amount = parseInt(args[1]);
            const giftMessage = args.slice(2).join(' ').substring(0, 100);
            
            if (recipient.id === message.author.id) {
                return message.reply('❌ You cannot send gifts to yourself!');
            }
            
            if (isNaN(amount) || amount <= 0 || amount > user.snowflakes) {
                return message.reply('❌ Invalid amount or insufficient snowflakes!');
            }
            
            const recipientUser = await db.getUser(recipient.id);
            
            await db.updateUser(message.author.id, {
                snowflakes: user.snowflakes - amount,
                last_sendgift: now
            });
            
            await db.updateUser(recipient.id, {
                snowflakes: recipientUser.snowflakes + amount
            });
            
            const questProgress = user.quest_progress || {};
            questProgress.gifts_sent = (questProgress.gifts_sent || 0) + 1;
            await db.updateUser(message.author.id, { quest_progress: questProgress });
            
            await db.logGift(message.author.id, recipient.id, amount, 'snowflakes');
            
            const embed = new EmbedBuilder()
                .setColor('#FFD700')
                .setTitle('🎁 Gift Sent!')
                .setDescription(`${message.author.username} sent **${amount} ❄️** to ${recipient.username}!`)
                .addFields({ name: '💌 Message', value: giftMessage || 'No message included' })
                .setTimestamp();
            
            await message.reply({ embeds: [embed] });
            
            try {
                const dmEmbed = new EmbedBuilder()
                    .setColor('#FFD700')
                    .setTitle('🎁 You Received a Gift!')
                    .setDescription(`${message.author.username} sent you **${amount} ❄️**!`)
                    .addFields({ name: '💌 Message', value: giftMessage || 'No message included' })
                    .setTimestamp();
                
                await recipient.send({ embeds: [dmEmbed] });
            } catch(e) {}
        }
        
        else if (command === 'deliver') {
            const now = Date.now();
            const cooldown = 7200000;
            
            if (user.last_deliver && now - user.last_deliver < cooldown) {
                const timeLeft = cooldown - (now - user.last_deliver);
                const minutesLeft = Math.floor(timeLeft / 60000);
                return message.reply(`⏰ Delivery cooldown! Come back in ${minutesLeft} minutes.`);
            }
            
            const allUsers = await db.getAllUsers();
            const eligibleUsers = allUsers.filter(u => u.user_id !== message.author.id);
            
            if (eligibleUsers.length === 0) {
                return message.reply('❌ No eligible users for delivery!');
            }
            
            const randomUser = eligibleUsers[Math.floor(Math.random() * eligibleUsers.length)];
            
            try {
                const target = await client.users.fetch(randomUser.user_id);
                const deliveryAmount = Math.floor(Math.random() * 51) + 50;
                const reward = Math.floor(Math.random() * 101) + 100;
                const cookieReward = Math.floor(Math.random() * 21) + 10;
                
                await db.updateUser(randomUser.user_id, {
                    snowflakes: randomUser.snowflakes + deliveryAmount
                });
                
                await db.updateUser(message.author.id, {
                    snowflakes: user.snowflakes + reward,
                    cookies: user.cookies + cookieReward,
                    last_deliver: now
                });
                
                const embed = new EmbedBuilder()
                    .setColor('#00FF00')
                    .setTitle('📬 Delivery Complete!')
                    .setDescription(`You delivered **${deliveryAmount} ❄️** to ${target.username}!\n\n**Your Reward:**\n+${reward} ❄️\n+${cookieReward} 🍪`)
                    .setTimestamp();
                
                await message.reply({ embeds: [embed] });
            } catch(e) {
                return message.reply('❌ Could not complete delivery!');
            }
        }
        
        else if (command === 'lyricguess') {
            const now = Date.now();
            const cooldown = 900000;
            
            if (user.last_lyricguess && now - user.last_lyricguess < cooldown) {
                const timeLeft = cooldown - (now - user.last_lyricguess);
                const minutesLeft = Math.floor(timeLeft / 60000);
                return message.reply(`⏰ Lyric game cooldown! Come back in ${minutesLeft} minutes.`);
            }
            
            const lyric = christmasLyrics[Math.floor(Math.random() * christmasLyrics.length)];
            
            const embed = new EmbedBuilder()
                .setColor('#FF69B4')
                .setTitle('🎵 Christmas Lyric Challenge!')
                .setDescription(`Complete this lyric from **${lyric.song}**:\n\n"${lyric.lyric}..."\n\nReply with the next word(s) within 30 seconds!\nReward: ${lyric.reward} ❄️`)
                .setTimestamp();
            
            await message.reply({ embeds: [embed] });
            
            const filter = m => m.author.id === message.author.id;
            const collector = message.channel.createMessageCollector({ filter, time: 30000, max: 1 });
            
            collector.on('collect', async m => {
                if (m.content.toLowerCase().includes(lyric.answer.toLowerCase())) {
                    const adjustedReward = await applyEconomyMultipliers(lyric.reward, 0);
                    await db.updateUser(message.author.id, {
                        snowflakes: user.snowflakes + adjustedReward.snowflakes,
                        last_lyricguess: now
                    });
                    await m.reply(`✅ Correct! You earned ${adjustedReward.snowflakes} ❄️!`);
                } else {
                    await m.reply(`❌ Wrong! The answer was: **${lyric.answer}**`);
                }
            });
            
            collector.on('end', collected => {
                if (collected.size === 0) {
                    message.channel.send(`⏰ Time's up! The answer was: **${lyric.answer}**`);
                }
            });
        }
        
        else if (command === 'countdown') {
            const now = new Date();
            const christmas = new Date(now.getFullYear(), 11, 25);
            if (now > christmas) {
                christmas.setFullYear(christmas.getFullYear() + 1);
            }
            
            const diff = christmas - now;
            const days = Math.floor(diff / (1000 * 60 * 60 * 24));
            const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
            const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
            
            const facts = [
                'Santa has been delivering presents for over 1,700 years!',
                'The tradition of Christmas trees started in Germany.',
                'Jingle Bells was originally a Thanksgiving song!',
                'Santa Claus lives at the North Pole.',
                'Rudolph was created for a department store promotion.',
                'The first artificial Christmas tree was made in Germany from goose feathers!',
            ];
            
            const randomFact = facts[Math.floor(Math.random() * facts.length)];
            
            const embed = new EmbedBuilder()
                .setColor('#FF0000')
                .setTitle('🎄 Christmas Countdown! 🎅')
                .setDescription(`**${days} days, ${hours} hours, ${minutes} minutes** until Christmas!\n\n🎁 **Fun Fact:**\n${randomFact}`)
                .setTimestamp();
            
            await message.reply({ embeds: [embed] });
        }
        
        else if (command === 'sell') {
            const foundItems = user.found_items || [];
            
            if (foundItems.length === 0) {
                return message.reply('❌ You have no items to sell! Chat more to find items.');
            }
            
            const groupedItems = {};
            foundItems.forEach(item => {
                if (!groupedItems[item.id]) {
                    groupedItems[item.id] = { ...item, count: 0 };
                }
                groupedItems[item.id].count++;
            });
            
            let description = '**Your Items:**\n\n';
            Object.values(groupedItems).forEach(item => {
                description += `${item.name} x${item.count} - ${item.sellPrice} ❄️ each\n`;
            });
            
            const embed = new EmbedBuilder()
                .setColor('#FFD700')
                .setTitle('💰 Sell Items')
                .setDescription(description + '\n\nClick a button to sell ALL of that item type:')
                .setTimestamp();
            
            const row = new ActionRowBuilder();
            const itemTypes = Object.keys(groupedItems).slice(0, 5);
            itemTypes.forEach(itemId => {
                const item = groupedItems[itemId];
                row.addComponents(
                    new ButtonBuilder()
                        .setCustomId(`sell_item_${itemId}`)
                        .setLabel(`${item.name} (${item.count}x)`)
                        .setStyle(ButtonStyle.Success)
                );
            });
            
            await message.reply({ embeds: [embed], components: [row] });
        }
        
        else if (command === 'inventory' || command === 'inv') {
            const foundItems = user.found_items || [];
            const upgrades = user.upgrades || [];
            
            const groupedItems = {};
            foundItems.forEach(item => {
                if (!groupedItems[item.id]) {
                    groupedItems[item.id] = { ...item, count: 0 };
                }
                groupedItems[item.id].count++;
            });
            
            let itemsText = '';
            Object.values(groupedItems).forEach(item => {
                itemsText += `${item.name} x${item.count}\n`;
            });
            
            let upgradesText = '';
            upgrades.forEach(upId => {
                const upgrade = shopItems.find(i => i.id === upId);
                if (upgrade) {
                    upgradesText += `${upgrade.name}\n`;
                }
            });
            
            const embed = new EmbedBuilder()
                .setColor('#9B59B6')
                .setTitle(`🎒 ${message.author.username}'s Inventory`)
                .addFields(
                    { name: '📦 Found Items', value: itemsText || 'None', inline: false },
                    { name: '⬆️ Upgrades', value: upgradesText || 'None', inline: false }
                )
                .setFooter({ text: 'Use !sell to sell found items' })
                .setTimestamp();
            
            await message.reply({ embeds: [embed] });
        }
        
        else if (command === 'missions' || command === 'challenges') {
            const activeMissions = user.active_missions || [];
            const completedMissions = user.missions_completed || [];
            
            let description = '**Available Missions:**\n\n';
            
            missions.forEach(mission => {
                const progress = checkMissionProgress(user, mission);
                const isCompleted = completedMissions.includes(mission.id) && !mission.repeatable;
                
                if (!isCompleted) {
                    const progressBar = `[${progress.progress}/${progress.required}]`;
                    const status = progress.completed ? '✅' : '⏳';
                    description += `${status} **${mission.name}**\n${mission.description} ${progressBar}\n💰 Reward: ${mission.reward.snowflakes} ❄️ + ${mission.reward.cookies} 🍪\n\n`;
                }
            });
            
            const embed = new EmbedBuilder()
                .setColor('#3498DB')
                .setTitle('🎯 Festive Missions & Challenges')
                .setDescription(description)
                .setFooter({ text: 'Complete missions to claim rewards!' })
                .setTimestamp();
            
            const row = new ActionRowBuilder()
                .addComponents(
                    new ButtonBuilder()
                        .setCustomId('claim_missions')
                        .setLabel('🎁 Claim Completed Missions')
                        .setStyle(ButtonStyle.Success)
                );
            
            await message.reply({ embeds: [embed], components: [row] });
        }
        
        else if (command === 'auction') {
            if (!message.member.permissions.has('Administrator')) {
                return message.reply('❌ You need administrator permissions!');
            }
            
            if (!args[0] || !args[1]) {
                return message.reply('❌ Usage: `!auction <@role or role_id> <duration_minutes>`');
            }
            
            const roleId = args[0].replace(/[<@&>]/g, '');
            const role = message.guild.roles.cache.get(roleId);
            const duration = parseInt(args[1]);
            
            if (!role) {
                return message.reply('❌ Invalid role!');
            }
            
            if (isNaN(duration) || duration < 1 || duration > 1440) {
                return message.reply('❌ Duration must be between 1 and 1440 minutes!');
            }
            
            const gameState = await db.getGameState();
            gameState.activeAuction = {
                roleId: roleId,
                roleName: role.name,
                endTime: Date.now() + (duration * 60000),
                highestBid: 0,
                highestBidder: null,
                bids: []
            };
            await db.updateGameState('main', gameState);
            
            const embed = new EmbedBuilder()
                .setColor('#FFD700')
                .setTitle('🔨 New Auction Started!')
                .setDescription(`**Role:** ${role.name}\n**Duration:** ${duration} minutes\n**Starting Bid:** 100 ❄️\n\nUse \`!bid <amount>\` to place your bid!`)
                .setTimestamp();
            
            await message.reply({ embeds: [embed] });
            
            setTimeout(async () => {
                const gs = await db.getGameState();
                if (gs.activeAuction && gs.activeAuction.roleId === roleId) {
                    if (gs.activeAuction.highestBidder) {
                        try {
                            const winner = await message.guild.members.fetch(gs.activeAuction.highestBidder);
                            await winner.roles.add(role);
                            
                            const winEmbed = new EmbedBuilder()
                                .setColor('#00FF00')
                                .setTitle('🎉 Auction Ended!')
                                .setDescription(`**Winner:** <@${gs.activeAuction.highestBidder}>\n**Role:** ${role.name}\n**Winning Bid:** ${gs.activeAuction.highestBid} ❄️`)
                                .setTimestamp();
                            
                            await message.channel.send({ embeds: [winEmbed] });
                        } catch(e) {}
                    } else {
                        await message.channel.send('🔨 Auction ended with no bids.');
                    }
                    gs.activeAuction = null;
                    await db.updateGameState('main', gs);
                }
            }, duration * 60000);
        }
        
        else if (command === 'bid') {
            const gameState = await db.getGameState();
            
            if (!gameState.activeAuction) {
                return message.reply('❌ No active auction right now!');
            }
            
            if (Date.now() > gameState.activeAuction.endTime) {
                return message.reply('❌ This auction has ended!');
            }
            
            const bidAmount = parseInt(args[0]);
            
            if (isNaN(bidAmount) || bidAmount <= gameState.activeAuction.highestBid) {
                return message.reply(`❌ Bid must be higher than current bid of ${gameState.activeAuction.highestBid} ❄️!`);
            }
            
            if (bidAmount > user.snowflakes) {
                return message.reply('❌ You don\'t have enough snowflakes!');
            }
            
            if (gameState.activeAuction.highestBidder) {
                const previousBidder = await db.getUser(gameState.activeAuction.highestBidder);
                await db.updateUser(gameState.activeAuction.highestBidder, {
                    snowflakes: previousBidder.snowflakes + gameState.activeAuction.highestBid
                });
            }
            
            await db.updateUser(message.author.id, {
                snowflakes: user.snowflakes - bidAmount
            });
            
            gameState.activeAuction.highestBid = bidAmount;
            gameState.activeAuction.highestBidder = message.author.id;
            gameState.activeAuction.bids.push({ userId: message.author.id, amount: bidAmount, time: Date.now() });
            await db.updateGameState('main', gameState);
            
            const timeLeft = Math.floor((gameState.activeAuction.endTime - Date.now()) / 60000);
            
            const embed = new EmbedBuilder()
                .setColor('#FFD700')
                .setTitle('🔨 New Bid Placed!')
                .setDescription(`**Bidder:** ${message.author.username}\n**Bid:** ${bidAmount} ❄️\n**Time Remaining:** ${timeLeft} minutes`)
                .setTimestamp();
            
            await message.reply({ embeds: [embed] });
        }
        
        else if (command === 'advent') {
            const now = new Date();
            const today = now.getDate();
            const month = now.getMonth();
            
            if (month !== 11 || today > 25) {
                return message.reply('❌ Advent calendar is only available in December (1st-25th)!');
            }
            
            const lastClaim = user.last_advent_claim || 0;
            const lastClaimDate = new Date(lastClaim).getDate();
            
            if (lastClaimDate === today && Date.now() - lastClaim < 86400000) {
                return message.reply('❌ You already claimed today\'s advent reward! Come back tomorrow!');
            }
            
            const baseReward = 50 + (today * 10);
            const cookieReward = 10 + (today * 2);
            const adjustedReward = await applyEconomyMultipliers(baseReward, cookieReward);
            
            await db.updateUser(message.author.id, {
                snowflakes: user.snowflakes + adjustedReward.snowflakes,
                cookies: user.cookies + adjustedReward.cookies,
                last_advent_claim: Date.now()
            });
            
            const embed = new EmbedBuilder()
                .setColor('#FF0000')
                .setTitle(`🎄 Advent Calendar - Day ${today}`)
                .setDescription(`**Daily Reward:**\n+${adjustedReward.snowflakes} ❄️\n+${adjustedReward.cookies} 🍪\n\nCome back tomorrow for Day ${today + 1}!`)
                .setTimestamp();
            
            await message.reply({ embeds: [embed] });
        }
        
        else if (command === 'gingerbread') {
            const now = Date.now();
            const cooldown = 3600000;
            
            if (user.last_gingerbread && now - user.last_gingerbread < cooldown) {
                const timeLeft = cooldown - (now - user.last_gingerbread);
                const minutesLeft = Math.floor(timeLeft / 60000);
                return message.reply(`⏰ Gingerbread building cooldown! Come back in ${minutesLeft} minutes.`);
            }
            
            const parts = ['walls', 'roof', 'door', 'windows', 'candy', 'frosting'];
            const successRate = 0.7;
            const builtParts = [];
            
            parts.forEach(part => {
                if (Math.random() < successRate) {
                    builtParts.push(part);
                }
            });
            
            const reward = builtParts.length * 30;
            const cookieReward = builtParts.length * 5;
            const adjustedReward = await applyEconomyMultipliers(reward, cookieReward);
            
            await db.updateUser(message.author.id, {
                snowflakes: user.snowflakes + adjustedReward.snowflakes,
                cookies: user.cookies + adjustedReward.cookies,
                last_gingerbread: now
            });
            
            const embed = new EmbedBuilder()
                .setColor('#8B4513')
                .setTitle('🏠 Gingerbread House Building!')
                .setDescription(`You built ${builtParts.length}/${parts.length} parts!\n\n**Parts Built:** ${builtParts.join(', ')}\n\n**Reward:** +${adjustedReward.snowflakes} ❄️ +${adjustedReward.cookies} 🍪`)
                .setTimestamp();
            
            await message.reply({ embeds: [embed] });
        }
        
        else if (command === 'icefishing') {
            const now = Date.now();
            const cooldown = 1800000;
            
            if (user.last_icefishing && now - user.last_icefishing < cooldown) {
                const timeLeft = cooldown - (now - user.last_icefishing);
                const minutesLeft = Math.floor(timeLeft / 60000);
                return message.reply(`⏰ Ice fishing cooldown! Come back in ${minutesLeft} minutes.`);
            }
            
            const catches = ['🐟 Small Fish', '🐠 Medium Fish', '🐡 Rare Fish', '🦈 Shark!', '❄️ Frozen Treasure', '🎁 Mystery Box'];
            const rewards = [30, 60, 120, 250, 150, 200];
            const catchIndex = Math.random() < 0.6 ? Math.floor(Math.random() * 3) : Math.floor(Math.random() * catches.length);
            
            const caught = catches[catchIndex];
            const reward = rewards[catchIndex];
            const adjustedReward = await applyEconomyMultipliers(reward, Math.floor(reward / 5));
            
            await db.updateUser(message.author.id, {
                snowflakes: user.snowflakes + adjustedReward.snowflakes,
                cookies: user.cookies + adjustedReward.cookies,
                last_icefishing: now
            });
            
            const embed = new EmbedBuilder()
                .setColor('#87CEEB')
                .setTitle('🎣 Ice Fishing!')
                .setDescription(`You caught: **${caught}**!\n\n**Reward:** +${adjustedReward.snowflakes} ❄️ +${adjustedReward.cookies} 🍪`)
                .setTimestamp();
            
            await message.reply({ embeds: [embed] });
        }
        
        else if (command === 'santahat') {
            const now = Date.now();
            const cooldown = 600000;
            
            if (user.last_santahat && now - user.last_santahat < cooldown) {
                const timeLeft = cooldown - (now - user.last_santahat);
                const minutesLeft = Math.floor(timeLeft / 60000);
                return message.reply(`⏰ Santa hat cooldown! Come back in ${minutesLeft} minutes.`);
            }
            
            if (!message.mentions.users.size) {
                return message.reply('❌ Mention someone to throw a santa hat at! Usage: `!santahat @user`');
            }
            
            const target = message.mentions.users.first();
            
            if (target.id === message.author.id) {
                return message.reply('❌ You can\'t throw a santa hat at yourself!');
            }
            
            const hitChance = 0.75;
            const hit = Math.random() < hitChance;
            
            if (hit) {
                const reward = Math.floor(Math.random() * 41) + 30;
                const adjustedReward = await applyEconomyMultipliers(reward, 0);
                
                await db.updateUser(message.author.id, {
                    snowflakes: user.snowflakes + adjustedReward.snowflakes,
                    last_santahat: now
                });
                
                await message.reply(`🎅 You threw a santa hat at ${target.username} and it landed perfectly! +${adjustedReward.snowflakes} ❄️`);
            } else {
                await message.reply(`🎅 You threw a santa hat at ${target.username} but missed!`);
            }
        }
        
        else if (command === 'wreath') {
            const now = Date.now();
            const cooldown = 3600000;
            
            if (user.last_wreath && now - user.last_wreath < cooldown) {
                const timeLeft = cooldown - (now - user.last_wreath);
                const minutesLeft = Math.floor(timeLeft / 60000);
                return message.reply(`⏰ Wreath decorating cooldown! Come back in ${minutesLeft} minutes.`);
            }
            
            const decorations = ['🔴 Red Berries', '🎀 Ribbon', '🔔 Bells', '🌟 Star', '❄️ Snowflakes', '🍬 Candy Canes'];
            const numDecorations = Math.floor(Math.random() * 4) + 2;
            const chosen = [];
            
            for (let i = 0; i < numDecorations; i++) {
                chosen.push(decorations[Math.floor(Math.random() * decorations.length)]);
            }
            
            const reward = numDecorations * 25;
            const cookieReward = numDecorations * 4;
            const adjustedReward = await applyEconomyMultipliers(reward, cookieReward);
            
            await db.updateUser(message.author.id, {
                snowflakes: user.snowflakes + adjustedReward.snowflakes,
                cookies: user.cookies + adjustedReward.cookies,
                last_wreath: now
            });
            
            const embed = new EmbedBuilder()
                .setColor('#228B22')
                .setTitle('🌿 Wreath Decorating!')
                .setDescription(`You decorated a wreath with:\n${chosen.join(', ')}\n\n**Reward:** +${adjustedReward.snowflakes} ❄️ +${adjustedReward.cookies} 🍪`)
                .setTimestamp();
            
            await message.reply({ embeds: [embed] });
        }
        
        else if (command === 'lights') {
            const now = Date.now();
            const cooldown = 1200000;
            
            if (user.last_lights && now - user.last_lights < cooldown) {
                const timeLeft = cooldown - (now - user.last_lights);
                const minutesLeft = Math.floor(timeLeft / 60000);
                return message.reply(`⏰ Lights game cooldown! Come back in ${minutesLeft} minutes.`);
            }
            
            const colors = ['🔴', '🟢', '🔵', '🟡', '🟣'];
            const pattern = [];
            const length = Math.floor(Math.random() * 3) + 3;
            
            for (let i = 0; i < length; i++) {
                pattern.push(colors[Math.floor(Math.random() * colors.length)]);
            }
            
            const reward = length * 20;
            const cookieReward = length * 3;
            const adjustedReward = await applyEconomyMultipliers(reward, cookieReward);
            
            await db.updateUser(message.author.id, {
                snowflakes: user.snowflakes + adjustedReward.snowflakes,
                cookies: user.cookies + adjustedReward.cookies,
                last_lights: now
            });
            
            const embed = new EmbedBuilder()
                .setColor('#FFD700')
                .setTitle('💡 Christmas Lights!')
                .setDescription(`You created a beautiful light pattern:\n\n${pattern.join(' ')}\n\n**Reward:** +${adjustedReward.snowflakes} ❄️ +${adjustedReward.cookies} 🍪`)
                .setTimestamp();
            
            await message.reply({ embeds: [embed] });
        }
        
        else if (command === 'reindeer') {
            const now = Date.now();
            const cooldown = 1800000;
            
            if (user.last_reindeer && now - user.last_reindeer < cooldown) {
                const timeLeft = cooldown - (now - user.last_reindeer);
                const minutesLeft = Math.floor(timeLeft / 60000);
                return message.reply(`⏰ Reindeer racing cooldown! Come back in ${minutesLeft} minutes.`);
            }
            
            const reindeer = ['Dasher', 'Dancer', 'Prancer', 'Vixen', 'Comet', 'Cupid', 'Donner', 'Blitzen', 'Rudolph'];
            const yourReindeer = reindeer[Math.floor(Math.random() * reindeer.length)];
            const position = Math.floor(Math.random() * 9) + 1;
            
            const rewards = [200, 150, 120, 100, 80, 60, 50, 40, 30];
            const reward = rewards[position - 1];
            const adjustedReward = await applyEconomyMultipliers(reward, Math.floor(reward / 4));
            
            await db.updateUser(message.author.id, {
                snowflakes: user.snowflakes + adjustedReward.snowflakes,
                cookies: user.cookies + adjustedReward.cookies,
                last_reindeer: now
            });
            
            const medal = position <= 3 ? ['🥇', '🥈', '🥉'][position - 1] : `#${position}`;
            
            const embed = new EmbedBuilder()
                .setColor('#8B4513')
                .setTitle('🦌 Reindeer Racing!')
                .setDescription(`Your reindeer **${yourReindeer}** finished in **${medal}** place!\n\n**Reward:** +${adjustedReward.snowflakes} ❄️ +${adjustedReward.cookies} 🍪`)
                .setTimestamp();
            
            await message.reply({ embeds: [embed] });
        }
        
        else if (command === 'ornament') {
            const now = Date.now();
            const cooldown = 900000;
            
            if (user.last_ornament && now - user.last_ornament < cooldown) {
                const timeLeft = cooldown - (now - user.last_ornament);
                const minutesLeft = Math.floor(timeLeft / 60000);
                return message.reply(`⏰ Ornament collecting cooldown! Come back in ${minutesLeft} minutes.`);
            }
            
            const ornaments = ['🔴 Red Ball', '🟢 Green Ball', '🔵 Blue Ball', '🟡 Gold Ball', '⭐ Star', '❄️ Snowflake', '🔔 Bell'];
            const found = ornaments[Math.floor(Math.random() * ornaments.length)];
            
            const reward = Math.floor(Math.random() * 61) + 40;
            const cookieReward = Math.floor(Math.random() * 11) + 5;
            const adjustedReward = await applyEconomyMultipliers(reward, cookieReward);
            
            await db.updateUser(message.author.id, {
                snowflakes: user.snowflakes + adjustedReward.snowflakes,
                cookies: user.cookies + adjustedReward.cookies,
                last_ornament: now
            });
            
            const embed = new EmbedBuilder()
                .setColor('#FFD700')
                .setTitle('🎄 Ornament Collecting!')
                .setDescription(`You found: **${found}**\n\n**Reward:** +${adjustedReward.snowflakes} ❄️ +${adjustedReward.cookies} 🍪`)
                .setTimestamp();
            
            await message.reply({ embeds: [embed] });
        }
        
        else if (command === 'stockings') {
            const now = Date.now();
            const cooldown = 2400000;
            
            if (user.last_stockings && now - user.last_stockings < cooldown) {
                const timeLeft = cooldown - (now - user.last_stockings);
                const minutesLeft = Math.floor(timeLeft / 60000);
                return message.reply(`⏰ Stocking filling cooldown! Come back in ${minutesLeft} minutes.`);
            }
            
            const items = ['candy', 'toy', 'coal', 'gift', 'cookie'];
            const filled = [];
            const numItems = Math.floor(Math.random() * 4) + 2;
            
            for (let i = 0; i < numItems; i++) {
                filled.push(items[Math.floor(Math.random() * items.length)]);
            }
            
            const hasCoal = filled.includes('coal');
            const reward = hasCoal ? numItems * 10 : numItems * 30;
            const cookieReward = hasCoal ? numItems * 2 : numItems * 5;
            const adjustedReward = await applyEconomyMultipliers(reward, cookieReward);
            
            await db.updateUser(message.author.id, {
                snowflakes: user.snowflakes + adjustedReward.snowflakes,
                cookies: user.cookies + adjustedReward.cookies,
                last_stockings: now
            });
            
            const embed = new EmbedBuilder()
                .setColor(hasCoal ? '#000000' : '#FF0000')
                .setTitle('🧦 Stocking Filling!')
                .setDescription(`You filled your stocking with:\n${filled.join(', ')}\n\n${hasCoal ? '⚫ Oh no, coal! Reduced rewards!' : '✨ All good items!'}\n\n**Reward:** +${adjustedReward.snowflakes} ❄️ +${adjustedReward.cookies} 🍪`)
                .setTimestamp();
            
            await message.reply({ embeds: [embed] });
        }
        
        else if (command === 'chimney') {
            const now = Date.now();
            const cooldown = 1800000;
            
            if (user.last_chimney && now - user.last_chimney < cooldown) {
                const timeLeft = cooldown - (now - user.last_chimney);
                const minutesLeft = Math.floor(timeLeft / 60000);
                return message.reply(`⏰ Chimney challenge cooldown! Come back in ${minutesLeft} minutes.`);
            }
            
            const success = Math.random() < 0.7;
            
            if (success) {
                const reward = Math.floor(Math.random() * 101) + 80;
                const cookieReward = Math.floor(Math.random() * 21) + 15;
                const adjustedReward = await applyEconomyMultipliers(reward, cookieReward);
                
                await db.updateUser(message.author.id, {
                    snowflakes: user.snowflakes + adjustedReward.snowflakes,
                    cookies: user.cookies + adjustedReward.cookies,
                    last_chimney: now
                });
                
                await message.reply(`🏠 You successfully climbed down the chimney like Santa! +${adjustedReward.snowflakes} ❄️ +${adjustedReward.cookies} 🍪`);
            } else {
                await db.updateUser(message.author.id, { last_chimney: now });
                await message.reply('🏠 You got stuck in the chimney! Better luck next time!');
            }
        }
        
        else if (command === 'workshop') {
            const now = Date.now();
            const cooldown = 3600000;
            
            if (user.last_workshop && now - user.last_workshop < cooldown) {
                const timeLeft = cooldown - (now - user.last_workshop);
                const minutesLeft = Math.floor(timeLeft / 60000);
                return message.reply(`⏰ Workshop visit cooldown! Come back in ${minutesLeft} minutes.`);
            }
            
            const activities = [
                { name: 'Made toys', reward: 80, cookieReward: 15 },
                { name: 'Wrapped presents', reward: 70, cookieReward: 12 },
                { name: 'Fed reindeer', reward: 60, cookieReward: 10 },
                { name: 'Sorted mail', reward: 50, cookieReward: 8 },
                { name: 'Tested toys', reward: 90, cookieReward: 18 }
            ];
            
            const activity = activities[Math.floor(Math.random() * activities.length)];
            const adjustedReward = await applyEconomyMultipliers(activity.reward, activity.cookieReward);
            
            await db.updateUser(message.author.id, {
                snowflakes: user.snowflakes + adjustedReward.snowflakes,
                cookies: user.cookies + adjustedReward.cookies,
                last_workshop: now
            });
            
            const embed = new EmbedBuilder()
                .setColor('#FF0000')
                .setTitle('🏭 Santa\'s Workshop!')
                .setDescription(`You visited the workshop and:\n**${activity.name}**\n\n**Reward:** +${adjustedReward.snowflakes} ❄️ +${adjustedReward.cookies} 🍪`)
                .setTimestamp();
            
            await message.reply({ embeds: [embed] });
        }
        
        else if (command === 'elves') {
            const now = Date.now();
            const cooldown = 1200000;
            
            if (user.last_elves && now - user.last_elves < cooldown) {
                const timeLeft = cooldown - (now - user.last_elves);
                const minutesLeft = Math.floor(timeLeft / 60000);
                return message.reply(`⏰ Elf minigames cooldown! Come back in ${minutesLeft} minutes.`);
            }
            
            const games = ['hide and seek', 'snowball fight', 'toy building race', 'cookie decorating', 'present wrapping contest'];
            const game = games[Math.floor(Math.random() * games.length)];
            const won = Math.random() < 0.65;
            
            if (won) {
                const reward = Math.floor(Math.random() * 71) + 50;
                const cookieReward = Math.floor(Math.random() * 16) + 10;
                const adjustedReward = await applyEconomyMultipliers(reward, cookieReward);
                
                await db.updateUser(message.author.id, {
                    snowflakes: user.snowflakes + adjustedReward.snowflakes,
                    cookies: user.cookies + adjustedReward.cookies,
                    last_elves: now
                });
                
                await message.reply(`🧝 You won the elf ${game}! +${adjustedReward.snowflakes} ❄️ +${adjustedReward.cookies} 🍪`);
            } else {
                await db.updateUser(message.author.id, { last_elves: now });
                await message.reply(`🧝 You lost the elf ${game}, but had fun anyway!`);
            }
        }
        
        else if (command === 'cookies' || command === 'bakecookies') {
            const now = Date.now();
            const cooldown = 1800000;
            
            if (user.last_cookies_game && now - user.last_cookies_game < cooldown) {
                const timeLeft = cooldown - (now - user.last_cookies_game);
                const minutesLeft = Math.floor(timeLeft / 60000);
                return message.reply(`⏰ Cookie baking cooldown! Come back in ${minutesLeft} minutes.`);
            }
            
            const shapes = ['🌟 Star', '🎄 Tree', '⛄ Snowman', '🎅 Santa', '🦌 Reindeer'];
            const baked = [];
            const numCookies = Math.floor(Math.random() * 4) + 2;
            
            for (let i = 0; i < numCookies; i++) {
                baked.push(shapes[Math.floor(Math.random() * shapes.length)]);
            }
            
            const burned = Math.random() < 0.2;
            const reward = burned ? numCookies * 15 : numCookies * 30;
            const cookieReward = burned ? numCookies * 2 : numCookies * 5;
            const adjustedReward = await applyEconomyMultipliers(reward, cookieReward);
            
            await db.updateUser(message.author.id, {
                snowflakes: user.snowflakes + adjustedReward.snowflakes,
                cookies: user.cookies + adjustedReward.cookies,
                last_cookies_game: now
            });
            
            const embed = new EmbedBuilder()
                .setColor(burned ? '#8B4513' : '#FFD700')
                .setTitle('🍪 Cookie Baking!')
                .setDescription(`You baked: ${baked.join(', ')}\n\n${burned ? '🔥 Some got a bit crispy!' : '✨ Perfect golden brown!'}\n\n**Reward:** +${adjustedReward.snowflakes} ❄️ +${adjustedReward.cookies} 🍪`)
                .setTimestamp();
            
            await message.reply({ embeds: [embed] });
        }
        
        else if (command === 'presents' || command === 'wrappresents') {
            const now = Date.now();
            const cooldown = 1500000;
            
            if (user.last_presents && now - user.last_presents < cooldown) {
                const timeLeft = cooldown - (now - user.last_presents);
                const minutesLeft = Math.floor(timeLeft / 60000);
                return message.reply(`⏰ Present wrapping cooldown! Come back in ${minutesLeft} minutes.`);
            }
            
            const numPresents = Math.floor(Math.random() * 5) + 3;
            const qualityRoll = Math.random();
            let quality, multiplier;
            
            if (qualityRoll < 0.3) {
                quality = 'Sloppy';
                multiplier = 0.5;
            } else if (qualityRoll < 0.7) {
                quality = 'Good';
                multiplier = 1;
            } else {
                quality = 'Perfect';
                multiplier = 1.5;
            }
            
            const reward = Math.floor(numPresents * 25 * multiplier);
            const cookieReward = Math.floor(numPresents * 4 * multiplier);
            const adjustedReward = await applyEconomyMultipliers(reward, cookieReward);
            
            await db.updateUser(message.author.id, {
                snowflakes: user.snowflakes + adjustedReward.snowflakes,
                cookies: user.cookies + adjustedReward.cookies,
                last_presents: now
            });
            
            const embed = new EmbedBuilder()
                .setColor('#FFD700')
                .setTitle('🎁 Present Wrapping!')
                .setDescription(`You wrapped ${numPresents} presents!\n**Quality:** ${quality}\n\n**Reward:** +${adjustedReward.snowflakes} ❄️ +${adjustedReward.cookies} 🍪`)
                .setTimestamp();
            
            await message.reply({ embeds: [embed] });
        }
        
        else if (command === 'tinsel') {
            const now = Date.now();
            const cooldown = 1200000;
            
            if (user.last_tinsel && now - user.last_tinsel < cooldown) {
                const timeLeft = cooldown - (now - user.last_tinsel);
                const minutesLeft = Math.floor(timeLeft / 60000);
                return message.reply(`⏰ Tinsel decorating cooldown! Come back in ${minutesLeft} minutes.`);
            }
            
            const colors = ['silver', 'gold', 'red', 'blue', 'green'];
            const color = colors[Math.floor(Math.random() * colors.length)];
            const length = Math.floor(Math.random() * 8) + 3;
            
            const reward = length * 12;
            const cookieReward = length * 2;
            const adjustedReward = await applyEconomyMultipliers(reward, cookieReward);
            
            await db.updateUser(message.author.id, {
                snowflakes: user.snowflakes + adjustedReward.snowflakes,
                cookies: user.cookies + adjustedReward.cookies,
                last_tinsel: now
            });
            
            const embed = new EmbedBuilder()
                .setColor('#FFD700')
                .setTitle('✨ Tinsel Decorating!')
                .setDescription(`You decorated with ${length} strands of ${color} tinsel!\n\n**Reward:** +${adjustedReward.snowflakes} ❄️ +${adjustedReward.cookies} 🍪`)
                .setTimestamp();
            
            await message.reply({ embeds: [embed] });
        }
        
        else if (command === 'nutcracker') {
            const now = Date.now();
            const cooldown = 1800000;
            
            if (user.last_nutcracker && now - user.last_nutcracker < cooldown) {
                const timeLeft = cooldown - (now - user.last_nutcracker);
                const minutesLeft = Math.floor(timeLeft / 60000);
                return message.reply(`⏰ Nutcracker challenge cooldown! Come back in ${minutesLeft} minutes.`);
            }
            
            const nuts = Math.floor(Math.random() * 11) + 5;
            const cracked = Math.floor(nuts * (0.6 + Math.random() * 0.3));
            
            const reward = cracked * 15;
            const cookieReward = cracked * 3;
            const adjustedReward = await applyEconomyMultipliers(reward, cookieReward);
            
            await db.updateUser(message.author.id, {
                snowflakes: user.snowflakes + adjustedReward.snowflakes,
                cookies: user.cookies + adjustedReward.cookies,
                last_nutcracker: now
            });
            
            const embed = new EmbedBuilder()
                .setColor('#8B4513')
                .setTitle('🥜 Nutcracker Challenge!')
                .setDescription(`You cracked ${cracked}/${nuts} nuts!\n\n**Reward:** +${adjustedReward.snowflakes} ❄️ +${adjustedReward.cookies} 🍪`)
                .setTimestamp();
            
            await message.reply({ embeds: [embed] });
        }
        
        else if (command === 'bells' || command === 'jinglebells') {
            const now = Date.now();
            const cooldown = 900000;
            
            if (user.last_bells && now - user.last_bells < cooldown) {
                const timeLeft = cooldown - (now - user.last_bells);
                const minutesLeft = Math.floor(timeLeft / 60000);
                return message.reply(`⏰ Jingle bells cooldown! Come back in ${minutesLeft} minutes.`);
            }
            
            const sequence = ['🔔', '🔕', '🔔', '🔔'];
            const length = Math.floor(Math.random() * 4) + 3;
            const yourSequence = [];
            
            for (let i = 0; i < length; i++) {
                yourSequence.push(sequence[Math.floor(Math.random() * 2)]);
            }
            
            const score = yourSequence.filter(b => b === '🔔').length;
            const reward = score * 25;
            const cookieReward = score * 4;
            const adjustedReward = await applyEconomyMultipliers(reward, cookieReward);
            
            await db.updateUser(message.author.id, {
                snowflakes: user.snowflakes + adjustedReward.snowflakes,
                cookies: user.cookies + adjustedReward.cookies,
                last_bells: now
            });
            
            const embed = new EmbedBuilder()
                .setColor('#FFD700')
                .setTitle('🔔 Jingle Bells Rhythm Game!')
                .setDescription(`Your sequence:\n${yourSequence.join(' ')}\n\n**Score:** ${score}/${length}\n\n**Reward:** +${adjustedReward.snowflakes} ❄️ +${adjustedReward.cookies} 🍪`)
                .setTimestamp();
            
            await message.reply({ embeds: [embed] });
        }
        
        else if (command === 'buy') {
            const itemId = args[0];
            if (!itemId) {
                return message.reply('❌ Please specify an item ID! Use `!shop` to see available items.');
            }
            
            const item = shopItems.find(i => i.id === itemId);
            if (!item) {
                return message.reply('❌ Item not found! Use `!shop` to see available items.');
            }
            
            const currency = item.currency === 'cookies' ? 'cookies' : 'snowflakes';
            const userBalance = user[currency] || 0;
            
            if (userBalance < item.price) {
                return message.reply(`❌ Not enough ${currency}! You have ${userBalance} ${currency === 'snowflakes' ? '❄️' : '🍪'}, need ${item.price} ${currency === 'snowflakes' ? '❄️' : '🍪'}`);
            }
            
            if (item.type === 'role') {
                try {
                    const role = message.guild.roles.cache.get(item.roleId);
                    if (!role) {
                        return message.reply('❌ Role not found! Please contact an administrator.');
                    }
                    
                    if (message.member.roles.cache.has(item.roleId)) {
                        return message.reply('❌ You already have this role!');
                    }
                    
                    await message.member.roles.add(role);
                    await db.updateUser(message.author.id, {
                        [currency]: userBalance - item.price
                    });
                    
                    await message.reply(`✅ Purchased **${item.name}**! You now have the role and ${userBalance - item.price} ${currency === 'snowflakes' ? '❄️' : '🍪'} left.`);
                } catch (error) {
                    console.error('Error granting role:', error);
                    return message.reply('❌ Failed to grant role. Make sure the bot has proper permissions.');
                }
            } else if (item.type === 'upgrade' || item.type === 'decoration') {
                if (!user.upgrades) user.upgrades = [];
                if (user.upgrades.includes(item.id)) {
                    return message.reply('❌ You already own this item!');
                }
                
                user.upgrades.push(item.id);
                await db.updateUser(message.author.id, {
                    upgrades: user.upgrades,
                    [currency]: userBalance - item.price
                });
                
                await message.reply(`✅ Purchased **${item.name}**! You now have ${userBalance - item.price} ${currency === 'snowflakes' ? '❄️' : '🍪'} left.`);
            }
            
            await updateTree(message.channel, 3);
        }
        
    } catch (error) {
        console.error('Error handling command:', error);
        await message.reply('❌ An error occurred while processing your command.').catch(() => {});
    }
});

client.on('interactionCreate', async (interaction) => {
    if (interaction.isModalSubmit()) {
        try {
            if (interaction.customId === 'modal_tree_channel') {
                const channelInput = interaction.fields.getTextInputValue('tree_channel_id');
                const channelId = channelInput.replace(/[<#>]/g, '');
                const channel = interaction.guild.channels.cache.get(channelId);
                
                if (!channel) {
                    return interaction.reply({ content: '❌ Invalid channel! Make sure to use a valid channel ID or mention.', ephemeral: true });
                }
                
                const gameState = await db.getGameState();
                gameState.config = gameState.config || {};
                gameState.config.treeChannel = channelId;
                await db.updateGameState('main', gameState);
                await interaction.reply({ content: `✅ Tree channel set to <#${channelId}>!`, ephemeral: true });
            }
            else if (interaction.customId === 'modal_news_channel') {
                const channelInput = interaction.fields.getTextInputValue('news_channel_id');
                const channelId = channelInput.replace(/[<#>]/g, '');
                const channel = interaction.guild.channels.cache.get(channelId);
                
                if (!channel) {
                    return interaction.reply({ content: '❌ Invalid channel! Make sure to use a valid channel ID or mention.', ephemeral: true });
                }
                
                const gameState = await db.getGameState();
                gameState.config = gameState.config || {};
                gameState.config.newsChannel = channelId;
                await db.updateGameState('main', gameState);
                await interaction.reply({ content: `✅ News channel set to <#${channelId}>!`, ephemeral: true });
            }
            else if (interaction.customId === 'modal_christmas_role') {
                const roleInput = interaction.fields.getTextInputValue('christmas_role_id');
                const roleId = roleInput.replace(/[<@&>]/g, '');
                const role = interaction.guild.roles.cache.get(roleId);
                
                if (!role) {
                    return interaction.reply({ content: '❌ Invalid role! Make sure to use a valid role ID or mention.', ephemeral: true });
                }
                
                const gameState = await db.getGameState();
                gameState.config = gameState.config || {};
                gameState.config.christmasRole = roleId;
                await db.updateGameState('main', gameState);
                await interaction.reply({ content: `✅ Christmas role set to <@&${roleId}>!`, ephemeral: true });
            }
        } catch (error) {
            console.error('Error handling modal:', error);
            await interaction.reply({ content: '❌ An error occurred!', ephemeral: true }).catch(() => {});
        }
        return;
    }
    
    if (!interaction.isButton()) return;
    
    try {
        if (interaction.customId.startsWith('remove_sf_') || interaction.customId.startsWith('remove_ck_')) {
            const parts = interaction.customId.split('_');
            const baseId = parts.slice(0, -1).join('_');
            const action = parts[parts.length - 1];
            
            const confirmation = pendingConfirmations.get(baseId);
            
            if (!confirmation) {
                return interaction.reply({ content: '❌ This confirmation has expired!', ephemeral: true });
            }
            
            if (confirmation.adminId !== interaction.user.id) {
                return interaction.reply({ content: '❌ Only the admin who initiated this can confirm!', ephemeral: true });
            }
            
            if (action === 'cancel') {
                pendingConfirmations.delete(baseId);
                return interaction.update({ content: '❌ Action cancelled.', embeds: [], components: [] });
            }
            
            if (action === 'confirm') {
                const targetUser = await db.getUser(confirmation.targetId);
                
                if (confirmation.type === 'remove_snowflakes') {
                    const newBalance = Math.max(0, targetUser.snowflakes - confirmation.amount);
                    await db.updateUser(confirmation.targetId, { snowflakes: newBalance });
                    await db.logAdminAction(confirmation.adminId, 'remove_snowflakes', confirmation.targetId, { amount: confirmation.amount });
                    
                    pendingConfirmations.delete(baseId);
                    return interaction.update({ content: `✅ Removed ${confirmation.amount} ❄️ from <@${confirmation.targetId}>!`, embeds: [], components: [] });
                } else if (confirmation.type === 'remove_cookies') {
                    const newBalance = Math.max(0, targetUser.cookies - confirmation.amount);
                    await db.updateUser(confirmation.targetId, { cookies: newBalance });
                    await db.logAdminAction(confirmation.adminId, 'remove_cookies', confirmation.targetId, { amount: confirmation.amount });
                    
                    pendingConfirmations.delete(baseId);
                    return interaction.update({ content: `✅ Removed ${confirmation.amount} 🍪 from <@${confirmation.targetId}>!`, embeds: [], components: [] });
                }
            }
        }
        
        else if (interaction.customId === 'help_page_2') {
            const embed2 = new EmbedBuilder()
                .setColor('#e74c3c')
                .setTitle('🎄 Christmas Bot Commands - Page 2/5')
                .addFields(
                    { name: '🎮 Fun & Games (Part 1)', value: '`!snowball @user` - Throw a snowball\n`!duel @user <bet>` - Challenge to duel\n`!trivia` - Winter trivia question\n`!buildsnowman` - Collect snowman parts\n`!snowangel` - Make a snow angel\n`!iceskate` - Go ice skating\n`!caroling` - Sing Christmas carols\n`!mistletoe @user` - Share mistletoe\n`!sledding` - Go sledding', inline: false },
                    { name: '🎮 Fun & Games (Part 2)', value: '`!lyricguess` - Guess song lyrics\n`!gingerbread` - Build gingerbread house\n`!icefishing` - Go ice fishing\n`!santahat @user` - Throw Santa hat\n`!wreath` - Decorate a wreath\n`!lights` - Create light pattern', inline: false }
                )
                .setFooter({ text: 'Page 2/5 • Use the buttons to navigate' });
            
            const row = new ActionRowBuilder()
                .addComponents(
                    new ButtonBuilder()
                        .setCustomId('help_page_1')
                        .setLabel('◀ Previous')
                        .setStyle(ButtonStyle.Secondary),
                    new ButtonBuilder()
                        .setCustomId('help_page_3')
                        .setLabel('Next Page ▶')
                        .setStyle(ButtonStyle.Primary)
                );
            
            await interaction.update({ embeds: [embed2], components: [row] });
        }
        
        else if (interaction.customId === 'help_page_1') {
            const embed1 = new EmbedBuilder()
                .setColor('#3498db')
                .setTitle('🎄 Christmas Bot Commands - Page 1/5')
                .setDescription('Welcome to the Christmas Bot! Here are all available commands.')
                .addFields(
                    { name: '💰 Economy Commands', value: '`!snowflakes [@user]` or `!bal` - Check balance\n`!daily` - Claim daily reward\n`!mine` - Mine for snowflakes\n`!gift @user <amt> [msg]` - Gift snowflakes\n`!exchange <cookies>` - Exchange cookies for snowflakes\n`!sell` - Sell found items\n`!deliver` - Deliver snowflakes to random user\n`!advent` - Advent calendar (December only)', inline: false },
                    { name: '🛍️ Shop & Items', value: '`!shop` - Browse the shop\n`!buy <item_id>` - Purchase an item\n`!inventory` or `!inv` - View your items\n`!auction <role> <duration>` - Start auction (admin)\n`!bid <amount>` - Bid in active auction', inline: false }
                )
                .setFooter({ text: 'Page 1/5 • Use the buttons to navigate' });
            
            const row = new ActionRowBuilder()
                .addComponents(
                    new ButtonBuilder()
                        .setCustomId('help_page_2')
                        .setLabel('Next Page ▶')
                        .setStyle(ButtonStyle.Primary)
                );
            
            await interaction.update({ embeds: [embed1], components: [row] });
        }
        
        else if (interaction.customId === 'help_page_3') {
            const embed3 = new EmbedBuilder()
                .setColor('#9B59B6')
                .setTitle('🎄 Christmas Bot Commands - Page 3/5')
                .addFields(
                    { name: '🎮 More Fun Activities', value: '`!reindeer` - Reindeer racing\n`!ornament` - Collect ornaments\n`!stockings` - Fill stockings\n`!chimney` - Chimney challenge\n`!workshop` - Visit Santa\'s workshop\n`!elves` - Play with elves', inline: false },
                    { name: '🍪 Crafting & Cooking', value: '`!cookies` or `!bakecookies` - Bake cookies\n`!presents` or `!wrappresents` - Wrap presents\n`!tinsel` - Decorate with tinsel\n`!nutcracker` - Nutcracker challenge\n`!bells` or `!jinglebells` - Bell rhythm game', inline: false },
                    { name: '⚡ Events', value: '`!catch` - Catch snowflakes during avalanche events', inline: false }
                )
                .setFooter({ text: 'Page 3/5 • Use the buttons to navigate' });
            
            const row = new ActionRowBuilder()
                .addComponents(
                    new ButtonBuilder()
                        .setCustomId('help_page_2')
                        .setLabel('◀ Previous')
                        .setStyle(ButtonStyle.Secondary),
                    new ButtonBuilder()
                        .setCustomId('help_page_4')
                        .setLabel('Next Page ▶')
                        .setStyle(ButtonStyle.Primary)
                );
            
            await interaction.update({ embeds: [embed3], components: [row] });
        }
        
        else if (interaction.customId === 'help_page_4') {
            const embed4 = new EmbedBuilder()
                .setColor('#F39C12')
                .setTitle('🎄 Christmas Bot Commands - Page 4/5')
                .addFields(
                    { name: '📊 Info & Stats', value: '`!stats [@user]` - View detailed statistics\n`!achievements` - View achievement progress\n`!missions` or `!challenges` - View available missions\n`!countdown` - Time until Christmas\n`!tree` - View community tree\n`!nicelist` - Top nice users\n`!naughtylist` - Top naughty users', inline: false },
                    { name: '😇 Nice & Naughty Points', value: '`!addnicepoints @user <amt>` - Add nice points (admin)\n`!removenicepoints @user <amt>` - Remove nice points (admin)\n`!addnaughtypoints @user <amt>` - Add naughty points (admin)\n`!removenaughtypoints @user <amt>` - Remove naughty points (admin)', inline: false }
                )
                .setFooter({ text: 'Page 4/5 • Use the buttons to navigate' });
            
            const row = new ActionRowBuilder()
                .addComponents(
                    new ButtonBuilder()
                        .setCustomId('help_page_3')
                        .setLabel('◀ Previous')
                        .setStyle(ButtonStyle.Secondary),
                    new ButtonBuilder()
                        .setCustomId('help_page_5')
                        .setLabel('Next Page ▶')
                        .setStyle(ButtonStyle.Primary)
                );
            
            await interaction.update({ embeds: [embed4], components: [row] });
        }
        
        else if (interaction.customId === 'help_page_5') {
            const embed5 = new EmbedBuilder()
                .setColor('#1ABC9C')
                .setTitle('🎄 Christmas Bot Commands - Page 5/5')
                .addFields(
                    { name: '🛠️ Admin Commands', value: '`!setup` - Advanced bot setup\n`!treemodifier <num>` - Set XP multiplier\n`!givesnowflakes @user <amt>` - Give snowflakes\n`!givecookies @user <amt>` - Give cookies\n`!removesnowflakes @user <amt>` - Remove snowflakes\n`!removecookies @user <amt>` - Remove cookies\n`!data` - Server database statistics\n`!resetserver` - Reset all server data\n`!reset @user` - Reset user data', inline: false },
                    { name: '🎁 Special Features', value: '• **Naughty/Nice System**: Users with 3+ naughty points get 50% reduced rewards!\n• **Christmas Day**: On December 25th, everyone gets special rewards automatically!\n• **?warn Integration**: When someone is warned with ?warn, they get 1 naughty point\n• **Auto Events**: Weather events, tree growth, and avalanche events happen automatically!', inline: false }
                )
                .setFooter({ text: 'Page 5/5 • Have fun and Happy Holidays!' });
            
            const row = new ActionRowBuilder()
                .addComponents(
                    new ButtonBuilder()
                        .setCustomId('help_page_4')
                        .setLabel('◀ Previous')
                        .setStyle(ButtonStyle.Secondary)
                );
            
            await interaction.update({ embeds: [embed5], components: [row] });
        }
        
        else if (interaction.customId.startsWith('setup_')) {
            if (!interaction.member.permissions.has('Administrator')) {
                return interaction.reply({ content: '❌ Admin only!', ephemeral: true });
            }
            
            const category = interaction.customId.replace('setup_', '');
            const gameState = await db.getGameState();
            const config = gameState.config || {
                treeChannel: null,
                newsChannel: null,
                adminRoles: [],
                christmasRole: null,
                snowflakeMultiplier: 1.0,
                cookieMultiplier: 1.0,
                dailyRewardBase: 50,
                treeXpPerMessage: 1,
                autoEventsEnabled: true,
                newsInterval: 3600000
            };
            
            if (category === 'channels') {
                const embed = new EmbedBuilder()
                    .setColor('#00FF00')
                    .setTitle('📍 Channel Configuration')
                    .setDescription('Configure important channels for bot features.\n\n**Current Settings:**')
                    .addFields(
                        { name: 'Tree Channel', value: config.treeChannel ? `<#${config.treeChannel}>` : 'Not Set', inline: true },
                        { name: 'News Channel', value: config.newsChannel ? `<#${config.newsChannel}>` : 'Not Set', inline: true }
                    )
                    .setFooter({ text: 'Click buttons below to configure channels' });
                
                const row = new ActionRowBuilder()
                    .addComponents(
                        new ButtonBuilder()
                            .setCustomId('channel_set_tree')
                            .setLabel('Set Tree Channel')
                            .setStyle(ButtonStyle.Primary),
                        new ButtonBuilder()
                            .setCustomId('channel_set_news')
                            .setLabel('Set News Channel')
                            .setStyle(ButtonStyle.Primary),
                        new ButtonBuilder()
                            .setCustomId('channel_clear_all')
                            .setLabel('Clear All')
                            .setStyle(ButtonStyle.Danger)
                    );
                
                await interaction.reply({ embeds: [embed], components: [row], ephemeral: true });
            }
            else if (category === 'roles') {
                const embed = new EmbedBuilder()
                    .setColor('#FF6B6B')
                    .setTitle('🎭 Role Configuration')
                    .setDescription('Configure important roles for bot features.\n\n**Current Settings:**')
                    .addFields(
                        { name: 'Christmas Role', value: config.christmasRole ? `<@&${config.christmasRole}>` : 'Not Set', inline: true },
                        { name: 'Admin Roles', value: config.adminRoles.length > 0 ? config.adminRoles.map(r => `<@&${r}>`).join(', ') : 'Default (Administrator permission)', inline: false }
                    )
                    .setFooter({ text: 'Christmas Role is given on Dec 25th. Click buttons to configure.' });
                
                const row = new ActionRowBuilder()
                    .addComponents(
                        new ButtonBuilder()
                            .setCustomId('role_set_christmas')
                            .setLabel('Set Christmas Role')
                            .setStyle(ButtonStyle.Success),
                        new ButtonBuilder()
                            .setCustomId('role_clear_christmas')
                            .setLabel('Clear Christmas Role')
                            .setStyle(ButtonStyle.Danger)
                    );
                
                await interaction.reply({ embeds: [embed], components: [row], ephemeral: true });
            }
            else if (category === 'economy') {
                const embed = new EmbedBuilder()
                    .setColor('#FFD700')
                    .setTitle('💰 Economy Configuration')
                    .setDescription('Current economy settings and multipliers.')
                    .addFields(
                        { name: 'Snowflake Multiplier', value: `${config.snowflakeMultiplier}x`, inline: true },
                        { name: 'Cookie Multiplier', value: `${config.cookieMultiplier}x`, inline: true },
                        { name: 'Daily Reward Base', value: `${config.dailyRewardBase} ❄️`, inline: true }
                    )
                    .setFooter({ text: 'Multipliers affect all snowflake/cookie rewards globally' });
                
                const row = new ActionRowBuilder()
                    .addComponents(
                        new ButtonBuilder()
                            .setCustomId('eco_boost_snow')
                            .setLabel('Boost Snowflakes (+0.1x)')
                            .setStyle(ButtonStyle.Success),
                        new ButtonBuilder()
                            .setCustomId('eco_boost_cookie')
                            .setLabel('Boost Cookies (+0.1x)')
                            .setStyle(ButtonStyle.Success),
                        new ButtonBuilder()
                            .setCustomId('eco_reset')
                            .setLabel('Reset to Default (1.0x)')
                            .setStyle(ButtonStyle.Danger)
                    );
                
                await interaction.reply({ embeds: [embed], components: [row], ephemeral: true });
            }
            else if (category === 'tree') {
                const embed = new EmbedBuilder()
                    .setColor('#00AA00')
                    .setTitle('🎄 Tree Configuration')
                    .setDescription('Configure Christmas tree settings.')
                    .addFields(
                        { name: 'Current Tree Level', value: `Level ${gameState.treeLevel || 1}`, inline: true },
                        { name: 'XP Per Message', value: `${config.treeXpPerMessage} XP`, inline: true },
                        { name: 'Total XP', value: `${gameState.treeXP || 0} XP`, inline: true }
                    )
                    .setFooter({ text: 'Tree grows as users chat and contribute' });
                
                const row = new ActionRowBuilder()
                    .addComponents(
                        new ButtonBuilder()
                            .setCustomId('tree_boost_xp')
                            .setLabel('Increase XP Rate (+1)')
                            .setStyle(ButtonStyle.Success),
                        new ButtonBuilder()
                            .setCustomId('tree_reset_xp')
                            .setLabel('Reset XP Rate (1)')
                            .setStyle(ButtonStyle.Secondary)
                    );
                
                await interaction.reply({ embeds: [embed], components: [row], ephemeral: true });
            }
            else if (category === 'events') {
                const embed = new EmbedBuilder()
                    .setColor('#9B59B6')
                    .setTitle('🎁 Event Configuration')
                    .setDescription('Configure automated events and broadcasts.')
                    .addFields(
                        { name: 'Auto Events', value: config.autoEventsEnabled ? '✅ Enabled' : '❌ Disabled', inline: true },
                        { name: 'News Interval', value: `${Math.floor(config.newsInterval / 60000)} minutes`, inline: true }
                    )
                    .setFooter({ text: 'Auto events include weather alerts, elf storms, etc.' });
                
                const row = new ActionRowBuilder()
                    .addComponents(
                        new ButtonBuilder()
                            .setCustomId('events_toggle')
                            .setLabel(config.autoEventsEnabled ? 'Disable Auto Events' : 'Enable Auto Events')
                            .setStyle(config.autoEventsEnabled ? ButtonStyle.Danger : ButtonStyle.Success)
                    );
                
                await interaction.reply({ embeds: [embed], components: [row], ephemeral: true });
            }
            else if (category === 'advanced') {
                const embed = new EmbedBuilder()
                    .setColor('#E74C3C')
                    .setTitle('⚙️ Advanced Settings')
                    .setDescription('Advanced configuration options and system info.')
                    .addFields(
                        { name: 'Database', value: '✅ PostgreSQL Connected', inline: true },
                        { name: 'Total Users', value: 'Dynamic', inline: true },
                        { name: 'Bot Uptime', value: `${Math.floor(process.uptime() / 60)} minutes`, inline: true }
                    )
                    .setFooter({ text: 'Advanced settings for experienced admins' });
                
                await interaction.reply({ embeds: [embed], ephemeral: true });
            }
        }
        
        else if (interaction.customId === 'eco_boost_snow') {
            const gameState = await db.getGameState();
            gameState.config = gameState.config || {};
            gameState.config.snowflakeMultiplier = Math.min((gameState.config.snowflakeMultiplier || 1.0) + 0.1, 5.0);
            await db.updateGameState('main', gameState);
            await interaction.reply({ content: `✅ Snowflake multiplier increased to **${gameState.config.snowflakeMultiplier.toFixed(1)}x**!`, ephemeral: true });
        }
        
        else if (interaction.customId === 'eco_boost_cookie') {
            const gameState = await db.getGameState();
            gameState.config = gameState.config || {};
            gameState.config.cookieMultiplier = Math.min((gameState.config.cookieMultiplier || 1.0) + 0.1, 5.0);
            await db.updateGameState('main', gameState);
            await interaction.reply({ content: `✅ Cookie multiplier increased to **${gameState.config.cookieMultiplier.toFixed(1)}x**!`, ephemeral: true });
        }
        
        else if (interaction.customId === 'eco_reset') {
            const gameState = await db.getGameState();
            gameState.config = gameState.config || {};
            gameState.config.snowflakeMultiplier = 1.0;
            gameState.config.cookieMultiplier = 1.0;
            await db.updateGameState('main', gameState);
            await interaction.reply({ content: `✅ Economy multipliers reset to **1.0x**!`, ephemeral: true });
        }
        
        else if (interaction.customId === 'tree_boost_xp') {
            const gameState = await db.getGameState();
            gameState.config = gameState.config || {};
            gameState.config.treeXpPerMessage = Math.min((gameState.config.treeXpPerMessage || 1) + 1, 10);
            await db.updateGameState('main', gameState);
            await interaction.reply({ content: `✅ Tree XP per message increased to **${gameState.config.treeXpPerMessage} XP**!`, ephemeral: true });
        }
        
        else if (interaction.customId === 'tree_reset_xp') {
            const gameState = await db.getGameState();
            gameState.config = gameState.config || {};
            gameState.config.treeXpPerMessage = 1;
            await db.updateGameState('main', gameState);
            await interaction.reply({ content: `✅ Tree XP per message reset to **1 XP**!`, ephemeral: true });
        }
        
        else if (interaction.customId === 'events_toggle') {
            const gameState = await db.getGameState();
            gameState.config = gameState.config || {};
            gameState.config.autoEventsEnabled = !gameState.config.autoEventsEnabled;
            await db.updateGameState('main', gameState);
            await interaction.reply({ content: `✅ Auto events ${gameState.config.autoEventsEnabled ? '**enabled**' : '**disabled**'}!`, ephemeral: true });
        }
        
        else if (interaction.customId === 'channel_set_tree') {
            const modal = new ModalBuilder()
                .setCustomId('modal_tree_channel')
                .setTitle('Set Tree Channel');
            
            const channelInput = new TextInputBuilder()
                .setCustomId('tree_channel_id')
                .setLabel('Channel ID or Mention')
                .setStyle(TextInputStyle.Short)
                .setPlaceholder('Enter channel ID or paste #channel-name')
                .setRequired(true);
            
            modal.addComponents(new ActionRowBuilder().addComponents(channelInput));
            await interaction.showModal(modal);
        }
        
        else if (interaction.customId === 'channel_set_news') {
            const modal = new ModalBuilder()
                .setCustomId('modal_news_channel')
                .setTitle('Set News Channel');
            
            const channelInput = new TextInputBuilder()
                .setCustomId('news_channel_id')
                .setLabel('Channel ID or Mention')
                .setStyle(TextInputStyle.Short)
                .setPlaceholder('Enter channel ID or paste #channel-name')
                .setRequired(true);
            
            modal.addComponents(new ActionRowBuilder().addComponents(channelInput));
            await interaction.showModal(modal);
        }
        
        else if (interaction.customId === 'channel_clear_all') {
            const gameState = await db.getGameState();
            gameState.config = gameState.config || {};
            gameState.config.treeChannel = null;
            gameState.config.newsChannel = null;
            await db.updateGameState('main', gameState);
            await interaction.reply({ content: '✅ All channels cleared!', ephemeral: true });
        }
        
        else if (interaction.customId === 'role_set_christmas') {
            const modal = new ModalBuilder()
                .setCustomId('modal_christmas_role')
                .setTitle('Set Christmas Role');
            
            const roleInput = new TextInputBuilder()
                .setCustomId('christmas_role_id')
                .setLabel('Role ID or Mention')
                .setStyle(TextInputStyle.Short)
                .setPlaceholder('Enter role ID or paste @role-name')
                .setRequired(true);
            
            modal.addComponents(new ActionRowBuilder().addComponents(roleInput));
            await interaction.showModal(modal);
        }
        
        else if (interaction.customId === 'role_clear_christmas') {
            const gameState = await db.getGameState();
            gameState.config = gameState.config || {};
            gameState.config.christmasRole = null;
            await db.updateGameState('main', gameState);
            await interaction.reply({ content: '✅ Christmas role cleared!', ephemeral: true });
        }
        
        else if (interaction.customId === 'shop_back_to_categories') {
            const embed = new EmbedBuilder()
                .setColor('#FFD700')
                .setTitle('🛒 Winter Shop')
                .setDescription('Browse our selection of items! Click a category below to view items.')
                .addFields(
                    { name: '🎭 Roles', value: 'Special roles you can purchase', inline: true },
                    { name: '⚡ Upgrades', value: 'Improve your snowball abilities', inline: true },
                    { name: '🎄 Decorations', value: 'Decorate the community tree', inline: true }
                )
                .setFooter({ text: 'Select a category to browse items' })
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
                        .setLabel('🎄 Decorations')
                        .setStyle(ButtonStyle.Secondary)
                );
            
            await interaction.update({ embeds: [embed], components: [row] });
        }
        
        else if (interaction.customId.startsWith('shop_roles')) {
            const parts = interaction.customId.split('_');
            const page = parts[2] ? parseInt(parts[2]) : 0;
            
            const roleItems = shopItems.filter(item => item.type === 'role');
            const itemsPerPage = 6;
            const totalPages = Math.ceil(roleItems.length / itemsPerPage);
            const startIdx = page * itemsPerPage;
            const pageItems = roleItems.slice(startIdx, startIdx + itemsPerPage);
            
            const embed = new EmbedBuilder()
                .setColor('#FF6B6B')
                .setTitle('🎭 Role Shop')
                .setDescription(`Browse available roles and purchase them with your currency!\n\n**Page ${page + 1} of ${totalPages}**`)
                .setFooter({ text: 'Click a button below to purchase a role' });
            
            pageItems.forEach(item => {
                const currencyIcon = item.currency === 'cookies' ? '🍪' : '❄️';
                embed.addFields({
                    name: item.name,
                    value: `**Price:** ${item.price} ${currencyIcon}`,
                    inline: true
                });
            });
            
            const rows = [];
            
            const buyButtons = pageItems.map(item => 
                new ButtonBuilder()
                    .setCustomId(`buy_item_${item.id}`)
                    .setLabel(item.name)
                    .setStyle(ButtonStyle.Primary)
            );
            
            for (let i = 0; i < buyButtons.length; i += 5) {
                rows.push(new ActionRowBuilder().addComponents(buyButtons.slice(i, i + 5)));
            }
            
            const navRow = new ActionRowBuilder();
            if (page > 0) {
                navRow.addComponents(
                    new ButtonBuilder()
                        .setCustomId(`shop_roles_${page - 1}`)
                        .setLabel('◀️ Prev')
                        .setStyle(ButtonStyle.Secondary)
                );
            }
            if (page < totalPages - 1) {
                navRow.addComponents(
                    new ButtonBuilder()
                        .setCustomId(`shop_roles_${page + 1}`)
                        .setLabel('Next ▶️')
                        .setStyle(ButtonStyle.Secondary)
                );
            }
            navRow.addComponents(
                new ButtonBuilder()
                    .setCustomId('shop_back_to_categories')
                    .setLabel('🔙 Categories')
                    .setStyle(ButtonStyle.Danger)
            );
            rows.push(navRow);
            
            await interaction.update({ embeds: [embed], components: rows });
        }
        
        else if (interaction.customId.startsWith('shop_upgrades')) {
            const parts = interaction.customId.split('_');
            const page = parts[2] ? parseInt(parts[2]) : 0;
            
            const upgradeItems = shopItems.filter(item => item.type === 'upgrade');
            const itemsPerPage = 6;
            const totalPages = Math.ceil(upgradeItems.length / itemsPerPage);
            const startIdx = page * itemsPerPage;
            const pageItems = upgradeItems.slice(startIdx, startIdx + itemsPerPage);
            
            const embed = new EmbedBuilder()
                .setColor('#00FF00')
                .setTitle('⚡ Upgrade Shop')
                .setDescription(`Enhance your abilities with these powerful upgrades!\n\n**Page ${page + 1} of ${totalPages}**`)
                .setFooter({ text: 'Click a button below to purchase an upgrade' });
            
            pageItems.forEach(item => {
                const currencyIcon = item.currency === 'cookies' ? '🍪' : '❄️';
                embed.addFields({
                    name: item.name,
                    value: `${item.description}\n**Price:** ${item.price} ${currencyIcon}`,
                    inline: true
                });
            });
            
            const rows = [];
            
            const buyButtons = pageItems.map(item => 
                new ButtonBuilder()
                    .setCustomId(`buy_item_${item.id}`)
                    .setLabel(item.name)
                    .setStyle(ButtonStyle.Success)
            );
            
            for (let i = 0; i < buyButtons.length; i += 5) {
                rows.push(new ActionRowBuilder().addComponents(buyButtons.slice(i, i + 5)));
            }
            
            const navRow = new ActionRowBuilder();
            if (page > 0) {
                navRow.addComponents(
                    new ButtonBuilder()
                        .setCustomId(`shop_upgrades_${page - 1}`)
                        .setLabel('◀️ Prev')
                        .setStyle(ButtonStyle.Secondary)
                );
            }
            if (page < totalPages - 1) {
                navRow.addComponents(
                    new ButtonBuilder()
                        .setCustomId(`shop_upgrades_${page + 1}`)
                        .setLabel('Next ▶️')
                        .setStyle(ButtonStyle.Secondary)
                );
            }
            navRow.addComponents(
                new ButtonBuilder()
                    .setCustomId('shop_back_to_categories')
                    .setLabel('🔙 Categories')
                    .setStyle(ButtonStyle.Danger)
            );
            rows.push(navRow);
            
            await interaction.update({ embeds: [embed], components: rows });
        }
        
        else if (interaction.customId.startsWith('shop_decorations')) {
            const parts = interaction.customId.split('_');
            const page = parts[2] ? parseInt(parts[2]) : 0;
            
            const decoItems = shopItems.filter(item => item.type === 'decoration');
            const itemsPerPage = 6;
            const totalPages = Math.ceil(decoItems.length / itemsPerPage);
            const startIdx = page * itemsPerPage;
            const pageItems = decoItems.slice(startIdx, startIdx + itemsPerPage);
            
            const embed = new EmbedBuilder()
                .setColor('#9B59B6')
                .setTitle('🎄 Decoration Shop')
                .setDescription(`Decorate the community tree with these beautiful ornaments!\n\n**Page ${page + 1} of ${totalPages}**`)
                .setFooter({ text: 'Click a button below to purchase a decoration' });
            
            pageItems.forEach(item => {
                const currencyIcon = item.currency === 'cookies' ? '🍪' : '❄️';
                embed.addFields({
                    name: item.name,
                    value: `**Price:** ${item.price} ${currencyIcon}`,
                    inline: true
                });
            });
            
            const rows = [];
            
            const buyButtons = pageItems.map(item => 
                new ButtonBuilder()
                    .setCustomId(`buy_item_${item.id}`)
                    .setLabel(item.name)
                    .setStyle(ButtonStyle.Secondary)
            );
            
            for (let i = 0; i < buyButtons.length; i += 5) {
                rows.push(new ActionRowBuilder().addComponents(buyButtons.slice(i, i + 5)));
            }
            
            const navRow = new ActionRowBuilder();
            if (page > 0) {
                navRow.addComponents(
                    new ButtonBuilder()
                        .setCustomId(`shop_decorations_${page - 1}`)
                        .setLabel('◀️ Prev')
                        .setStyle(ButtonStyle.Secondary)
                );
            }
            if (page < totalPages - 1) {
                navRow.addComponents(
                    new ButtonBuilder()
                        .setCustomId(`shop_decorations_${page + 1}`)
                        .setLabel('Next ▶️')
                        .setStyle(ButtonStyle.Secondary)
                );
            }
            navRow.addComponents(
                new ButtonBuilder()
                    .setCustomId('shop_back_to_categories')
                    .setLabel('🔙 Categories')
                    .setStyle(ButtonStyle.Danger)
            );
            rows.push(navRow);
            
            await interaction.update({ embeds: [embed], components: rows });
        }
        
        else if (interaction.customId.startsWith('shop_prev_') || interaction.customId.startsWith('shop_next_')) {
            const parts = interaction.customId.split('_');
            const direction = parts[1];
            const category = parts[2];
            const currentPage = parseInt(parts[3]);
            
            const newPage = direction === 'prev' ? currentPage - 1 : currentPage + 1;
            const { embed, pageItems, totalPages } = createShopEmbed(category, newPage);
            
            const row = new ActionRowBuilder();
            if (newPage > 0) {
                row.addComponents(
                    new ButtonBuilder()
                        .setCustomId(`shop_prev_${category}_${newPage}`)
                        .setLabel('◀️ Previous')
                        .setStyle(ButtonStyle.Secondary)
                );
            }
            if (newPage < totalPages - 1) {
                row.addComponents(
                    new ButtonBuilder()
                        .setCustomId(`shop_next_${category}_${newPage}`)
                        .setLabel('Next ▶️')
                        .setStyle(ButtonStyle.Primary)
                );
            }
            
            pageItems.slice(0, 3).forEach(item => {
                if (row.components.length < 5) {
                    const currencyEmoji = item.currency === 'cookies' ? '🍪' : '❄️';
                    row.addComponents(
                        new ButtonBuilder()
                            .setCustomId(`buy_item_${item.id}`)
                            .setLabel(`${item.name.substring(0, 18)} (${item.price}${currencyEmoji})`)
                            .setStyle(ButtonStyle.Success)
                    );
                }
            });
            
            await interaction.update({ embeds: [embed], components: [row] });
        }
        
        else if (interaction.customId.startsWith('sell_item_')) {
            const itemId = interaction.customId.replace('sell_item_', '');
            const user = await db.getUser(interaction.user.id);
            const foundItems = user.found_items || [];
            
            const itemsToSell = foundItems.filter(i => i.id === itemId);
            if (itemsToSell.length === 0) {
                return interaction.reply({ content: '❌ You don\'t have any of this item!', ephemeral: true });
            }
            
            const remainingItems = foundItems.filter(i => i.id !== itemId);
            const totalValue = itemsToSell.reduce((sum, item) => sum + item.sellPrice, 0);
            
            await db.updateUser(interaction.user.id, {
                found_items: remainingItems,
                snowflakes: user.snowflakes + totalValue
            });
            
            await interaction.reply({ 
                content: `✅ Sold ${itemsToSell.length}x ${itemsToSell[0].name} for **${totalValue} ❄️**!`, 
                ephemeral: true 
            });
        }
        
        else if (interaction.customId === 'claim_missions') {
            const user = await db.getUser(interaction.user.id);
            const completedMissions = user.missions_completed || [];
            let totalSnowflakes = 0;
            let totalCookies = 0;
            let claimedCount = 0;
            
            for (const mission of missions) {
                const progress = checkMissionProgress(user, mission);
                const alreadyCompleted = completedMissions.includes(mission.id) && !mission.repeatable;
                
                if (progress.completed && !alreadyCompleted) {
                    totalSnowflakes += mission.reward.snowflakes;
                    totalCookies += mission.reward.cookies;
                    claimedCount++;
                    
                    if (!mission.repeatable) {
                        completedMissions.push(mission.id);
                    }
                }
            }
            
            if (claimedCount === 0) {
                return interaction.reply({ content: '❌ No completed missions to claim!', ephemeral: true });
            }
            
            const adjustedReward = await applyEconomyMultipliers(totalSnowflakes, totalCookies);
            
            await db.updateUser(interaction.user.id, {
                snowflakes: user.snowflakes + adjustedReward.snowflakes,
                cookies: user.cookies + adjustedReward.cookies,
                missions_completed: completedMissions
            });
            
            await interaction.reply({ 
                content: `🎉 Claimed ${claimedCount} mission(s)! Earned **${adjustedReward.snowflakes} ❄️** and **${adjustedReward.cookies} 🍪**!`, 
                ephemeral: true 
            });
        }
        
        else if (interaction.customId.startsWith('resetserver_confirm_')) {
            const adminId = interaction.customId.replace('resetserver_confirm_', '');
            
            if (interaction.user.id !== adminId) {
                return interaction.reply({ content: '❌ Only the admin who initiated this can confirm!', ephemeral: true });
            }
            
            await db.pool.query('DELETE FROM users');
            await db.pool.query('DELETE FROM game_state');
            await db.pool.query('DELETE FROM naughty_nice_log');
            await db.pool.query('DELETE FROM gift_log');
            await db.pool.query('DELETE FROM admin_actions');
            
            await db.logAdminAction(adminId, 'reset_server', null, { timestamp: Date.now() });
            
            await interaction.update({ 
                content: '✅ Server data has been completely reset!', 
                embeds: [], 
                components: [] 
            });
        }
        
        else if (interaction.customId.startsWith('resetserver_cancel_')) {
            const adminId = interaction.customId.replace('resetserver_cancel_', '');
            
            if (interaction.user.id !== adminId) {
                return interaction.reply({ content: '❌ Only the admin who initiated this can cancel!', ephemeral: true });
            }
            
            await interaction.update({ content: '❌ Server reset cancelled.', embeds: [], components: [] });
        }
        
        else if (interaction.customId.startsWith('resetuser_confirm_')) {
            const parts = interaction.customId.split('_');
            const adminId = parts[2];
            const targetId = parts[3];
            
            if (interaction.user.id !== adminId) {
                return interaction.reply({ content: '❌ Only the admin who initiated this can confirm!', ephemeral: true });
            }
            
            await db.pool.query('DELETE FROM users WHERE user_id = $1', [targetId]);
            await db.logAdminAction(adminId, 'reset_user', targetId, { timestamp: Date.now() });
            
            await interaction.update({ 
                content: `✅ User <@${targetId}> data has been reset!`, 
                embeds: [], 
                components: [] 
            });
        }
        
        else if (interaction.customId.startsWith('resetuser_cancel_')) {
            const adminId = interaction.customId.replace('resetuser_cancel_', '');
            
            if (interaction.user.id !== adminId) {
                return interaction.reply({ content: '❌ Only the admin who initiated this can cancel!', ephemeral: true });
            }
            
            await interaction.update({ content: '❌ User reset cancelled.', embeds: [], components: [] });
        }
        
        else if (interaction.customId.startsWith('buy_item_')) {
            const itemId = interaction.customId.replace('buy_item_', '');
            const purchaseKey = `${interaction.user.id}_${itemId}`;
            
            if (activePurchases.has(purchaseKey)) {
                return interaction.reply({ content: '❌ Purchase already in progress! Please wait.', ephemeral: true });
            }
            
            activePurchases.set(purchaseKey, true);
            
            try {
                await interaction.deferReply();
                
                const item = shopItems.find(i => i.id === itemId);
                if (!item) {
                    activePurchases.delete(purchaseKey);
                    return interaction.editReply({ content: '❌ Item not found!' });
                }
                
                const user = await db.getUser(interaction.user.id);
                const currency = item.currency === 'cookies' ? 'cookies' : 'snowflakes';
                const userBalance = user[currency] || 0;
                
                if (userBalance < item.price) {
                    activePurchases.delete(purchaseKey);
                    return interaction.editReply({ 
                        content: `❌ Not enough ${currency}! You have ${userBalance} ${currency === 'snowflakes' ? '❄️' : '🍪'}, need ${item.price} ${currency === 'snowflakes' ? '❄️' : '🍪'}` 
                    });
                }
                
                if (item.type === 'role') {
                    try {
                        const role = interaction.guild.roles.cache.get(item.roleId);
                        if (!role) {
                            activePurchases.delete(purchaseKey);
                            return interaction.editReply({ content: '❌ Role not found! Please contact an administrator.' });
                        }
                        
                        if (interaction.member.roles.cache.has(item.roleId)) {
                            activePurchases.delete(purchaseKey);
                            return interaction.editReply({ content: `❌ You already have this role!` });
                        }
                        
                        await db.updateUser(interaction.user.id, {
                            [currency]: userBalance - item.price
                        });
                        
                        await interaction.member.roles.add(role);
                        
                        activePurchases.delete(purchaseKey);
                        await interaction.editReply({ 
                            content: `✅ **${interaction.user.username}** purchased **${item.name}**! You now have ${userBalance - item.price} ${currency === 'snowflakes' ? '❄️' : '🍪'} remaining.` 
                        });
                    } catch (error) {
                        console.error('Error granting role:', error);
                        const currentUser = await db.getUser(interaction.user.id);
                        await db.updateUser(interaction.user.id, {
                            [currency]: currentUser[currency] + item.price
                        });
                        activePurchases.delete(purchaseKey);
                        return interaction.editReply({ content: '❌ Failed to grant role. Currency refunded. Make sure the bot has proper permissions.' });
                    }
                } else if (item.type === 'upgrade' || item.type === 'decoration') {
                    if (!user.upgrades) user.upgrades = [];
                    if (user.upgrades.includes(item.id)) {
                        activePurchases.delete(purchaseKey);
                        return interaction.editReply({ content: `❌ You already own this item!` });
                    }
                    
                    user.upgrades.push(item.id);
                    await db.updateUser(interaction.user.id, {
                        upgrades: user.upgrades,
                        [currency]: userBalance - item.price
                    });
                    
                    activePurchases.delete(purchaseKey);
                    await interaction.editReply({ 
                        content: `✅ **${interaction.user.username}** purchased **${item.name}**! You now have ${userBalance - item.price} ${currency === 'snowflakes' ? '❄️' : '🍪'} remaining.` 
                    });
                }
            } catch (error) {
                console.error('Shop purchase error:', error);
                activePurchases.delete(purchaseKey);
                if (!interaction.replied && !interaction.deferred) {
                    return interaction.reply({ content: '❌ An error occurred!', ephemeral: true });
                } else {
                    return interaction.editReply({ content: '❌ An error occurred!' });
                }
            }
        }
        
        else if (interaction.customId.startsWith('duel_accept_')) {
            const parts = interaction.customId.split('_');
            const challengerId = parts[2];
            const opponentId = parts[3];
            const bet = parseInt(parts[4]);
            
            if (interaction.user.id !== opponentId) {
                return interaction.reply({ content: '❌ This duel is not for you!', ephemeral: true });
            }
            
            const challenger = await db.getUser(challengerId);
            const opponent = await db.getUser(opponentId);
            
            if (challenger.snowflakes < bet || opponent.snowflakes < bet) {
                return interaction.reply({ content: '❌ One of the players no longer has enough snowflakes!', ephemeral: true });
            }
            
            let challengerAccuracy = 0.6;
            if (challenger.upgrades && challenger.upgrades.includes('snowball_speed')) {
                challengerAccuracy += 0.1;
            }
            
            let opponentAccuracy = 0.6;
            if (opponent.upgrades && opponent.upgrades.includes('snowball_speed')) {
                opponentAccuracy += 0.1;
            }
            
            const challengerHit = Math.random() < challengerAccuracy;
            const opponentHit = Math.random() < opponentAccuracy;
            
            let resultEmbed;
            
            if (challengerHit && !opponentHit) {
                await db.updateUser(challengerId, { snowflakes: challenger.snowflakes + bet });
                await db.updateUser(opponentId, { snowflakes: opponent.snowflakes - bet });
                
                resultEmbed = new EmbedBuilder()
                    .setColor('#00FF00')
                    .setTitle('⚔️ Duel Results!')
                    .setDescription(`<@${challengerId}> wins the duel!\n\n💰 Won ${bet} ❄️ from <@${opponentId}>!`)
                    .setTimestamp();
            } else if (opponentHit && !challengerHit) {
                await db.updateUser(challengerId, { snowflakes: challenger.snowflakes - bet });
                await db.updateUser(opponentId, { snowflakes: opponent.snowflakes + bet });
                
                resultEmbed = new EmbedBuilder()
                    .setColor('#00FF00')
                    .setTitle('⚔️ Duel Results!')
                    .setDescription(`<@${opponentId}> wins the duel!\n\n💰 Won ${bet} ❄️ from <@${challengerId}>!`)
                    .setTimestamp();
            } else {
                resultEmbed = new EmbedBuilder()
                    .setColor('#FFD700')
                    .setTitle('⚔️ Duel Results!')
                    .setDescription(`It's a tie! Both players ${challengerHit && opponentHit ? 'hit' : 'missed'}!\n\nNo snowflakes were exchanged.`)
                    .setTimestamp();
            }
            
            await interaction.update({ embeds: [resultEmbed], components: [] });
        }
        
        else if (interaction.customId.startsWith('duel_join_')) {
            const parts = interaction.customId.split('_');
            const lobbyId = parts.slice(2, -1).join('_');
            const weapon = parts[parts.length - 1];
            
            const lobby = duelLobbies.get(lobbyId);
            if (!lobby) {
                return interaction.reply({ content: '❌ This duel lobby has expired!', ephemeral: true });
            }
            
            const user = await db.getUser(interaction.user.id);
            if (user.snowflakes < lobby.bet) {
                return interaction.reply({ content: `❌ You need ${lobby.bet} ❄️ to join! You have ${user.snowflakes} ❄️`, ephemeral: true });
            }
            
            if (lobby.players[interaction.user.id]) {
                return interaction.reply({ content: '❌ You already joined this duel!', ephemeral: true });
            }
            
            lobby.players[interaction.user.id] = weapon;
            
            await interaction.reply({ content: `✅ You joined with ${weapon === 'snowball' ? '❄️ Snowball' : weapon === 'icicle' ? '🧊 Icicle' : '🧤 Mittens'}!`, ephemeral: true });
        }
        
        else if (interaction.customId.startsWith('duel_start_')) {
            const lobbyId = interaction.customId.replace('duel_start_', '');
            const lobby = duelLobbies.get(lobbyId);
            
            if (!lobby) {
                return interaction.reply({ content: '❌ This duel lobby has expired!', ephemeral: true });
            }
            
            if (interaction.user.id !== lobby.creator) {
                return interaction.reply({ content: '❌ Only the creator can start the duel!', ephemeral: true });
            }
            
            await interaction.update({ content: '🎮 Starting duel...', components: [] });
            await resolveDuel(lobbyId, interaction.channel);
        }
        
        else if (interaction.customId.startsWith('duel_cancel_')) {
            const lobbyId = interaction.customId.replace('duel_cancel_', '');
            const lobby = duelLobbies.get(lobbyId);
            
            if (!lobby) {
                return interaction.reply({ content: '❌ This duel lobby has expired!', ephemeral: true });
            }
            
            if (interaction.user.id !== lobby.creator) {
                return interaction.reply({ content: '❌ Only the creator can cancel the duel!', ephemeral: true });
            }
            
            duelLobbies.delete(lobbyId);
            await interaction.update({ content: '❌ Duel cancelled by creator.', embeds: [], components: [] });
        }
        
        else if (interaction.customId.startsWith('monster_attack_')) {
            const monsterId = interaction.customId.replace('monster_attack_', '');
            const monster = activeMonsters.get(monsterId);
            
            if (!monster) {
                return interaction.reply({ content: '❌ This monster is no longer active!', ephemeral: true });
            }
            
            const damage = Math.floor(Math.random() * 51) + 50;
            
            if (!monster.participants[interaction.user.id]) {
                monster.participants[interaction.user.id] = 0;
            }
            monster.participants[interaction.user.id] += damage;
            monster.currentHp -= damage;
            
            await interaction.reply({ content: `⚔️ You dealt **${damage} damage**! Monster HP: ${Math.max(0, monster.currentHp)}/${monster.maxHp}`, ephemeral: true });
            
            if (monster.currentHp <= 0 && activeMonsters.has(monsterId)) {
                await resolveMonster(monsterId, interaction.channel);
            }
        }
        
        else if (interaction.customId.startsWith('duel_decline_')) {
            const parts = interaction.customId.split('_');
            const challengerId = parts[2];
            const opponentId = parts[3];
            
            if (interaction.user.id !== opponentId) {
                return interaction.reply({ content: '❌ This duel is not for you!', ephemeral: true });
            }
            
            const embed = new EmbedBuilder()
                .setColor('#FF0000')
                .setTitle('⚔️ Duel Declined')
                .setDescription(`<@${opponentId}> declined the duel challenge.`)
                .setTimestamp();
            
            await interaction.update({ embeds: [embed], components: [] });
        }
        
    } catch (error) {
        console.error('Error handling interaction:', error);
        await interaction.reply({ content: '❌ An error occurred!', ephemeral: true }).catch(() => {});
    }
});

client.login(process.env.DISCORD_TOKEN);
