/**
 * Integration tests for the Todo App server
 */

const request = require('supertest');
const app = require('./server');

describe('Todo App Server', () => {
  describe('Health Check', () => {
    test('GET /health should return health status', async () => {
      const response = await request(app)
        .get('/health')
        .expect(200);

      expect(response.body).toHaveProperty('status', 'healthy');
      expect(response.body).toHaveProperty('timestamp');
      expect(response.body).toHaveProperty('version');
      expect(response.body).toHaveProperty('environment');
    });
  });

  describe('Todo API', () => {
    describe('GET /api/todos', () => {
      test('should return list of todos', async () => {
        const response = await request(app)
          .get('/api/todos')
          .expect(200);

        expect(Array.isArray(response.body)).toBe(true);
        // Should have sample todos from TodoService constructor
        expect(response.body.length).toBeGreaterThan(0);
      });
    });

    describe('POST /api/todos', () => {
      test('should create a new todo', async () => {
        const todoData = { text: 'Test todo from API' };
        
        const response = await request(app)
          .post('/api/todos')
          .send(todoData)
          .expect(201);

        expect(response.body).toHaveProperty('id');
        expect(response.body).toHaveProperty('text', todoData.text);
        expect(response.body).toHaveProperty('completed', false);
        expect(response.body).toHaveProperty('createdAt');
        expect(response.body).toHaveProperty('updatedAt');
      });

      test('should return 400 for empty text', async () => {
        const response = await request(app)
          .post('/api/todos')
          .send({ text: '' })
          .expect(400);

        expect(response.body).toHaveProperty('error', 'Todo text is required');
      });

      test('should return 400 for missing text', async () => {
        const response = await request(app)
          .post('/api/todos')
          .send({})
          .expect(400);

        expect(response.body).toHaveProperty('error', 'Todo text is required');
      });

      test('should trim whitespace from text', async () => {
        const response = await request(app)
          .post('/api/todos')
          .send({ text: '  Test todo  ' })
          .expect(201);

        expect(response.body.text).toBe('Test todo');
      });
    });

    describe('PUT /api/todos/:id', () => {
      let todoId;

      beforeEach(async () => {
        // Create a todo to update
        const response = await request(app)
          .post('/api/todos')
          .send({ text: 'Todo to update' });
        todoId = response.body.id;
      });

      test('should update todo text', async () => {
        const response = await request(app)
          .put(`/api/todos/${todoId}`)
          .send({ text: 'Updated todo text' })
          .expect(200);

        expect(response.body.text).toBe('Updated todo text');
        expect(response.body.id).toBe(todoId);
      });

      test('should update todo completion status', async () => {
        const response = await request(app)
          .put(`/api/todos/${todoId}`)
          .send({ completed: true })
          .expect(200);

        expect(response.body.completed).toBe(true);
        expect(response.body.id).toBe(todoId);
      });

      test('should return 404 for non-existent todo', async () => {
        const response = await request(app)
          .put('/api/todos/99999')
          .send({ text: 'Updated text' })
          .expect(404);

        expect(response.body).toHaveProperty('error', 'Todo not found');
      });
    });

    describe('DELETE /api/todos/:id', () => {
      let todoId;

      beforeEach(async () => {
        // Create a todo to delete
        const response = await request(app)
          .post('/api/todos')
          .send({ text: 'Todo to delete' });
        todoId = response.body.id;
      });

      test('should delete existing todo', async () => {
        await request(app)
          .delete(`/api/todos/${todoId}`)
          .expect(204);

        // Verify todo is deleted
        await request(app)
          .put(`/api/todos/${todoId}`)
          .send({ text: 'Should not work' })
          .expect(404);
      });

      test('should return 404 for non-existent todo', async () => {
        const response = await request(app)
          .delete('/api/todos/99999')
          .expect(404);

        expect(response.body).toHaveProperty('error', 'Todo not found');
      });
    });
  });

  describe('Static Files', () => {
    test('GET / should serve index.html', async () => {
      const response = await request(app)
        .get('/')
        .expect(200);

      expect(response.headers['content-type']).toMatch(/html/);
    });
  });

  describe('Error Handling', () => {
    test('should return 404 for unknown routes', async () => {
      const response = await request(app)
        .get('/api/unknown')
        .expect(404);

      expect(response.body).toHaveProperty('error', 'Route not found');
    });
  });

  describe('Security Headers', () => {
    test('should include security headers', async () => {
      const response = await request(app)
        .get('/health')
        .expect(200);

      // Helmet should add security headers
      expect(response.headers).toHaveProperty('x-content-type-options');
      expect(response.headers).toHaveProperty('x-frame-options');
    });
  });

  describe('CORS', () => {
    test('should include CORS headers', async () => {
      const response = await request(app)
        .get('/api/todos')
        .expect(200);

      expect(response.headers).toHaveProperty('access-control-allow-origin');
    });
  });
});
