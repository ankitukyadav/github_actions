/**
 * Tests for TodoService
 */

const { TodoService } = require('./todo-service');

describe('TodoService', () => {
  let todoService;

  beforeEach(() => {
    todoService = new TodoService();
    // Clear any existing todos for clean tests
    todoService.clearAll();
  });

  describe('createTodo', () => {
    test('should create a new todo with valid text', () => {
      const todo = todoService.createTodo('Test todo');
      
      expect(todo).toHaveProperty('id');
      expect(todo).toHaveProperty('text', 'Test todo');
      expect(todo).toHaveProperty('completed', false);
      expect(todo).toHaveProperty('createdAt');
      expect(todo).toHaveProperty('updatedAt');
    });

    test('should throw error for empty text', () => {
      expect(() => todoService.createTodo('')).toThrow('Todo text is required');
      expect(() => todoService.createTodo('   ')).toThrow('Todo text is required');
    });

    test('should throw error for invalid text types', () => {
      expect(() => todoService.createTodo(null)).toThrow('Todo text is required');
      expect(() => todoService.createTodo(undefined)).toThrow('Todo text is required');
      expect(() => todoService.createTodo(123)).toThrow('Todo text is required');
    });

    test('should trim whitespace from text', () => {
      const todo = todoService.createTodo('  Test todo  ');
      expect(todo.text).toBe('Test todo');
    });

    test('should assign unique IDs', () => {
      const todo1 = todoService.createTodo('Todo 1');
      const todo2 = todoService.createTodo('Todo 2');
      
      expect(todo1.id).not.toBe(todo2.id);
      expect(todo2.id).toBe(todo1.id + 1);
    });
  });

  describe('getAllTodos', () => {
    test('should return empty array when no todos', () => {
      const todos = todoService.getAllTodos();
      expect(todos).toEqual([]);
    });

    test('should return all todos', () => {
      todoService.createTodo('Todo 1');
      todoService.createTodo('Todo 2');
      
      const todos = todoService.getAllTodos();
      expect(todos).toHaveLength(2);
      expect(todos[0].text).toBe('Todo 1');
      expect(todos[1].text).toBe('Todo 2');
    });

    test('should return a copy of todos array', () => {
      todoService.createTodo('Todo 1');
      const todos = todoService.getAllTodos();
      
      // Modifying returned array should not affect internal state
      todos.push({ id: 999, text: 'Fake todo' });
      
      const todosAgain = todoService.getAllTodos();
      expect(todosAgain).toHaveLength(1);
    });
  });

  describe('getTodoById', () => {
    test('should return todo by ID', () => {
      const created = todoService.createTodo('Test todo');
      const found = todoService.getTodoById(created.id);
      
      expect(found).toEqual(created);
    });

    test('should return null for non-existent ID', () => {
      const found = todoService.getTodoById(999);
      expect(found).toBeNull();
    });
  });

  describe('updateTodo', () => {
    test('should update todo text', () => {
      const todo = todoService.createTodo('Original text');
      const updated = todoService.updateTodo(todo.id, { text: 'Updated text' });
      
      expect(updated.text).toBe('Updated text');
      expect(updated.updatedAt).not.toBe(todo.updatedAt);
    });

    test('should update todo completion status', () => {
      const todo = todoService.createTodo('Test todo');
      const updated = todoService.updateTodo(todo.id, { completed: true });
      
      expect(updated.completed).toBe(true);
    });

    test('should update both text and completion status', () => {
      const todo = todoService.createTodo('Test todo');
      const updated = todoService.updateTodo(todo.id, { 
        text: 'Updated text', 
        completed: true 
      });
      
      expect(updated.text).toBe('Updated text');
      expect(updated.completed).toBe(true);
    });

    test('should return null for non-existent todo', () => {
      const result = todoService.updateTodo(999, { text: 'New text' });
      expect(result).toBeNull();
    });

    test('should throw error for invalid text', () => {
      const todo = todoService.createTodo('Test todo');
      
      expect(() => todoService.updateTodo(todo.id, { text: '' }))
        .toThrow('Todo text must be a non-empty string');
      expect(() => todoService.updateTodo(todo.id, { text: 123 }))
        .toThrow('Todo text must be a non-empty string');
    });

    test('should throw error for invalid completed status', () => {
      const todo = todoService.createTodo('Test todo');
      
      expect(() => todoService.updateTodo(todo.id, { completed: 'true' }))
        .toThrow('Completed status must be a boolean');
      expect(() => todoService.updateTodo(todo.id, { completed: 1 }))
        .toThrow('Completed status must be a boolean');
    });
  });

  describe('deleteTodo', () => {
    test('should delete existing todo', () => {
      const todo = todoService.createTodo('Test todo');
      const result = todoService.deleteTodo(todo.id);
      
      expect(result).toBe(true);
      expect(todoService.getTodoById(todo.id)).toBeNull();
      expect(todoService.getAllTodos()).toHaveLength(0);
    });

    test('should return false for non-existent todo', () => {
      const result = todoService.deleteTodo(999);
      expect(result).toBe(false);
    });
  });

  describe('getTodosByStatus', () => {
    beforeEach(() => {
      todoService.createTodo('Todo 1');
      todoService.createTodo('Todo 2');
      todoService.createTodo('Todo 3');
      
      // Mark first todo as completed
      const todos = todoService.getAllTodos();
      todoService.updateTodo(todos[0].id, { completed: true });
    });

    test('should return completed todos', () => {
      const completed = todoService.getTodosByStatus(true);
      expect(completed).toHaveLength(1);
      expect(completed[0].completed).toBe(true);
    });

    test('should return pending todos', () => {
      const pending = todoService.getTodosByStatus(false);
      expect(pending).toHaveLength(2);
      pending.forEach(todo => {
        expect(todo.completed).toBe(false);
      });
    });
  });

  describe('getStats', () => {
    test('should return correct stats for empty list', () => {
      const stats = todoService.getStats();
      
      expect(stats).toEqual({
        total: 0,
        completed: 0,
        pending: 0,
        completionRate: 0
      });
    });

    test('should return correct stats with mixed todos', () => {
      todoService.createTodo('Todo 1');
      todoService.createTodo('Todo 2');
      todoService.createTodo('Todo 3');
      todoService.createTodo('Todo 4');
      
      const todos = todoService.getAllTodos();
      todoService.updateTodo(todos[0].id, { completed: true });
      todoService.updateTodo(todos[1].id, { completed: true });
      
      const stats = todoService.getStats();
      
      expect(stats).toEqual({
        total: 4,
        completed: 2,
        pending: 2,
        completionRate: 50
      });
    });

    test('should return correct stats with all completed', () => {
      todoService.createTodo('Todo 1');
      todoService.createTodo('Todo 2');
      
      const todos = todoService.getAllTodos();
      todos.forEach(todo => {
        todoService.updateTodo(todo.id, { completed: true });
      });
      
      const stats = todoService.getStats();
      
      expect(stats).toEqual({
        total: 2,
        completed: 2,
        pending: 0,
        completionRate: 100
      });
    });
  });

  describe('clearCompleted', () => {
    test('should clear only completed todos', () => {
      todoService.createTodo('Todo 1');
      todoService.createTodo('Todo 2');
      todoService.createTodo('Todo 3');
      
      const todos = todoService.getAllTodos();
      todoService.updateTodo(todos[0].id, { completed: true });
      todoService.updateTodo(todos[2].id, { completed: true });
      
      const cleared = todoService.clearCompleted();
      
      expect(cleared).toBe(2);
      expect(todoService.getAllTodos()).toHaveLength(1);
      expect(todoService.getAllTodos()[0].text).toBe('Todo 2');
    });

    test('should return 0 when no completed todos', () => {
      todoService.createTodo('Todo 1');
      todoService.createTodo('Todo 2');
      
      const cleared = todoService.clearCompleted();
      
      expect(cleared).toBe(0);
      expect(todoService.getAllTodos()).toHaveLength(2);
    });
  });

  describe('clearAll', () => {
    test('should clear all todos', () => {
      todoService.createTodo('Todo 1');
      todoService.createTodo('Todo 2');
      todoService.createTodo('Todo 3');
      
      todoService.clearAll();
      
      expect(todoService.getAllTodos()).toHaveLength(0);
    });

    test('should reset ID counter', () => {
      todoService.createTodo('Todo 1');
      todoService.createTodo('Todo 2');
      
      todoService.clearAll();
      
      const newTodo = todoService.createTodo('New Todo');
      expect(newTodo.id).toBe(1);
    });
  });
});
