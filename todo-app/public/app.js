/**
 * Todo App Frontend - JavaScript for the todo application
 */

class TodoApp {
  constructor() {
    this.todos = [];
    this.currentFilter = 'all';
    this.apiBase = '/api/todos';
    
    this.initializeElements();
    this.attachEventListeners();
    this.loadTodos();
  }

  initializeElements() {
    this.newTodoInput = document.getElementById('new-todo');
    this.addBtn = document.getElementById('add-btn');
    this.todoList = document.getElementById('todo-list');
    this.totalCount = document.getElementById('total-count');
    this.completedCount = document.getElementById('completed-count');
    this.pendingCount = document.getElementById('pending-count');
    this.clearCompletedBtn = document.getElementById('clear-completed');
    this.clearAllBtn = document.getElementById('clear-all');
    this.errorMessage = document.getElementById('error-message');
    this.loading = document.getElementById('loading');
    this.filterBtns = document.querySelectorAll('.filter-btn');
  }

  attachEventListeners() {
    // Add todo
    this.addBtn.addEventListener('click', () => this.addTodo());
    this.newTodoInput.addEventListener('keypress', (e) => {
      if (e.key === 'Enter') this.addTodo();
    });

    // Filter buttons
    this.filterBtns.forEach(btn => {
      btn.addEventListener('click', (e) => {
        this.setFilter(e.target.dataset.filter);
      });
    });

    // Clear buttons
    this.clearCompletedBtn.addEventListener('click', () => this.clearCompleted());
    this.clearAllBtn.addEventListener('click', () => this.clearAll());
  }

  async loadTodos() {
    try {
      this.showLoading(true);
      this.hideError();
      
      const response = await fetch(this.apiBase);
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      this.todos = await response.json();
      this.renderTodos();
      this.updateStats();
    } catch (error) {
      this.showError('Failed to load todos. Please try again.');
      console.error('Error loading todos:', error);
    } finally {
      this.showLoading(false);
    }
  }

