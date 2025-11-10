const { Pool } = require('pg');

const poolConfig = process.env.DATABASE_URL ? {
  connectionString: process.env.DATABASE_URL,
  ssl: process.env.NODE_ENV === 'production' ? { rejectUnauthorized: false } : false
} : {
  host: process.env.PGHOST || process.env.REPLIT_DB_PROXY_HOST,
  port: process.env.PGPORT || 5432,
  user: process.env.PGUSER,
  password: process.env.PGPASSWORD,
  database: process.env.PGDATABASE,
  ssl: process.env.NODE_ENV === 'production' ? { rejectUnauthorized: false } : false
};

console.log('Database config:', poolConfig.connectionString ? 'Using CONNECTION_STRING' : 'Using individual variables');
console.log('Host:', poolConfig.host);

const pool = new Pool(poolConfig);

async function initDatabase() {
  const client = await pool.connect();
  try {
    await client.query(`
      CREATE TABLE IF NOT EXISTS users (
        user_id TEXT PRIMARY KEY,
        snowflakes INTEGER NOT NULL DEFAULT 0,
        cookies INTEGER NOT NULL DEFAULT 0,
        nice_points INTEGER NOT NULL DEFAULT 0,
        naughty_points INTEGER NOT NULL DEFAULT 0,
        inventory JSONB NOT NULL DEFAULT '[]'::jsonb,
        equipped_items JSONB NOT NULL DEFAULT '[]'::jsonb,
        upgrades JSONB NOT NULL DEFAULT '[]'::jsonb,
        achievements JSONB NOT NULL DEFAULT '[]'::jsonb,
        materials JSONB NOT NULL DEFAULT '{}'::jsonb,
        gingerbread_parts JSONB NOT NULL DEFAULT '[]'::jsonb,
        wrapped_gifts JSONB NOT NULL DEFAULT '[]'::jsonb,
        hot_chocolate_ingredients JSONB NOT NULL DEFAULT '{}'::jsonb,
        quest_progress JSONB NOT NULL DEFAULT '{}'::jsonb,
        
        total_snowflakes INTEGER NOT NULL DEFAULT 0,
        total_cookies INTEGER NOT NULL DEFAULT 0,
        total_chats INTEGER NOT NULL DEFAULT 0,
        tree_contributions INTEGER NOT NULL DEFAULT 0,
        
        snowballs_thrown INTEGER NOT NULL DEFAULT 0,
        snowball_hits INTEGER NOT NULL DEFAULT 0,
        snowball_damage INTEGER NOT NULL DEFAULT 0,
        duels_won INTEGER NOT NULL DEFAULT 0,
        duels_lost INTEGER NOT NULL DEFAULT 0,
        
        daily_streak INTEGER NOT NULL DEFAULT 0,
        prestige_level INTEGER NOT NULL DEFAULT 0,
        
        last_daily BIGINT DEFAULT 0,
        last_mine BIGINT DEFAULT 0,
        last_trivia BIGINT DEFAULT 0,
        last_snowball BIGINT DEFAULT 0,
        last_duel BIGINT DEFAULT 0,
        last_build_snowman BIGINT DEFAULT 0,
        last_craft BIGINT DEFAULT 0,
        last_wrap BIGINT DEFAULT 0,
        last_brew BIGINT DEFAULT 0,
        last_gamble BIGINT DEFAULT 0,
        last_blackjack BIGINT DEFAULT 0,
        last_roulette BIGINT DEFAULT 0,
        last_chat BIGINT DEFAULT 0,
        last_advent_claim BIGINT DEFAULT 0,
        last_snowangel BIGINT DEFAULT 0,
        last_iceskate BIGINT DEFAULT 0,
        last_caroling BIGINT DEFAULT 0,
        last_mistletoe BIGINT DEFAULT 0,
        last_sledding BIGINT DEFAULT 0,
        last_sendgift BIGINT DEFAULT 0,
        last_deliver BIGINT DEFAULT 0,
        last_lyricguess BIGINT DEFAULT 0,
        last_gingerbread BIGINT DEFAULT 0,
        last_icefishing BIGINT DEFAULT 0,
        last_santahat BIGINT DEFAULT 0,
        last_wreath BIGINT DEFAULT 0,
        last_lights BIGINT DEFAULT 0,
        last_reindeer BIGINT DEFAULT 0,
        last_ornament BIGINT DEFAULT 0,
        last_stockings BIGINT DEFAULT 0,
        last_chimney BIGINT DEFAULT 0,
        last_workshop BIGINT DEFAULT 0,
        last_elves BIGINT DEFAULT 0,
        last_cookies_game BIGINT DEFAULT 0,
        last_presents BIGINT DEFAULT 0,
        last_tinsel BIGINT DEFAULT 0,
        last_nutcracker BIGINT DEFAULT 0,
        last_bells BIGINT DEFAULT 0,
        last_item_find BIGINT DEFAULT 0,
        
        snowball_misses INTEGER NOT NULL DEFAULT 0,
        snowball_dodges INTEGER NOT NULL DEFAULT 0,
        found_items JSONB NOT NULL DEFAULT '[]'::jsonb,
        missions_completed JSONB NOT NULL DEFAULT '[]'::jsonb,
        active_missions JSONB NOT NULL DEFAULT '[]'::jsonb,
        
        frozen BOOLEAN NOT NULL DEFAULT FALSE,
        god_mode BOOLEAN NOT NULL DEFAULT FALSE,
        
        created_at TIMESTAMP NOT NULL DEFAULT NOW(),
        updated_at TIMESTAMP NOT NULL DEFAULT NOW()
      );

      CREATE TABLE IF NOT EXISTS game_state (
        id TEXT PRIMARY KEY,
        data JSONB NOT NULL,
        updated_at TIMESTAMP NOT NULL DEFAULT NOW()
      );

      CREATE TABLE IF NOT EXISTS naughty_nice_log (
        id SERIAL PRIMARY KEY,
        user_id TEXT NOT NULL,
        points INTEGER NOT NULL,
        type TEXT NOT NULL,
        reason TEXT,
        admin_id TEXT,
        created_at TIMESTAMP NOT NULL DEFAULT NOW()
      );

      CREATE TABLE IF NOT EXISTS gift_log (
        id SERIAL PRIMARY KEY,
        sender_id TEXT NOT NULL,
        recipient_id TEXT NOT NULL,
        amount INTEGER NOT NULL,
        currency TEXT NOT NULL,
        created_at TIMESTAMP NOT NULL DEFAULT NOW()
      );

      CREATE TABLE IF NOT EXISTS admin_actions (
        id SERIAL PRIMARY KEY,
        admin_id TEXT NOT NULL,
        action TEXT NOT NULL,
        target_user_id TEXT,
        details JSONB,
        created_at TIMESTAMP NOT NULL DEFAULT NOW()
      );

      CREATE INDEX IF NOT EXISTS idx_naughty_nice_user ON naughty_nice_log(user_id);
      CREATE INDEX IF NOT EXISTS idx_gift_log_sender ON gift_log(sender_id);
      CREATE INDEX IF NOT EXISTS idx_gift_log_recipient ON gift_log(recipient_id);
      CREATE INDEX IF NOT EXISTS idx_users_nice_points ON users(nice_points DESC);
      CREATE INDEX IF NOT EXISTS idx_users_naughty_points ON users(naughty_points DESC);
    `);
    
    await client.query(`
      DO $$ 
      BEGIN
        BEGIN ALTER TABLE users ADD COLUMN IF NOT EXISTS last_snowangel BIGINT DEFAULT 0; EXCEPTION WHEN OTHERS THEN NULL; END;
        BEGIN ALTER TABLE users ADD COLUMN IF NOT EXISTS last_iceskate BIGINT DEFAULT 0; EXCEPTION WHEN OTHERS THEN NULL; END;
        BEGIN ALTER TABLE users ADD COLUMN IF NOT EXISTS last_caroling BIGINT DEFAULT 0; EXCEPTION WHEN OTHERS THEN NULL; END;
        BEGIN ALTER TABLE users ADD COLUMN IF NOT EXISTS last_mistletoe BIGINT DEFAULT 0; EXCEPTION WHEN OTHERS THEN NULL; END;
        BEGIN ALTER TABLE users ADD COLUMN IF NOT EXISTS last_sledding BIGINT DEFAULT 0; EXCEPTION WHEN OTHERS THEN NULL; END;
        BEGIN ALTER TABLE users ADD COLUMN IF NOT EXISTS last_sendgift BIGINT DEFAULT 0; EXCEPTION WHEN OTHERS THEN NULL; END;
        BEGIN ALTER TABLE users ADD COLUMN IF NOT EXISTS last_deliver BIGINT DEFAULT 0; EXCEPTION WHEN OTHERS THEN NULL; END;
        BEGIN ALTER TABLE users ADD COLUMN IF NOT EXISTS last_lyricguess BIGINT DEFAULT 0; EXCEPTION WHEN OTHERS THEN NULL; END;
        BEGIN ALTER TABLE users ADD COLUMN IF NOT EXISTS last_gingerbread BIGINT DEFAULT 0; EXCEPTION WHEN OTHERS THEN NULL; END;
        BEGIN ALTER TABLE users ADD COLUMN IF NOT EXISTS last_icefishing BIGINT DEFAULT 0; EXCEPTION WHEN OTHERS THEN NULL; END;
        BEGIN ALTER TABLE users ADD COLUMN IF NOT EXISTS last_santahat BIGINT DEFAULT 0; EXCEPTION WHEN OTHERS THEN NULL; END;
        BEGIN ALTER TABLE users ADD COLUMN IF NOT EXISTS last_wreath BIGINT DEFAULT 0; EXCEPTION WHEN OTHERS THEN NULL; END;
        BEGIN ALTER TABLE users ADD COLUMN IF NOT EXISTS last_lights BIGINT DEFAULT 0; EXCEPTION WHEN OTHERS THEN NULL; END;
        BEGIN ALTER TABLE users ADD COLUMN IF NOT EXISTS last_reindeer BIGINT DEFAULT 0; EXCEPTION WHEN OTHERS THEN NULL; END;
        BEGIN ALTER TABLE users ADD COLUMN IF NOT EXISTS last_ornament BIGINT DEFAULT 0; EXCEPTION WHEN OTHERS THEN NULL; END;
        BEGIN ALTER TABLE users ADD COLUMN IF NOT EXISTS last_stockings BIGINT DEFAULT 0; EXCEPTION WHEN OTHERS THEN NULL; END;
        BEGIN ALTER TABLE users ADD COLUMN IF NOT EXISTS last_chimney BIGINT DEFAULT 0; EXCEPTION WHEN OTHERS THEN NULL; END;
        BEGIN ALTER TABLE users ADD COLUMN IF NOT EXISTS last_workshop BIGINT DEFAULT 0; EXCEPTION WHEN OTHERS THEN NULL; END;
        BEGIN ALTER TABLE users ADD COLUMN IF NOT EXISTS last_elves BIGINT DEFAULT 0; EXCEPTION WHEN OTHERS THEN NULL; END;
        BEGIN ALTER TABLE users ADD COLUMN IF NOT EXISTS last_cookies_game BIGINT DEFAULT 0; EXCEPTION WHEN OTHERS THEN NULL; END;
        BEGIN ALTER TABLE users ADD COLUMN IF NOT EXISTS last_presents BIGINT DEFAULT 0; EXCEPTION WHEN OTHERS THEN NULL; END;
        BEGIN ALTER TABLE users ADD COLUMN IF NOT EXISTS last_tinsel BIGINT DEFAULT 0; EXCEPTION WHEN OTHERS THEN NULL; END;
        BEGIN ALTER TABLE users ADD COLUMN IF NOT EXISTS last_nutcracker BIGINT DEFAULT 0; EXCEPTION WHEN OTHERS THEN NULL; END;
        BEGIN ALTER TABLE users ADD COLUMN IF NOT EXISTS last_bells BIGINT DEFAULT 0; EXCEPTION WHEN OTHERS THEN NULL; END;
        BEGIN ALTER TABLE users ADD COLUMN IF NOT EXISTS last_item_find BIGINT DEFAULT 0; EXCEPTION WHEN OTHERS THEN NULL; END;
        BEGIN ALTER TABLE users ADD COLUMN IF NOT EXISTS snowball_misses INTEGER DEFAULT 0; EXCEPTION WHEN OTHERS THEN NULL; END;
        BEGIN ALTER TABLE users ADD COLUMN IF NOT EXISTS snowball_dodges INTEGER DEFAULT 0; EXCEPTION WHEN OTHERS THEN NULL; END;
        BEGIN ALTER TABLE users ADD COLUMN IF NOT EXISTS found_items JSONB DEFAULT '[]'::jsonb; EXCEPTION WHEN OTHERS THEN NULL; END;
        BEGIN ALTER TABLE users ADD COLUMN IF NOT EXISTS missions_completed JSONB DEFAULT '[]'::jsonb; EXCEPTION WHEN OTHERS THEN NULL; END;
        BEGIN ALTER TABLE users ADD COLUMN IF NOT EXISTS active_missions JSONB DEFAULT '[]'::jsonb; EXCEPTION WHEN OTHERS THEN NULL; END;
        BEGIN ALTER TABLE users ADD COLUMN IF NOT EXISTS profit_mode BOOLEAN DEFAULT FALSE; EXCEPTION WHEN OTHERS THEN NULL; END;
      END $$;
    `);
    
    console.log('✅ Database tables created successfully');
  } finally {
    client.release();
  }
}

