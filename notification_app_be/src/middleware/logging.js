const Logger = require('../../../logging_middleware/logger');

const logger = new Logger();

async function loggingMiddleware(req, res, next) {
  try {
    await logger.Log(
      'backend',
      'info',
      'middleware',
      `Incoming ${req.method} request`,
      {
        path: req.path,
        method: req.method,
        ip: req.ip,
        timestamp: new Date().toISOString()
      }
    );
  } catch (error) {
    console.error('Logging middleware error:', error);
  }

  // Continue to next middleware/route
  next();
}

module.exports = loggingMiddleware;
