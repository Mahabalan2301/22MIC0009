// Database configuration
require('dotenv').config();
const { Pool } = require('pg');
const Logger = require('../../../logging_middleware/logger');

const logger = new Logger();

const pool = new Pool({
  user: process.env.DB_USER || 'postgres',
  password: process.env.DB_PASSWORD || 'password',
  host: process.env.DB_HOST || 'localhost',
  port: process.env.DB_PORT || 5432,
  database: process.env.DB_NAME || 'notification_db'
});

pool.on('error', async (err) => {
  await logger.Log(
    'backend',
    'error',
    'db-pool',
    'Unexpected error on idle client',
    { error: err.message }
  );
});

pool.on('connect', async () => {
  await logger.Log(
    'backend',
    'info',
    'db-pool',
    'New database connection established',
    { host: process.env.DB_HOST }
  );
});

// Test connection on startup
pool.query('SELECT NOW()', async (err, result) => {
  if (err) {
    await logger.Log(
      'backend',
      'error',
      'db-connection',
      'Database connection failed',
      { error: err.message }
    );
    console.error('Database connection failed:', err);
  } else {
    await logger.Log(
      'backend',
      'info',
      'db-connection',
      'Database connected successfully',
      { timestamp: result.rows[0].now }
    );
  }
});

module.exports = pool;