async function getUser(userId) {
  const result = await pool.query('SELECT * FROM users WHERE user_id = $1', [userId]);
  
  if (result.rows.length === 0) {
    const newUser = {
      user_id: userId,
      snowflakes: 0,
      cookies: 0,
      nice_points: 0,
      naughty_points: 0,
      inventory: [],
      equipped_items: [],
      upgrades: [],
      achievements: [],
      materials: {},
      gingerbread_parts: [],
      wrapped_gifts: [],
      hot_chocolate_ingredients: {},
      quest_progress: {},
      total_snowflakes: 0,
      total_cookies: 0,
      total_chats: 0,
      tree_contributions: 0,
      snowballs_thrown: 0,
      snowball_hits: 0,
      snowball_damage: 0,
      duels_won: 0,
      duels_lost: 0,
      daily_streak: 0,
      prestige_level: 0,
      last_daily: 0,
      last_mine: 0,
      last_trivia: 0,
      last_snowball: 0,
      last_duel: 0,
      last_build_snowman: 0,
      last_craft: 0,
      last_wrap: 0,
      last_brew: 0,
      last_gamble: 0,
      last_blackjack: 0,
      last_roulette: 0,
      last_chat: 0,
      last_advent_claim: 0,
      last_snowangel: 0,
      last_iceskate: 0,
      last_caroling: 0,
      last_mistletoe: 0,
      last_sledding: 0,
      frozen: false,
      god_mode: false
    };
    
    await pool.query(`
      INSERT INTO users (
        user_id, snowflakes, cookies, nice_points, naughty_points,
        inventory, equipped_items, upgrades, achievements, materials,
        gingerbread_parts, wrapped_gifts, hot_chocolate_ingredients, quest_progress,
        total_snowflakes, total_cookies, total_chats, tree_contributions,
        snowballs_thrown, snowball_hits, snowball_damage, duels_won, duels_lost,
        daily_streak, prestige_level,
        last_daily, last_mine, last_trivia, last_snowball, last_duel,
        last_build_snowman, last_craft, last_wrap, last_brew, last_gamble,
        last_blackjack, last_roulette, last_chat, last_advent_claim,
        last_snowangel, last_iceskate, last_caroling, last_mistletoe, last_sledding,
        frozen, god_mode
      ) VALUES (
        $1, $2, $3, $4, $5, $6, $7, $8, $9, $10,
        $11, $12, $13, $14, $15, $16, $17, $18,
        $19, $20, $21, $22, $23, $24, $25,
        $26, $27, $28, $29, $30, $31, $32, $33,
        $34, $35, $36, $37, $38, $39, $40, $41,
        $42, $43, $44, $45, $46
      )
    `, [
      userId, 0, 0, 0, 0,
      JSON.stringify([]), JSON.stringify([]), JSON.stringify([]), JSON.stringify([]), JSON.stringify({}),
      JSON.stringify([]), JSON.stringify([]), JSON.stringify({}), JSON.stringify({}),
      0, 0, 0, 0,
      0, 0, 0, 0, 0,
      0, 0,
      0, 0, 0, 0, 0,
      0, 0, 0, 0, 0,
      0, 0, 0, 0,
      0, 0, 0, 0, 0,
      false, false
    ]);
    
    return newUser;
  }
  
  const user = result.rows[0];
  return {
    ...user,
    cooldowns: {
      daily: user.last_daily,
      mine: user.last_mine,
      trivia: user.last_trivia,
      snowball: user.last_snowball,
      duel: user.last_duel,
      buildSnowman: user.last_build_snowman,
      craft: user.last_craft,
      wrap: user.last_wrap,
      brew: user.last_brew,
      gamble: user.last_gamble,
      blackjack: user.last_blackjack,
      roulette: user.last_roulette,
      chat: user.last_chat,
      adventClaim: user.last_advent_claim
    }
  };
}