  async addTodo() {
    const text = this.newTodoInput.value.trim();
    if (!text) {
      this.showError('Please enter a todo text');
      return;
    }

    try {
      this.addBtn.disabled = true;
      this.hideError();

      const response = await fetch(this.apiBase, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ text }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to add todo');
      }

      const newTodo = await response.json();
      this.todos.push(newTodo);
      this.newTodoInput.value = '';
      this.renderTodos();
      this.updateStats();
    } catch (error) {
      this.showError(error.message);
      console.error('Error adding todo:', error);
    } finally {
      this.addBtn.disabled = false;
    }
  }

  async toggleTodo(id) {
    const todo = this.todos.find(t => t.id === id);
    if (!todo) return;

    try {
      const response = await fetch(`${this.apiBase}/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ completed: !todo.completed }),
      });

      if (!response.ok) {
        throw new Error('Failed to update todo');
      }

      const updatedTodo = await response.json();
      const index = this.todos.findIndex(t => t.id === id);
      this.todos[index] = updatedTodo;
      this.renderTodos();
      this.updateStats();
    } catch (error) {
      this.showError('Failed to update todo');
      console.error('Error updating todo:', error);
    }
  }

  async deleteTodo(id) {
    if (!confirm('Are you sure you want to delete this todo?')) {
      return;
    }

    try {
      const response = await fetch(`${this.apiBase}/${id}`, {
        method: 'DELETE',
      });

      if (!response.ok) {
        throw new Error('Failed to delete todo');
      }

      this.todos = this.todos.filter(t => t.id !== id);
      this.renderTodos();
      this.updateStats();
    } catch (error) {
      this.showError('Failed to delete todo');
      console.error('Error deleting todo:', error);
    }
  }

  async editTodo(id) {
    const todo = this.todos.find(t => t.id === id);
    if (!todo) return;

    const newText = prompt('Edit todo:', todo.text);
    if (!newText || newText.trim() === todo.text) return;

    try {
      const response = await fetch(`${this.apiBase}/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ text: newText.trim() }),
      });

      if (!response.ok) {
        throw new Error('Failed to update todo');
      }

      const updatedTodo = await response.json();
      const index = this.todos.findIndex(t => t.id === id);
      this.todos[index] = updatedTodo;
      this.renderTodos();
    } catch (error) {
      this.showError('Failed to update todo');
      console.error('Error updating todo:', error);
    }
  }

  setFilter(filter) {
    this.currentFilter = filter;
    
    // Update active filter button
    this.filterBtns.forEach(btn => {
      btn.classList.toggle('active', btn.dataset.filter === filter);
    });
    
    this.renderTodos();
  }

  getFilteredTodos() {
    switch (this.currentFilter) {
      case 'completed':
        return this.todos.filter(todo => todo.completed);
      case 'pending':
        return this.todos.filter(todo => !todo.completed);
      default:
        return this.todos;
    }
  }

  renderTodos() {
    const filteredTodos = this.getFilteredTodos();
    
    if (filteredTodos.length === 0) {
      this.renderEmptyState();
      return;
    }

    const todosHtml = filteredTodos.map(todo => `
      <div class="todo-item ${todo.completed ? 'completed' : ''}">
        <input 
          type="checkbox" 
          class="todo-checkbox" 
          ${todo.completed ? 'checked' : ''}
          onchange="app.toggleTodo(${todo.id})"
        >
        <span class="todo-text">${this.escapeHtml(todo.text)}</span>
        <div class="todo-actions">
          <button class="btn-edit" onclick="app.editTodo(${todo.id})">Edit</button>
          <button class="btn-delete" onclick="app.deleteTodo(${todo.id})">Delete</button>
        </div>
      </div>
    `).join('');

    this.todoList.innerHTML = todosHtml;
  }

  renderEmptyState() {
    let message = 'No todos yet';
    let subtitle = 'Add your first todo above to get started!';

    if (this.currentFilter === 'completed') {
      message = 'No completed todos';
      subtitle = 'Complete some todos to see them here.';
    } else if (this.currentFilter === 'pending') {
      message = 'No pending todos';
      subtitle = 'Great job! All todos are completed.';
    }

    this.todoList.innerHTML = `
      <div class="empty-state">
        <h3>${message}</h3>
        <p>${subtitle}</p>
      </div>
    `;
  }

  updateStats() {
    const total = this.todos.length;
    const completed = this.todos.filter(todo => todo.completed).length;
    const pending = total - completed;

    this.totalCount.textContent = total;
    this.completedCount.textContent = completed;
    this.pendingCount.textContent = pending;
  }

  async clearCompleted() {
    const completedTodos = this.todos.filter(todo => todo.completed);
    if (completedTodos.length === 0) {
      this.showError('No completed todos to clear');
      return;
    }

    if (!confirm(`Delete ${completedTodos.length} completed todo(s)?`)) {
      return;
    }

    try {
      // Delete each completed todo
      const deletePromises = completedTodos.map(todo => 
        fetch(`${this.apiBase}/${todo.id}`, { method: 'DELETE' })
      );
      
      await Promise.all(deletePromises);
      
      this.todos = this.todos.filter(todo => !todo.completed);
      this.renderTodos();
      this.updateStats();
    } catch (error) {
      this.showError('Failed to clear completed todos');
      console.error('Error clearing completed todos:', error);
    }
  }

  async clearAll() {
    if (this.todos.length === 0) {
      this.showError('No todos to clear');
      return;
    }

    if (!confirm(`Delete all ${this.todos.length} todo(s)?`)) {
      return;
    }

    try {
      // Delete all todos
      const deletePromises = this.todos.map(todo => 
        fetch(`${this.apiBase}/${todo.id}`, { method: 'DELETE' })
      );
      
      await Promise.all(deletePromises);
      
      this.todos = [];
      this.renderTodos();
      this.updateStats();
    } catch (error) {
      this.showError('Failed to clear all todos');
      console.error('Error clearing all todos:', error);
    }
  }

  showError(message) {
    this.errorMessage.textContent = message;
    this.errorMessage.style.display = 'block';
    
    // Auto-hide error after 5 seconds
    setTimeout(() => this.hideError(), 5000);
  }

  hideError() {
    this.errorMessage.style.display = 'none';
  }

  showLoading(show) {
    this.loading.style.display = show ? 'block' : 'none';
  }

  escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
  }
}

// Initialize the app when the DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
  window.app = new TodoApp();
});

// Export for testing
if (typeof module !== 'undefined' && module.exports) {
  module.exports = { TodoApp };
}
