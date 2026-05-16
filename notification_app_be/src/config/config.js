// Configuration file
module.exports = {
  server: {
    port: process.env.PORT || 5000,
    environment: process.env.NODE_ENV || 'development'
  },
  database: {
    user: process.env.DB_USER || 'postgres',
    password: process.env.DB_PASSWORD || 'password',
    host: process.env.DB_HOST || 'localhost',
    port: process.env.DB_PORT || 5432,
    database: process.env.DB_NAME || 'notification_db'
  },
  logging: {
    apiUrl: process.env.LOG_API_URL || 'http://localhost:3000/logs',
    accessToken: process.env.ACCESS_TOKEN || null,
    level: process.env.LOG_LEVEL || 'info'
  }
};
