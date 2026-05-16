const axios = require('axios');

// Valid log levels
const VALID_LEVELS = ['info', 'error', 'warn', 'debug'];

// Valid stacks
const VALID_STACKS = ['frontend', 'backend', 'database', 'infrastructure'];

class Logger {
  constructor() {
    this.apiUrl = process.env.LOG_API_URL || 'http://localhost:3000/logs';
    this.accessToken = process.env.ACCESS_TOKEN || null;
  }

  /**
   * Validates input parameters
   * @param {string} stack - Application stack (frontend, backend, database, infrastructure)
   * @param {string} level - Log level (info, error, warn, debug)
   * @param {string} packageName - Package/module name
   * @returns {object} - Validation result { valid: boolean, error?: string }
   */
  validateInput(stack, level, packageName) {
    if (!stack || typeof stack !== 'string') {
      return { valid: false, error: 'Stack is required and must be a string' };
    }

    if (!VALID_STACKS.includes(stack.toLowerCase())) {
      return { 
        valid: false, 
        error: `Invalid stack. Must be one of: ${VALID_STACKS.join(', ')}` 
      };
    }

    if (!level || typeof level !== 'string') {
      return { valid: false, error: 'Log level is required and must be a string' };
    }

    if (!VALID_LEVELS.includes(level.toLowerCase())) {
      return { 
        valid: false, 
        error: `Invalid log level. Must be one of: ${VALID_LEVELS.join(', ')}` 
      };
    }

    if (!packageName || typeof packageName !== 'string') {
      return { valid: false, error: 'Package name is required and must be a string' };
    }

    return { valid: true };
  }

  /**
   * Core logging function with validation and API integration
   * @param {string} stack - Application stack
   * @param {string} level - Log level
   * @param {string} packageName - Package/module name
   * @param {string} message - Log message
   * @param {object} metadata - Additional metadata (optional)
   * @returns {Promise<object>} - Log data or error response
   */
  async Log(stack, level, packageName, message, metadata = {}) {
    try {
      // Validate inputs
      const validation = this.validateInput(stack, level, packageName);
      if (!validation.valid) {
        console.error(`[Validation Error] ${validation.error}`);
        return {
          success: false,
          error: validation.error,
          timestamp: new Date().toISOString()
        };
      }

      // Validate message
      if (!message || typeof message !== 'string') {
        const error = 'Message is required and must be a string';
        console.error(`[Validation Error] ${error}`);
        return {
          success: false,
          error,
          timestamp: new Date().toISOString()
        };
      }

      const timestamp = new Date().toISOString();

      // Build log data
      const logData = {
        stack: stack.toLowerCase(),
        level: level.toLowerCase(),
        packageName,
        message,
        metadata,
        timestamp
      };

      // Log to console
      console.log(
        `[${timestamp}] [${stack.toUpperCase()}] [${level.toUpperCase()}] [${packageName}] ${message}`,
        Object.keys(metadata).length > 0 ? metadata : ''
      );

      // Send to logging API if configured
      if (this.apiUrl) {
        try {
          const headers = {
            'Content-Type': 'application/json'
          };

          // Include Bearer token if available
          if (this.accessToken) {
            headers['Authorization'] = `Bearer ${this.accessToken}`;
          }

          const response = await axios.post(this.apiUrl, logData, { headers });

          return {
            success: true,
            message: 'Log sent successfully',
            logData,
            apiResponse: response.status
          };
        } catch (apiError) {
          // Handle API errors gracefully
          console.warn(
            `[API Warning] Failed to send log to API: ${apiError.message}`
          );

          return {
            success: false,
            error: `Failed to send log to API: ${apiError.message}`,
            logData,
            apiErrorMessage: apiError.response?.data?.message || apiError.message
          };
        }
      }

      return {
        success: true,
        message: 'Log recorded locally',
        logData
      };
    } catch (error) {
      console.error(`[Logging Error] Unexpected error: ${error.message}`);
      return {
        success: false,
        error: `Unexpected logging error: ${error.message}`,
        timestamp: new Date().toISOString()
      };
    }
  }

  // Helper methods for convenience
  async info(stack, packageName, message, metadata) {
    return this.Log(stack, 'info', packageName, message, metadata);
  }

  async error(stack, packageName, message, metadata) {
    return this.Log(stack, 'error', packageName, message, metadata);
  }

  async warn(stack, packageName, message, metadata) {
    return this.Log(stack, 'warn', packageName, message, metadata);
  }

  async debug(stack, packageName, message, metadata) {
    return this.Log(stack, 'debug', packageName, message, metadata);
  }
}

module.exports = Logger;
