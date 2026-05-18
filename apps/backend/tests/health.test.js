const request = require('supertest');

const app = require('../src/app');

describe('health routes', () => {
  it('returns backend health status from /health', async () => {
    const response = await request(app).get('/health');

    expect(response.status).toBe(200);
    expect(response.body).toEqual({
      success: true,
      message: 'Backend service is healthy',
      data: {
        status: 'ok',
      },
    });
  });

  it('returns backend health status from /api/health', async () => {
    const response = await request(app).get('/api/health');

    expect(response.status).toBe(200);
    expect(response.body.data.status).toBe('ok');
  });
});
