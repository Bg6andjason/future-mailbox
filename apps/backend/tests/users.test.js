const request = require('supertest');

const mockUsersModel = {
  create: jest.fn(),
  findById: jest.fn(),
  findByEmail: jest.fn(),
  findAuthByEmail: jest.fn(),
};

jest.mock('../src/models/users.model', () => mockUsersModel);

const app = require('../src/app');

describe('user routes', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('creates a user', async () => {
    mockUsersModel.findByEmail.mockResolvedValue(null);
    mockUsersModel.create.mockResolvedValue(1);
    mockUsersModel.findById.mockResolvedValue({
      id: 1,
      name: 'Ryan',
      email: 'ryan@example.com',
      created_at: '2026-05-19 00:00:00',
      updated_at: '2026-05-19 00:00:00',
    });

    const response = await request(app).post('/api/users').send({
      name: 'Ryan',
      email: 'ryan@example.com',
      passwordHash: 'hashed-password',
    });

    expect(response.status).toBe(201);
    expect(response.body.data).toMatchObject({
      id: 1,
      email: 'ryan@example.com',
    });
  });

  it('finds a user by id', async () => {
    mockUsersModel.findById.mockResolvedValue({
      id: 1,
      name: 'Ryan',
      email: 'ryan@example.com',
      created_at: '2026-05-19 00:00:00',
      updated_at: '2026-05-19 00:00:00',
    });

    const response = await request(app).get('/api/users/1');

    expect(response.status).toBe(200);
    expect(response.body.data.name).toBe('Ryan');
  });
});
