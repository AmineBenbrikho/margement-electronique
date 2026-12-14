const request = require('supertest');
const { createApp } = require('../src/app');

describe('GET /api/health', () => {
  it('répond ok quand la base de données répond', async () => {
    const fakeDb = { query: jest.fn().mockResolvedValue({ rows: [] }) };
    const app = createApp({ db: fakeDb });

    const res = await request(app).get('/api/health');

    expect(res.status).toBe(200);
    expect(res.body).toEqual({ status: 'ok', database: 'ok' });
    expect(fakeDb.query).toHaveBeenCalledWith('SELECT 1');
  });

  it('répond 503 quand la base de données est injoignable', async () => {
    const fakeDb = { query: jest.fn().mockRejectedValue(new Error('connexion refusée')) };
    const app = createApp({ db: fakeDb });

    const res = await request(app).get('/api/health');

    expect(res.status).toBe(503);
    expect(res.body.database).toBe('unreachable');
  });
});

describe('Route inconnue', () => {
  it('répond 404', async () => {
    const app = createApp({ db: { query: jest.fn() } });

    const res = await request(app).get('/api/nexiste-pas');

    expect(res.status).toBe(404);
  });
});
