/**
 * Usage examples for the Logger class
 */

require('dotenv').config();
const Logger = require('./logger');

const logger = new Logger();

async function testLogger() {
  console.log('='.repeat(60));
  console.log('Testing Logger with Log() function');
  console.log('='.repeat(60));

  // Test 1: Valid backend info log
  console.log('\n[Test 1] Valid backend info log:');
  const result1 = await logger.Log(
    'backend',
    'info',
    'user-service',
    'User login successful',
    { userId: '12345', loginTime: new Date().toISOString() }
  );
  console.log('Result:', JSON.stringify(result1, null, 2));

  // Test 2: Valid database error log
  console.log('\n[Test 2] Valid database error log:');
  const result2 = await logger.Log(
    'database',
    'error',
    'connection-pool',
    'Connection timeout',
    { retries: 3, timeout: 5000 }
  );
  console.log('Result:', JSON.stringify(result2, null, 2));

  // Test 3: Invalid stack
  console.log('\n[Test 3] Invalid stack (should fail validation):');
  const result3 = await logger.Log(
    'invalid-stack',
    'info',
    'test-package',
    'This should fail'
  );
  console.log('Result:', JSON.stringify(result3, null, 2));

  // Test 4: Invalid level
  console.log('\n[Test 4] Invalid level (should fail validation):');
  const result4 = await logger.Log(
    'frontend',
    'critical',
    'test-package',
    'This should fail'
  );
  console.log('Result:', JSON.stringify(result4, null, 2));

  // Test 5: Missing packageName
  console.log('\n[Test 5] Missing packageName (should fail validation):');
  const result5 = await logger.Log(
    'backend',
    'info',
    '',
    'This should fail'
  );
  console.log('Result:', JSON.stringify(result5, null, 2));

  // Test 6: Using helper methods
  console.log('\n[Test 6] Using helper methods:');
  const result6 = await logger.warn(
    'infrastructure',
    'monitoring-service',
    'High CPU usage detected',
    { cpuUsage: '85%', threshold: '80%' }
  );
  console.log('Result:', JSON.stringify(result6, null, 2));

  console.log('\n' + '='.repeat(60));
  console.log('Tests completed!');
  console.log('='.repeat(60));
}

// Run tests
testLogger().catch(console.error);
