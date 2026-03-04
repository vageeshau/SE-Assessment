const request = require('supertest');
const app = require('../src/app');
const { getPool, initDb } = require('../src/db');

describe('Events API integration', () => {
  beforeAll(async () => {
    await initDb();
  });

  beforeEach(async () => {
    const pool = getPool();
    await pool.execute('DELETE FROM events');
  });

  test('creates, fetches, and summarizes events', async () => {
    const baseUrl = '/events';
    const start = new Date(Date.now() + 5 * 60 * 1000);
    const end = new Date(Date.now() + 65 * 60 * 1000);

    const createRes = await request(app)
      .post(baseUrl)
      .send({
        name: 'Integration Event',
        description: 'Created via integration test',
        startTime: start.toISOString(),
        endTime: end.toISOString()
      })
      .expect(201);

    const created = createRes.body;
    expect(created.id).toBeDefined();
    expect(created.name).toBe('Integration Event');

    const getRes = await request(app)
      .get(`${baseUrl}/${created.id}`)
      .expect(200);
    expect(getRes.body.id).toBe(created.id);

    const listRes = await request(app)
      .get(baseUrl)
      .expect(200);
    expect(listRes.body.length).toBe(1);

    const summaryRes = await request(app)
      .get(`${baseUrl}/summary`)
      .expect(200);
    expect(summaryRes.body.totalEvents).toBe(1);
    expect(summaryRes.body.mergedIntervals.length).toBe(1);
  });
});

