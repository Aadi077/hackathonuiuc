import request from 'supertest';
import app from '../app';
import { clearStore } from '../db';

const ANALYSES = '/analyses';

beforeEach(() => {
  process.env.PBP_PROVIDER = 'mock';
  delete process.env.DATABASE_URL;
  delete process.env.MONGODB_URI;
  clearStore();
});

describe('POST /analyses', () => {
  it('stores play-by-play and returns 201 with analysisId', async () => {
    const res = await request(app)
      .post(ANALYSES)
      .send({ gameId: 'abc123', source: 'mock' })
      .expect(201);

    expect(res.body).toMatchObject({
      status: 'ready',
      gameId: 'abc123',
      source: 'mock',
      counts: { plays: 3 },
    });
    expect(res.body.analysisId).toMatch(
      /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i
    );
    expect(res.body.createdAt).toBeDefined();
  });

  it('returns 400 on invalid input (missing gameId)', async () => {
    const res = await request(app)
      .post(ANALYSES)
      .send({})
      .expect(400);

    expect(res.body.error).toBeDefined();
    expect(res.body.code).toBe('BAD_REQUEST');
  });

  it('returns 400 on invalid source', async () => {
    const res = await request(app)
      .post(ANALYSES)
      .send({ gameId: 'x', source: 'invalid' })
      .expect(400);

    expect(res.body.error).toBeDefined();
  });

  it('returns 502 when provider fails', async () => {
    const res = await request(app)
      .post(ANALYSES)
      .send({ gameId: 'fail-provider', source: 'mock' })
      .expect(502);

    expect(res.body.error).toBeDefined();
    expect(res.body.code).toBe('PROVIDER_ERROR');
  });
});

describe('GET /analyses/:analysisId/table', () => {
  it('returns columns and rows', async () => {
    const postRes = await request(app)
      .post(ANALYSES)
      .send({ gameId: 'abc', source: 'mock' })
      .expect(201);

    const analysisId = postRes.body.analysisId;
    const res = await request(app)
      .get(`${ANALYSES}/${analysisId}/table`)
      .expect(200);

    expect(res.body.analysisId).toBe(analysisId);
    expect(res.body.meta).toMatchObject({
      gameId: 'abc',
      source: 'mock',
      totalRows: 3,
      limit: 200,
      offset: 0,
      sort: 'ts.asc',
    });
    expect(res.body.columns).toHaveLength(9);
    expect(res.body.columns[0]).toEqual({ key: 'ts', label: 'Time', type: 'datetime' });
    expect(res.body.rows).toHaveLength(3);
    expect(res.body.rows[0]).toMatchObject({
      ts: '2024-01-15T19:00:00.000Z',
      period: 1,
      clock: '12:00',
      team: 'LAL',
      eventType: 'jumpball',
      homeScore: 0,
      awayScore: 0,
    });
  });

  it('returns 404 when analysis not found', async () => {
    const res = await request(app)
      .get(`${ANALYSES}/00000000-0000-4000-8000-000000000000/table`)
      .expect(404);

    expect(res.body.error).toBeDefined();
    expect(res.body.code).toBe('NOT_FOUND');
  });

  it('pagination and sorting work', async () => {
    const postRes = await request(app)
      .post(ANALYSES)
      .send({ gameId: 'x', source: 'mock' })
      .expect(201);

    const analysisId = postRes.body.analysisId;

    const page1 = await request(app)
      .get(`${ANALYSES}/${analysisId}/table`)
      .query({ limit: 2, offset: 0 })
      .expect(200);
    expect(page1.body.rows).toHaveLength(2);
    expect(page1.body.meta.totalRows).toBe(3);
    expect(page1.body.meta.limit).toBe(2);
    expect(page1.body.meta.offset).toBe(0);

    const page2 = await request(app)
      .get(`${ANALYSES}/${analysisId}/table`)
      .query({ limit: 2, offset: 2 })
      .expect(200);
    expect(page2.body.rows).toHaveLength(1);

    const desc = await request(app)
      .get(`${ANALYSES}/${analysisId}/table`)
      .query({ sort: 'ts.desc' })
      .expect(200);
    expect(desc.body.meta.sort).toBe('ts.desc');
    expect(desc.body.rows[0].ts).toBe('2024-01-15T19:00:32.000Z');
  });

  it('returns empty rows with columns when plays missing', async () => {
    const postRes = await request(app)
      .post(ANALYSES)
      .send({ gameId: 'x', source: 'mock' })
      .expect(201);
    const analysisId = postRes.body.analysisId;

    const { findAnalysisById } = await import('../db');
    const analysis = await findAnalysisById(analysisId);
    expect(analysis).not.toBeNull();
    if (analysis) {
      analysis.plays = [];
      const { saveAnalysis } = await import('../db');
      await saveAnalysis(analysis);
    }

    const res = await request(app)
      .get(`${ANALYSES}/${analysisId}/table`)
      .expect(200);
    expect(res.body.columns.length).toBeGreaterThan(0);
    expect(res.body.rows).toEqual([]);
    expect(res.body.meta.totalRows).toBe(0);
  });

  it('respects columns query param', async () => {
    const postRes = await request(app)
      .post(ANALYSES)
      .send({ gameId: 'x', source: 'mock' })
      .expect(201);

    const res = await request(app)
      .get(`${ANALYSES}/${postRes.body.analysisId}/table`)
      .query({ columns: 'ts,period,team' })
      .expect(200);

    expect(res.body.columns).toHaveLength(3);
    expect(res.body.columns.map((c: { key: string }) => c.key)).toEqual(['ts', 'period', 'team']);
    expect(Object.keys(res.body.rows[0])).toEqual(['ts', 'period', 'team']);
  });
});
