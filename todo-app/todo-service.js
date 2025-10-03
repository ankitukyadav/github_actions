/**
 * Todo Service - Business logic for todo operations
 */

class TodoService {
  constructor() {
    this.todos = [];
    this.nextId = 1;
    
    // Add some sample todos for demo
    this.createTodo('Learn GitHub Actions basics');
    this.createTodo('Set up CI/CD pipeline');
    this.createTodo('Deploy to production');
    this.updateTodo(1, { completed: true });
  }

  /**
   * Get all todos
   * @returns {Array} Array of todos
   */
  getAllTodos() {
    return [...this.todos];
  }

  /**
   * Get todo by ID
   * @param {number} id - Todo ID
   * @returns {Object|null} Todo object or null if not found
   */
  getTodoById(id) {
    return this.todos.find(todo => todo.id === id) || null;
  }

  /**
   * Create a new todo
   * @param {string} text - Todo text
   * @returns {Object} Created todo
   */
  createTodo(text) {
    if (!text || typeof text !== 'string' || text.trim().length === 0) {
      throw new Error('Todo text is required and must be a non-empty string');
    }

    const todo = {
      id: this.nextId++,
      text: text.trim(),
      completed: false,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    this.todos.push(todo);
    return { ...todo };
  }

  /**
   * Update a todo
   * @param {number} id - Todo ID
   * @param {Object} updates - Updates to apply
   * @returns {Object|null} Updated todo or null if not found
   */
  updateTodo(id, updates) {
    const todoIndex = this.todos.findIndex(todo => todo.id === id);
    
    if (todoIndex === -1) {
      return null;
    }

    const todo = this.todos[todoIndex];
    
    // Validate updates
    if (updates.text !== undefined) {
      if (typeof updates.text !== 'string' || updates.text.trim().length === 0) {
        throw new Error('Todo text must be a non-empty string');
      }
      todo.text = updates.text.trim();
    }
    
    if (updates.completed !== undefined) {
      if (typeof updates.completed !== 'boolean') {
        throw new Error('Completed status must be a boolean');
      }
      todo.completed = updates.completed;
    }

    todo.updatedAt = new Date().toISOString();
    
    return { ...todo };
  }

  /**
   * Delete a todo
   * @param {number} id - Todo ID
   * @returns {boolean} True if deleted, false if not found
   */
  deleteTodo(id) {
    const todoIndex = this.todos.findIndex(todo => todo.id === id);
    
    if (todoIndex === -1) {
      return false;
    }

    this.todos.splice(todoIndex, 1);
    return true;
  }

  /**
   * Get todos by completion status
   * @param {boolean} completed - Completion status
   * @returns {Array} Filtered todos
   */
  getTodosByStatus(completed) {
    return this.todos.filter(todo => todo.completed === completed);
  }

  /**
   * Get todo statistics
   * @returns {Object} Statistics object
   */
  getStats() {
    const total = this.todos.length;
    const completed = this.todos.filter(todo => todo.completed).length;
    const pending = total - completed;

    return {
      total,
      completed,
      pending,
      completionRate: total > 0 ? Math.round((completed / total) * 100) : 0
    };
  }

  /**
   * Clear all todos
   */
  clearAll() {
    this.todos = [];
    this.nextId = 1;
  }

  /**
   * Clear completed todos
   * @returns {number} Number of todos cleared
   */
  clearCompleted() {
    const initialLength = this.todos.length;
    this.todos = this.todos.filter(todo => !todo.completed);
    return initialLength - this.todos.length;
  }
}

module.exports = { TodoService };
