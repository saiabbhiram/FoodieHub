const request = require('supertest');
const jwt = require('jsonwebtoken');

jest.mock('../src/config/db', () => {
  const query = jest.fn();
  const withTransaction = jest.fn();
  return {
    pool: { query },
    testConnection: jest.fn(),
    withTransaction
  };
});

const { pool } = require('../src/config/db');
const env = require('../src/config/env');
const app = require('../src/app');

describe('FoodieHub Backend API', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  test('GET /api/health returns 200 when database is reachable', async () => {
    pool.query.mockResolvedValueOnce([[{ 1: 1 }]]);

    const res = await request(app).get('/api/health');

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.status).toBe('healthy');
    expect(res.body.database).toBe('connected');
  });

  test('GET /api/health returns 503 when database is unreachable', async () => {
    pool.query.mockRejectedValueOnce(new Error('Connection refused'));

    const res = await request(app).get('/api/health');

    expect(res.status).toBe(503);
    expect(res.body.success).toBe(false);
    expect(res.body.status).toBe('unhealthy');
  });

  test('POST /api/auth/register validates required fields', async () => {
    const res = await request(app).post('/api/auth/register').send({
      email: 'invalid-email',
      password: '123'
    });

    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
  });

  test('GET /api/foods returns list of food items', async () => {
    const mockFoods = [
      {
        id: 1,
        name: 'Truffle Mushroom Burger',
        price: 14.99,
        restaurantName: 'Urban Grill',
        categoryName: 'Burgers'
      }
    ];
    pool.query.mockResolvedValueOnce([mockFoods]);

    const res = await request(app).get('/api/foods');

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data).toHaveLength(1);
    expect(res.body.data[0].name).toBe('Truffle Mushroom Burger');
  });

  test('GET /api/admin/stats rejects unauthenticated requests', async () => {
    const res = await request(app).get('/api/admin/stats');
    expect(res.status).toBe(401);
  });

  test('GET /api/admin/stats rejects non-admin customers with 403', async () => {
    const customerToken = jwt.sign(
      { sub: 2, email: 'cust@example.com', role: 'customer', fullName: 'Customer' },
      env.jwt.secret
    );

    const res = await request(app)
      .get('/api/admin/stats')
      .set('Authorization', `Bearer ${customerToken}`);

    expect(res.status).toBe(403);
    expect(res.body.success).toBe(false);
  });

  test('GET /api/admin/stats allows admin role', async () => {
    const adminToken = jwt.sign(
      { sub: 1, email: 'admin@foodiehub.com', role: 'admin', fullName: 'Admin' },
      env.jwt.secret
    );

    pool.query
      .mockResolvedValueOnce([[{ totalOrders: 12, totalRevenue: 450.5, pendingOrders: 2, deliveredOrders: 8 }]])
      .mockResolvedValueOnce([[{ totalCustomers: 25 }]])
      .mockResolvedValueOnce([[{ totalRestaurants: 5 }]])
      .mockResolvedValueOnce([[{ totalFoodItems: 30 }]])
      .mockResolvedValueOnce([[]])
      .mockResolvedValueOnce([[]]);

    const res = await request(app)
      .get('/api/admin/stats')
      .set('Authorization', `Bearer ${adminToken}`);

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.totalOrders).toBe(12);
    expect(res.body.data.totalRevenue).toBe(450.5);
  });
});
