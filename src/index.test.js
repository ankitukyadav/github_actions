/**
 * Tests for GitHub Actions Learning Sample Application
 */

const {
  add,
  subtract,
  multiply,
  divide,
  greet,
  isEven,
  getCurrentTimestamp
} = require('./index');

describe('Calculator Functions', () => {
  describe('add', () => {
    test('should add two positive numbers', () => {
      expect(add(2, 3)).toBe(5);
    });

    test('should add positive and negative numbers', () => {
      expect(add(5, -3)).toBe(2);
    });

    test('should add two negative numbers', () => {
      expect(add(-2, -3)).toBe(-5);
    });

    test('should handle zero', () => {
      expect(add(0, 5)).toBe(5);
      expect(add(5, 0)).toBe(5);
    });
  });

  describe('subtract', () => {
    test('should subtract two positive numbers', () => {
      expect(subtract(5, 3)).toBe(2);
    });

    test('should subtract negative numbers', () => {
      expect(subtract(5, -3)).toBe(8);
    });

    test('should handle zero', () => {
      expect(subtract(5, 0)).toBe(5);
      expect(subtract(0, 5)).toBe(-5);
    });
  });

  describe('multiply', () => {
    test('should multiply two positive numbers', () => {
      expect(multiply(3, 4)).toBe(12);
    });

    test('should multiply by zero', () => {
      expect(multiply(5, 0)).toBe(0);
    });

    test('should multiply negative numbers', () => {
      expect(multiply(-3, 4)).toBe(-12);
      expect(multiply(-3, -4)).toBe(12);
    });
  });

  describe('divide', () => {
    test('should divide two positive numbers', () => {
      expect(divide(10, 2)).toBe(5);
    });

    test('should divide with decimal result', () => {
      expect(divide(7, 2)).toBe(3.5);
    });

    test('should throw error when dividing by zero', () => {
      expect(() => divide(5, 0)).toThrow('Cannot divide by zero');
    });

    test('should handle negative numbers', () => {
      expect(divide(-10, 2)).toBe(-5);
      expect(divide(10, -2)).toBe(-5);
      expect(divide(-10, -2)).toBe(5);
    });
  });
});

describe('Utility Functions', () => {
  describe('greet', () => {
    test('should return greeting with name', () => {
      expect(greet('Alice')).toBe('Hello, Alice! Welcome to GitHub Actions learning! 🚀');
    });

    test('should handle empty string', () => {
      expect(greet('')).toBe('Hello, ! Welcome to GitHub Actions learning! 🚀');
    });

    test('should handle special characters', () => {
      expect(greet('José')).toBe('Hello, José! Welcome to GitHub Actions learning! 🚀');
    });
  });

  describe('isEven', () => {
    test('should return true for even numbers', () => {
      expect(isEven(2)).toBe(true);
      expect(isEven(4)).toBe(true);
      expect(isEven(0)).toBe(true);
      expect(isEven(-2)).toBe(true);
    });

    test('should return false for odd numbers', () => {
      expect(isEven(1)).toBe(false);
      expect(isEven(3)).toBe(false);
      expect(isEven(-1)).toBe(false);
      expect(isEven(-3)).toBe(false);
    });
  });

  describe('getCurrentTimestamp', () => {
    test('should return a valid ISO timestamp', () => {
      const timestamp = getCurrentTimestamp();
      expect(timestamp).toMatch(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/);
    });

    test('should return current time', () => {
      const before = Date.now();
      const timestamp = new Date(getCurrentTimestamp()).getTime();
      const after = Date.now();
      
      expect(timestamp).toBeGreaterThanOrEqual(before);
      expect(timestamp).toBeLessThanOrEqual(after);
    });
  });
});

describe('Integration Tests', () => {
  test('should perform complex calculations', () => {
    const result = add(multiply(3, 4), divide(10, 2));
    expect(result).toBe(17); // (3 * 4) + (10 / 2) = 12 + 5 = 17
  });

  test('should handle edge cases together', () => {
    expect(add(0, multiply(5, 0))).toBe(0);
    expect(subtract(10, add(3, 2))).toBe(5);
  });
});
