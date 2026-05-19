const request = require('supertest');

const app = require('../src/app');

describe('error handling', () => {
  it('returns validation errors', async () => {
    const response = await request(app).post('/api/auth/register').send({
      email: 'not-an-email',
      password: 'short',
    });

    expect(response.status).toBe(400);
    expect(response.body.success).toBe(false);
    expect(response.body.errors).toEqual(expect.any(Array));
  });

  it('returns not found errors', async () => {
    const response = await request(app).get('/api/missing-route');

    expect(response.status).toBe(404);
    expect(response.body).toMatchObject({
      success: false,
    });
  });
});
