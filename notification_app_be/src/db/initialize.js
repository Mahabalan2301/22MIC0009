const pool = require('./connection');
const Logger = require('../../logging_middleware/index.js');

/**
 * Database Initialization Module
 * Ensures all required tables exist before app starts
 */

async function initializeDatabase() {
  const startTime = Date.now();
  
  try {
    await Logger.Log('backend', 'info', 'database', 'Starting database initialization...');
    
    // Check if tables exist
    const tableCheckQuery = `
      SELECT table_name 
      FROM information_schema.tables 
      WHERE table_schema = 'public' 
      AND table_type = 'BASE TABLE'
    `;
    
    const result = await pool.query(tableCheckQuery);
    const existingTables = result.rows.map(row => row.table_name);
    
    await Logger.Log('backend', 'info', 'database', `Found ${existingTables.length} existing tables`);
    
    // Define required tables
    const requiredTables = [
      'users',
      'vehicles',
      'maintenance_schedules',
      'schedule_reminders',
      'notifications'
    ];
    
    // Check for missing tables
    const missingTables = requiredTables.filter(table => !existingTables.includes(table));
    
    if (missingTables.length > 0) {
      await Logger.Log('backend', 'warn', 'database', 
        `Missing tables: ${missingTables.join(', ')}. Please run database-schema.sql`
      );
      
      console.warn('\n⚠️  WARNING: Database tables are missing!');
      console.warn('Run this command to initialize the database:');
      console.warn(`  psql -U ${process.env.DB_USER} -d ${process.env.DB_NAME} -f database-schema.sql\n`);
      
      return {
        initialized: false,
        message: 'Database not fully initialized',
        missingTables,
        existingTables
      };
    }
    
    // Check for required views
    const viewCheckQuery = `
      SELECT table_name 
      FROM information_schema.views 
      WHERE table_schema = 'public'
    `;
    
    const viewResult = await pool.query(viewCheckQuery);
    const existingViews = viewResult.rows.map(row => row.table_name);
    
    const requiredViews = [
      'pending_schedules',
      'overdue_schedules',
      'upcoming_schedules',
      'high_priority_schedules',
      'maintenance_cost_summary',
      'pending_reminders'
    ];
    
    const missingViews = requiredViews.filter(view => !existingViews.includes(view));
    
    if (missingViews.length > 0) {
      await Logger.Log('backend', 'warn', 'database', 
        `Missing views: ${missingViews.join(', ')}. Database functionality may be limited`
      );
    }
    
    // Get table statistics
    const statsQuery = `
      SELECT 
        schemaname,
        tablename,
        n_live_tup as row_count,
        pg_size_pretty(pg_total_relation_size(schemaname||'.'||tablename)) as size
      FROM pg_stat_user_tables
      WHERE schemaname = 'public'
      ORDER BY tablename
    `;
    
    const statsResult = await pool.query(statsQuery);
    const tableStats = statsResult.rows;
    
    // Log statistics
    await Logger.Log('backend', 'info', 'database', 'Database initialization successful', {
      tables: existingTables.length,
      views: existingViews.length,
      duration: Date.now() - startTime
    });
    
    // Log detailed stats
    for (const stat of tableStats) {
      console.log(`  ✓ ${stat.tablename.padEnd(25)} | ${stat.row_count} rows | ${stat.size}`);
    }
    
    return {
      initialized: true,
      message: 'Database initialized successfully',
      tables: {
        total: existingTables.length,
        names: existingTables,
        stats: tableStats
      },
      views: {
        total: existingViews.length,
        names: existingViews,
        missing: missingViews
      },
      duration: Date.now() - startTime
    };
    
  } catch (error) {
    await Logger.Log('backend', 'error', 'database', 
      `Database initialization failed: ${error.message}`, 
      { error: error.toString() }
    );
    
    console.error('\n❌ Database Initialization Error:');
    console.error(`  ${error.message}\n`);
    
    return {
      initialized: false,
      message: error.message,
      error: error.toString()
    };
  }
}

/**
 * Check database connectivity
 */
async function checkDatabaseConnection() {
  try {
    const result = await pool.query('SELECT NOW()');
    await Logger.Log('backend', 'info', 'database', 'Database connection successful');
    return { connected: true };
  } catch (error) {
    await Logger.Log('backend', 'error', 'database', 
      `Database connection failed: ${error.message}`
    );
    return { connected: false, error: error.message };
  }
}

/**
 * Get database statistics
 */
async function getDatabaseStats() {
  try {
    const result = await pool.query(`
      SELECT 
        datname as database,
        pg_size_pretty(pg_database_size(datname)) as size,
        (SELECT count(*) FROM pg_stat_activity WHERE datname = current_database()) as active_connections
      FROM pg_database 
      WHERE datname = current_database()
    `);
    
    return result.rows[0];
  } catch (error) {
    await Logger.Log('backend', 'error', 'database', 'Failed to get database stats');
    return null;
  }
}

/**
 * Get table row counts
 */
async function getTableStats() {
  try {
    const result = await pool.query(`
      SELECT 
        schemaname,
        tablename,
        n_live_tup as rows,
        pg_size_pretty(pg_total_relation_size(schemaname||'.'||tablename)) as size
      FROM pg_stat_user_tables
      WHERE schemaname = 'public'
      ORDER BY tablename
    `);
    
    return result.rows;
  } catch (error) {
    await Logger.Log('backend', 'error', 'database', 'Failed to get table stats');
    return [];
  }
}

/**
 * Health check endpoint data
 */
async function getHealthStatus() {
  try {
    const connection = await checkDatabaseConnection();
    const initialization = await initializeDatabase();
    const stats = await getDatabaseStats();
    
    return {
      status: connection.connected && initialization.initialized ? 'healthy' : 'degraded',
      database: {
        connected: connection.connected,
        initialized: initialization.initialized,
        tables: initialization.tables?.total || 0,
        views: initialization.views?.total || 0
      },
      stats: stats || {}
    };
  } catch (error) {
    return {
      status: 'unhealthy',
      error: error.message
    };
  }
}

module.exports = {
  initializeDatabase,
  checkDatabaseConnection,
  getDatabaseStats,
  getTableStats,
  getHealthStatus
};