async function updateUser(userId, updates) {
  const setClauses = [];
  const values = [];
  let paramIndex = 1;
  
  for (const [key, value] of Object.entries(updates)) {
    const dbKey = key.replace(/([A-Z])/g, '_$1').toLowerCase();
    setClauses.push(`${dbKey} = $${paramIndex}`);
    
    if (typeof value === 'object' && !Array.isArray(value) && value !== null) {
      values.push(JSON.stringify(value));
    } else if (Array.isArray(value)) {
      values.push(JSON.stringify(value));
    } else {
      values.push(value);
    }
    paramIndex++;
  }
  
  if (setClauses.length === 0) return;
  
  values.push(userId);
  
  const query = `
    UPDATE users 
    SET ${setClauses.join(', ')}, updated_at = NOW()
    WHERE user_id = $${paramIndex}
  `;
  
  await pool.query(query, values);
}

async function getGameState(stateId = 'main') {
  const result = await pool.query('SELECT data FROM game_state WHERE id = $1', [stateId]);
  
  if (result.rows.length === 0) {
    const defaultState = {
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
      adventCalendar: {},
      hotChocolateShop: {},
      workshops: {},
      gingerbreadCompetitions: [],
      christmas25thGiftGiven: false
    };
    
    await pool.query(
      'INSERT INTO game_state (id, data) VALUES ($1, $2)',
      [stateId, JSON.stringify(defaultState)]
    );
    
    return defaultState;
  }
  
  return result.rows[0].data;
}

