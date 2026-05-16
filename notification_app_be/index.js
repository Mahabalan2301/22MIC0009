require('dotenv').config();
const Logger = require('./logging_middleware/logger');
const app = require('./src/app');

const logger = new Logger();
const PORT = process.env.PORT || 5000;

// Start server
app.listen(PORT, async () => {
  await logger.Log(
    'backend',
    'info',
    'server',
    'Notification Backend started',
    {
      port: PORT,
      environment: process.env.NODE_ENV || 'development',
      timestamp: new Date().toISOString()
    }
  );
  console.log(`Notification Backend running on port ${PORT}`);
  console.log(`Environment: ${process.env.NODE_ENV || 'development'}`);
});

module.exports = app;
