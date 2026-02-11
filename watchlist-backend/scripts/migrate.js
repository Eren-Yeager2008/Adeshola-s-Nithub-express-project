/**
 * Database migration script
 * Creates all required tables
 */

const { query, testConnection, close } = require('../src/config/database');
const logger = require('../src/config/logger');

const migrations = [
  {
    name: 'Create users table',
    sql: `
      CREATE TABLE IF NOT EXISTS users (
        id UUID PRIMARY KEY,
        email VARCHAR(255) UNIQUE NOT NULL,
        password VARCHAR(255) NOT NULL,
        name VARCHAR(100) NOT NULL,
        is_verified BOOLEAN DEFAULT FALSE,
        verification_token VARCHAR(255),
        reset_password_token VARCHAR(255),
        reset_password_expires TIMESTAMP,
        created_at TIMESTAMP DEFAULT NOW(),
        updated_at TIMESTAMP DEFAULT NOW()
      );
      
      CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);
      CREATE INDEX IF NOT EXISTS idx_users_verification_token ON users(verification_token);
      CREATE INDEX IF NOT EXISTS idx_users_reset_token ON users(reset_password_token);
    `
  },
  {
    name: 'Create want_to_watch table',
    sql: `
      CREATE TABLE IF NOT EXISTS want_to_watch (
        id UUID PRIMARY KEY,
        user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        imdb_id VARCHAR(50) NOT NULL,
        title VARCHAR(255) NOT NULL,
        year VARCHAR(10),
        poster TEXT,
        genre VARCHAR(255),
        notes TEXT,
        added_at TIMESTAMP DEFAULT NOW(),
        UNIQUE(user_id, imdb_id)
      );
      
      CREATE INDEX IF NOT EXISTS idx_want_to_watch_user_id ON want_to_watch(user_id);
      CREATE INDEX IF NOT EXISTS idx_want_to_watch_imdb_id ON want_to_watch(imdb_id);
      CREATE INDEX IF NOT EXISTS idx_want_to_watch_added_at ON want_to_watch(added_at);
    `
  },
  {
    name: 'Create already_watched table',
    sql: `
      CREATE TABLE IF NOT EXISTS already_watched (
        id UUID PRIMARY KEY,
        user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        imdb_id VARCHAR(50) NOT NULL,
        title VARCHAR(255) NOT NULL,
        year VARCHAR(10),
        poster TEXT,
        genre VARCHAR(255),
        rating INTEGER CHECK (rating >= 1 AND rating <= 10),
        notes TEXT,
        watched_at TIMESTAMP DEFAULT NOW(),
        added_at TIMESTAMP DEFAULT NOW(),
        UNIQUE(user_id, imdb_id)
      );
      
      CREATE INDEX IF NOT EXISTS idx_already_watched_user_id ON already_watched(user_id);
      CREATE INDEX IF NOT EXISTS idx_already_watched_imdb_id ON already_watched(imdb_id);
      CREATE INDEX IF NOT EXISTS idx_already_watched_watched_at ON already_watched(watched_at);
      CREATE INDEX IF NOT EXISTS idx_already_watched_rating ON already_watched(rating);
    `
  }
];

/**
 * Run all migrations
 */
const runMigrations = async () => {
  try {
    logger.info('Starting database migrations...');
    
    // Test connection first
    const connected = await testConnection();
    if (!connected) {
      throw new Error('Failed to connect to database');
    }
    
    // Run each migration
    for (const migration of migrations) {
      logger.info(`Running migration: ${migration.name}`);
      await query(migration.sql);
      logger.info(`✓ ${migration.name} completed`);
    }
    
    logger.info('All migrations completed successfully!');
  } catch (error) {
    logger.error({ err: error }, 'Migration failed');
    throw error;
  } finally {
    await close();
  }
};

/**
 * Rollback all tables (USE WITH CAUTION)
 */
const rollback = async () => {
  try {
    logger.warn('Starting database rollback...');
    
    const connected = await testConnection();
    if (!connected) {
      throw new Error('Failed to connect to database');
    }
    
    await query('DROP TABLE IF EXISTS already_watched CASCADE;');
    await query('DROP TABLE IF EXISTS want_to_watch CASCADE;');
    await query('DROP TABLE IF EXISTS users CASCADE;');
    
    logger.warn('All tables dropped!');
  } catch (error) {
    logger.error({ err: error }, 'Rollback failed');
    throw error;
  } finally {
    await close();
  }
};

// Run migrations if called directly
if (require.main === module) {
  const command = process.argv[2];
  
  if (command === 'rollback') {
    rollback()
      .then(() => process.exit(0))
      .catch(() => process.exit(1));
  } else {
    runMigrations()
      .then(() => process.exit(0))
      .catch(() => process.exit(1));
  }
}

module.exports = { runMigrations, rollback };
