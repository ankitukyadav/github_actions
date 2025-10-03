/**
 * GitHub Actions Learning - Sample Application
 * A simple calculator and utility functions for learning purposes
 */

/**
 * Add two numbers
 * @param {number} a - First number
 * @param {number} b - Second number
 * @returns {number} Sum of a and b
 */
function add(a, b) {
  return a + b;
}

/**
 * Subtract two numbers
 * @param {number} a - First number
 * @param {number} b - Second number
 * @returns {number} Difference of a and b
 */
function subtract(a, b) {
  return a - b;
}

/**
 * Multiply two numbers
 * @param {number} a - First number
 * @param {number} b - Second number
 * @returns {number} Product of a and b
 */
function multiply(a, b) {
  return a * b;
}

/**
 * Divide two numbers
 * @param {number} a - First number
 * @param {number} b - Second number
 * @returns {number} Quotient of a and b
 * @throws {Error} When dividing by zero
 */
function divide(a, b) {
  if (b === 0) {
    throw new Error('Cannot divide by zero');
  }
  return a / b;
}

/**
 * Generate a greeting message
 * @param {string} name - Name to greet
 * @returns {string} Greeting message
 */
function greet(name) {
  return `Hello, ${name}! Welcome to GitHub Actions learning! 🚀`;
}

/**
 * Check if a number is even
 * @param {number} num - Number to check
 * @returns {boolean} True if even, false if odd
 */
function isEven(num) {
  return num % 2 === 0;
}

/**
 * Get current timestamp
 * @returns {string} Current timestamp in ISO format
 */
function getCurrentTimestamp() {
  return new Date().toISOString();
}

// Main execution when run directly
if (require.main === module) {
  console.log('🎉 GitHub Actions Learning App Started!');
  console.log('=====================================');
  
  console.log('\n📊 Testing Calculator Functions:');
  console.log(`Add: 5 + 3 = ${add(5, 3)}`);
  console.log(`Subtract: 10 - 4 = ${subtract(10, 4)}`);
  console.log(`Multiply: 6 * 7 = ${multiply(6, 7)}`);
  console.log(`Divide: 15 / 3 = ${divide(15, 3)}`);
  
  console.log('\n👋 Testing Greeting Function:');
  console.log(greet('GitHub Actions Learner'));
  
  console.log('\n🔢 Testing Utility Functions:');
  console.log(`Is 4 even? ${isEven(4)}`);
  console.log(`Is 7 even? ${isEven(7)}`);
  
  console.log('\n⏰ Current Information:');
  console.log(`Timestamp: ${getCurrentTimestamp()}`);
  console.log(`Node.js Version: ${process.version}`);
  console.log(`Platform: ${process.platform}`);
  
  console.log('\n✅ All functions working correctly!');
}

module.exports = {
  add,
  subtract,
  multiply,
  divide,
  greet,
  isEven,
  getCurrentTimestamp
};
