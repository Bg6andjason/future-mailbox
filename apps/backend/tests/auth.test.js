const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const request = require('supertest');

const mockUsersModel = {
  create: jest.fn(),
  findById: jest.fn(),
  findByEmail: jest.fn(),
  findAuthByEmail: jest.fn(),
};

jest.mock('../src/models/users.model', () => mockUsersModel);

const app = require('../src/app');

describe('auth routes', () => {
  beforeEach(() => {
    process.env.JWT_SECRET = 'test-secret';
    jest.clearAllMocks();
  });

  it('registers a user and returns a token', async () => {
    mockUsersModel.findByEmail.mockResolvedValue(null);
    mockUsersModel.create.mockResolvedValue(1);
    mockUsersModel.findById.mockResolvedValue({
      id: 1,
      name: 'Ryan',
      email: 'ryan@example.com',
      created_at: '2026-05-19 00:00:00',
      updated_at: '2026-05-19 00:00:00',
    });

    const response = await request(app).post('/api/auth/register').send({
      name: 'Ryan',
      email: 'RYAN@example.com',
      password: 'password123',
    });

    expect(response.status).toBe(201);
    expect(response.body.data.user.email).toBe('ryan@example.com');
    expect(response.body.data.token).toEqual(expect.any(String));
  });

  it('logs in a user and returns a token', async () => {
    const passwordHash = await bcrypt.hash('password123', 1);

    mockUsersModel.findAuthByEmail.mockResolvedValue({
      id: 1,
      name: 'Ryan',
      email: 'ryan@example.com',
      password_hash: passwordHash,
      created_at: '2026-05-19 00:00:00',
      updated_at: '2026-05-19 00:00:00',
    });

    const response = await request(app).post('/api/auth/login').send({
      email: 'ryan@example.com',
      password: 'password123',
    });

    expect(response.status).toBe(200);
    expect(response.body.data.user.id).toBe(1);
    expect(response.body.data.token).toEqual(expect.any(String));
  });

  it('returns the current authenticated user', async () => {
    const token = jwt.sign({ sub: '1', email: 'ryan@example.com' }, 'test-secret');

    mockUsersModel.findById.mockResolvedValue({
      id: 1,
      name: 'Ryan',
      email: 'ryan@example.com',
      created_at: '2026-05-19 00:00:00',
      updated_at: '2026-05-19 00:00:00',
    });

    const response = await request(app).get('/api/auth/me').set('Authorization', `Bearer ${token}`);

    expect(response.status).toBe(200);
    expect(response.body.data.email).toBe('ryan@example.com');
  });
});
