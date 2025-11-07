const { Client, GatewayIntentBits, EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle, AttachmentBuilder } = require('discord.js');
const db = require('./server/storage');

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
const PREFIX = '!';

const CHRISTMAS_25TH_ROLE_ID = '1433844612002218014';

const pendingConfirmations = new Map();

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
            const treeChannel = await client.channels.fetch(TREE_CHANNEL_ID).catch(() => channel);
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
    
    if (user.cooldowns.daily && now - user.cooldowns.daily < oneDayMs) {
        const timeLeft = oneDayMs - (now - user.cooldowns.daily);
        const hoursLeft = Math.floor(timeLeft / 3600000);
        const minutesLeft = Math.floor((timeLeft % 3600000) / 60000);
        return `⏰ Daily reward cooldown! Come back in ${hoursLeft}h ${minutesLeft}m.`;
    }
    
    if (!user.cooldowns.daily || now - user.cooldowns.daily < oneDayMs * 2) {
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
                        const role = guild.roles.cache.get(CHRISTMAS_25TH_ROLE_ID);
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

client.on('ready', async () => {
    console.log(`✅ Logged in as ${client.user.tag}!`);
    
    try {
        await db.initDatabase();
        console.log('✅ Database initialized successfully');
        
        await checkChristmas25thGift();
        
        setInterval(checkChristmas25thGift, 3600000);
        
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
        if (!user.frozen && (!user.cooldowns.chat || now - user.cooldowns.chat >= chatCooldown)) {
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
        
        else if (command === 'snowangel') {
            const cooldownTime = 120000;
            const now = Date.now();
            
            if (user.cooldowns.snowangel && now - user.cooldowns.snowangel < cooldownTime) {
                const timeLeft = Math.ceil((cooldownTime - (now - user.cooldowns.snowangel)) / 1000);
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
            
            if (user.cooldowns.iceskate && now - user.cooldowns.iceskate < cooldownTime) {
                const timeLeft = Math.ceil((cooldownTime - (now - user.cooldowns.iceskate)) / 1000);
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
            
            if (user.cooldowns.caroling && now - user.cooldowns.caroling < cooldownTime) {
                const timeLeft = Math.ceil((cooldownTime - (now - user.cooldowns.caroling)) / 1000 / 60);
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
            
            if (user.cooldowns.mistletoe && now - user.cooldowns.mistletoe < cooldownTime) {
                const timeLeft = Math.ceil((cooldownTime - (now - user.cooldowns.mistletoe)) / 1000 / 60);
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
            
            if (user.cooldowns.sledding && now - user.cooldowns.sledding < cooldownTime) {
                const timeLeft = Math.ceil((cooldownTime - (now - user.cooldowns.sledding)) / 1000 / 60);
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
                .setTitle('🎄 Christmas Bot Commands - Page 1/3')
                .setDescription('Welcome to the Christmas Bot! Here are all available commands.')
                .addFields(
                    { name: '💰 Economy', value: '`!snowflakes [@user]` - Check balance\n`!daily` - Daily reward\n`!gift @user <amt> [msg]` - Gift snowflakes\n`!mine` - Mine snowflakes\n`!exchange <cookies>` - Exchange currency', inline: false },
                    { name: '🎄 Tree', value: '`!tree` - View community tree\n`!treemodifier <num>` - Set XP multiplier (admin)', inline: false },
                    { name: '🎮 Fun Commands', value: '`!snowangel` - Make a snow angel\n`!iceskate` - Go ice skating\n`!caroling` - Sing carols\n`!mistletoe @user` - Share mistletoe\n`!sledding` - Go sledding', inline: false }
                )
                .setFooter({ text: 'Page 1/3 • Use the buttons to navigate' });
            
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
        
    } catch (error) {
        console.error('Error handling command:', error);
        await message.reply('❌ An error occurred while processing your command.').catch(() => {});
    }
});

client.on('interactionCreate', async (interaction) => {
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
                .setTitle('🎄 Christmas Bot Commands - Page 2/3')
                .addFields(
                    { name: '😇 Nice & Naughty', value: '`!nicelist` - View nice list\n`!naughtylist` - View naughty list\n`!addnicepoints @user <amt>` - Add nice points (admin)\n`!removenicepoints @user <amt>` - Remove nice points (admin)\n`!addnaughtypoints @user <amt>` - Add naughty points (admin)\n`!removenaughtypoints @user <amt>` - Remove naughty points (admin)', inline: false },
                    { name: '🛠️ Admin Commands', value: '`!setup` - Advanced bot setup (admin)\n`!removesnowflakes @user <amt>` - Remove snowflakes (admin)\n`!removecookies @user <amt>` - Remove cookies (admin)\n`!givesnowflakes @user <amt>` - Give snowflakes (admin)\n`!givecookies @user <amt>` - Give cookies (admin)', inline: false }
                )
                .setFooter({ text: 'Page 2/3 • Use the buttons to navigate' });
            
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
                .setTitle('🎄 Christmas Bot Commands - Page 1/3')
                .setDescription('Welcome to the Christmas Bot! Here are all available commands.')
                .addFields(
                    { name: '💰 Economy', value: '`!snowflakes [@user]` - Check balance\n`!daily` - Daily reward\n`!gift @user <amt> [msg]` - Gift snowflakes\n`!mine` - Mine snowflakes\n`!exchange <cookies>` - Exchange currency', inline: false },
                    { name: '🎄 Tree', value: '`!tree` - View community tree\n`!treemodifier <num>` - Set XP multiplier (admin)', inline: false },
                    { name: '🎮 Fun Commands', value: '`!snowangel` - Make a snow angel\n`!iceskate` - Go ice skating\n`!caroling` - Sing carols\n`!mistletoe @user` - Share mistletoe\n`!sledding` - Go sledding', inline: false }
                )
                .setFooter({ text: 'Page 1/3 • Use the buttons to navigate' });
            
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
                .setTitle('🎄 Christmas Bot Commands - Page 3/3')
                .addFields(
                    { name: '🎁 Special Features', value: '• **Naughty/Nice System**: Users with 3+ naughty points get 50% reduced rewards!\n• **Christmas Day**: On December 25th, everyone gets special rewards automatically!\n• **?warn Integration**: When someone is warned with ?warn, they get 1 naughty point', inline: false },
                    { name: '📊 Database', value: 'All data is now stored in PostgreSQL for better performance and reliability!', inline: false },
                    { name: '🎄 Auto Events', value: 'Weather events, tree growth, and special Christmas events happen automatically!', inline: false }
                )
                .setFooter({ text: 'Page 3/3 • Have fun and Happy Holidays!' });
            
            const row = new ActionRowBuilder()
                .addComponents(
                    new ButtonBuilder()
                        .setCustomId('help_page_2')
                        .setLabel('◀ Previous')
                        .setStyle(ButtonStyle.Secondary)
                );
            
            await interaction.update({ embeds: [embed3], components: [row] });
        }
        
        else if (interaction.customId.startsWith('setup_')) {
            if (!interaction.member.permissions.has('Administrator')) {
                return interaction.reply({ content: '❌ Admin only!', ephemeral: true });
            }
            
            const category = interaction.customId.replace('setup_', '');
            
            const responses = {
                channels: 'Channel configuration would go here. (Feature in development)',
                roles: 'Role configuration would go here. (Feature in development)',
                economy: 'Economy settings would go here. (Feature in development)',
                tree: 'Tree settings would go here. (Feature in development)',
                events: 'Event settings would go here. (Feature in development)',
                advanced: 'Advanced settings would go here. (Feature in development)'
            };
            
            await interaction.reply({ content: `⚙️ ${responses[category]}`, ephemeral: true });
        }
        
    } catch (error) {
        console.error('Error handling interaction:', error);
        await interaction.reply({ content: '❌ An error occurred!', ephemeral: true }).catch(() => {});
    }
});

client.login(process.env.DISCORD_TOKEN);