async function updateGameState(stateId = 'main', data) {
  await pool.query(
    'UPDATE game_state SET data = $1, updated_at = NOW() WHERE id = $2',
    [JSON.stringify(data), stateId]
  );
}

async function addNaughtyNicePoints(userId, points, type, reason = null, adminId = null) {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    
    await client.query(
      'INSERT INTO naughty_nice_log (user_id, points, type, reason, admin_id) VALUES ($1, $2, $3, $4, $5)',
      [userId, points, type, reason, adminId]
    );
    
    if (type === 'nice') {
      await client.query(
        'UPDATE users SET nice_points = nice_points + $1, updated_at = NOW() WHERE user_id = $2',
        [points, userId]
      );
    } else if (type === 'naughty') {
      await client.query(
        'UPDATE users SET naughty_points = naughty_points + $1, updated_at = NOW() WHERE user_id = $2',
        [points, userId]
      );
    }
    
    await client.query('COMMIT');
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
}

async function getNiceList(limit = 10) {
  const result = await pool.query(
    'SELECT user_id, nice_points, naughty_points FROM users WHERE nice_points > 0 ORDER BY nice_points DESC LIMIT $1',
    [limit]
  );
  return result.rows;
}

async function getNaughtyList(limit = 10) {
  const result = await pool.query(
    'SELECT user_id, naughty_points, nice_points FROM users WHERE naughty_points > 0 ORDER BY naughty_points DESC LIMIT $1',
    [limit]
  );
  return result.rows;
}

async function logAdminAction(adminId, action, targetUserId = null, details = null) {
  await pool.query(
    'INSERT INTO admin_actions (admin_id, action, target_user_id, details) VALUES ($1, $2, $3, $4)',
    [adminId, action, targetUserId, JSON.stringify(details)]
  );
}

async function logGift(senderId, recipientId, amount, currency) {
  await pool.query(
    'INSERT INTO gift_log (sender_id, recipient_id, amount, currency) VALUES ($1, $2, $3, $4)',
    [senderId, recipientId, amount, currency]
  );
}

async function getAllUsers() {
  const result = await pool.query('SELECT * FROM users');
  return result.rows;
}

module.exports = {
  pool,
  initDatabase,
  getUser,
  updateUser,
  getGameState,
  updateGameState,
  addNaughtyNicePoints,
  getNiceList,
  getNaughtyList,
  logAdminAction,
  logGift,
  getAllUsers
};
