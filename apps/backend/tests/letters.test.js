const jwt = require('jsonwebtoken');
const request = require('supertest');

const mockLettersModel = {
  create: jest.fn(),
  findAllByUserId: jest.fn(),
  markDueAsDelivered: jest.fn(),
  markDueAsDeliveredByUserId: jest.fn(),
  findByIdAndUserId: jest.fn(),
  updateByIdAndUserId: jest.fn(),
  cancelByIdAndUserId: jest.fn(),
};

jest.mock('../src/models/letters.model', () => mockLettersModel);

const app = require('../src/app');

function authHeader() {
  const token = jwt.sign({ sub: '1', email: 'ryan@example.com' }, 'test-secret');

  return `Bearer ${token}`;
}

function letterRow(overrides = {}) {
  return {
    id: 1,
    user_id: 1,
    title: 'Future note',
    content: 'Open later',
    deliver_at: '2030-01-01 00:00:00',
    status: 'pending',
    created_at: '2026-05-19 00:00:00',
    updated_at: '2026-05-19 00:00:00',
    ...overrides,
  };
}

describe('letter routes', () => {
  beforeEach(() => {
    process.env.JWT_SECRET = 'test-secret';
    jest.clearAllMocks();
    mockLettersModel.markDueAsDeliveredByUserId.mockResolvedValue(0);
  });

  it('creates a future letter', async () => {
    mockLettersModel.create.mockResolvedValue(1);
    mockLettersModel.findByIdAndUserId.mockResolvedValue(letterRow());

    const response = await request(app)
      .post('/api/letters')
      .set('Authorization', authHeader())
      .send({
        title: 'Future note',
        content: 'Open later',
        deliverAt: '2030-01-01T00:00:00.000Z',
      });

    expect(response.status).toBe(201);
    expect(response.body.data.status).toBe('pending');
    expect(response.body.data.content).toBeNull();
  });

  it('lists letters and hides pending content', async () => {
    mockLettersModel.findAllByUserId.mockResolvedValue([
      letterRow(),
      letterRow({ id: 2, status: 'delivered' }),
    ]);

    const response = await request(app).get('/api/letters').set('Authorization', authHeader());

    expect(response.status).toBe(200);
    expect(response.body.data[0].content).toBeNull();
    expect(response.body.data[1].content).toBe('Open later');
  });

  it('updates a pending letter', async () => {
    mockLettersModel.updateByIdAndUserId.mockResolvedValue(1);
    mockLettersModel.findByIdAndUserId.mockResolvedValue(letterRow({ title: 'Updated title' }));

    const response = await request(app)
      .patch('/api/letters/1')
      .set('Authorization', authHeader())
      .send({
        title: 'Updated title',
      });

    expect(response.status).toBe(200);
    expect(response.body.data.title).toBe('Updated title');
  });

  it('cancels a pending letter', async () => {
    mockLettersModel.findByIdAndUserId.mockResolvedValue(letterRow());
    mockLettersModel.cancelByIdAndUserId.mockResolvedValue(1);

    const response = await request(app).delete('/api/letters/1').set('Authorization', authHeader());

    expect(response.status).toBe(200);
    expect(response.body.data.status).toBe('cancelled');
    expect(response.body.data.content).toBeNull();
  });
});
