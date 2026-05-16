const Logger = require('../../../logging_middleware/logger');

const logger = new Logger();

class ValidationUtils {
  static validateVehicleId(vehicleId) {
    if (!vehicleId || typeof vehicleId !== 'string') {
      logger.Log('backend', 'warn', 'validator', 'Invalid vehicle ID provided', { vehicleId });
      return false;
    }
    return true;
  }

  static validateNotification(data) {
    const { title, message, recipient } = data;

    if (!title || typeof title !== 'string') {
      logger.Log('backend', 'warn', 'validator', 'Invalid notification title', { title });
      return false;
    }

    if (!message || typeof message !== 'string') {
      logger.Log('backend', 'warn', 'validator', 'Invalid notification message', { message });
      return false;
    }

    if (!recipient || typeof recipient !== 'string') {
      logger.Log('backend', 'warn', 'validator', 'Invalid notification recipient', { recipient });
      return false;
    }

    return true;
  }

  static validateEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    const isValid = emailRegex.test(email);

    if (!isValid) {
      logger.Log('backend', 'warn', 'validator', 'Invalid email format', { email });
    }

    return isValid;
  }
}

module.exports = ValidationUtils;
