import { Prisma } from '@prisma/client';
import request from 'supertest';
import { beforeEach, describe, expect, it, vi } from 'vitest';

const { mockCreate, mockFindMany } = vi.hoisted(() => ({
  mockCreate: vi.fn(),
  mockFindMany: vi.fn(),
}));

vi.mock('../src/lib/prisma', () => ({
  prisma: {
    request: {
      create: mockCreate,
      findMany: mockFindMany,
    },
    $disconnect: vi.fn(),
  },
}));

import { createApp } from '../src/app';

const app = createApp();

describe('Request a Quote API — validation, routing, and serialization tests', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('GET /api/health returns 200 with healthy status payload', async () => {
    const response = await request(app).get('/api/health');

    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.status).toBe('ok');
    expect(typeof response.body.timestamp).toBe('string');
  });

  it('POST /api/requests creates a valid request, returns 201, and initializes quoteCount to 0', async () => {
    const createdAt = new Date('2026-12-29T08:00:00.000Z');
    mockCreate.mockResolvedValue({
      id: 'req-test-1',
      title: 'Corporate website development',
      category: 'IT & Technology',
      budget: new Prisma.Decimal('5000.00'),
      city: 'Dubai',
      createdAt,
      updatedAt: createdAt,
      _count: { quotes: 0 },
    });

    const response = await request(app).post('/api/requests').send({
      title: '  Corporate website development  ',
      category: 'IT & Technology',
      budget: 5000,
      city: 'Dubai',
    });

    expect(response.status).toBe(201);
    expect(mockCreate).toHaveBeenCalledTimes(1);
    expect(mockCreate).toHaveBeenCalledWith({
      data: {
        title: 'Corporate website development',
        category: 'IT & Technology',
        budget: '5000.00',
        city: 'Dubai',
      },
      include: {
        _count: {
          select: { quotes: true },
        },
      },
    });
    expect(response.body).toEqual({
      success: true,
      data: {
        id: 'req-test-1',
        title: 'Corporate website development',
        category: 'IT & Technology',
        budget: '5000.00',
        city: 'Dubai',
        quoteCount: 0,
        createdAt: '2026-12-29T08:00:00.000Z',
      },
    });
  });

  it('POST /api/requests returns 400 with field-specific errors when required fields are missing', async () => {
    const response = await request(app).post('/api/requests').send({
      title: '   ',
      city: 'Dubai',
    });

    expect(response.status).toBe(400);
    expect(mockCreate).not.toHaveBeenCalled();
    expect(response.body.success).toBe(false);
    expect(response.body.error.code).toBe('VALIDATION_ERROR');
    expect(response.body.error.details).toMatchObject({
      title: expect.any(String),
      category: expect.any(String),
      budget: expect.any(String),
    });
  });

  it.each([0, -250, 'abc', '', 100.125, 20_000_000, null])(
    'POST /api/requests returns 400 for invalid budget value: %j',
    async (invalidBudget) => {
      const response = await request(app).post('/api/requests').send({
        title: 'VAT registration assistance',
        category: 'Accounting & Tax',
        budget: invalidBudget,
        city: 'Abu Dhabi',
      });

      expect(response.status).toBe(400);
      expect(mockCreate).not.toHaveBeenCalled();
      expect(response.body.success).toBe(false);
      expect(response.body.error.details?.budget).toBeTruthy();
    },
  );

  it('POST /api/requests accepts positive decimal budgets up to two decimal places', async () => {
    const createdAt = new Date('2026-12-29T09:00:00.000Z');
    mockCreate.mockResolvedValue({
      id: 'req-test-decimal',
      title: 'Annual audit preparation',
      category: 'Accounting & Tax',
      budget: new Prisma.Decimal('4250.75'),
      city: 'Sharjah',
      createdAt,
      updatedAt: createdAt,
      _count: { quotes: 0 },
    });

    const response = await request(app).post('/api/requests').send({
      title: 'Annual audit preparation',
      category: 'Accounting & Tax',
      budget: '4250.75',
      city: 'Sharjah',
    });

    expect(response.status).toBe(201);
    expect(response.body.data.budget).toBe('4250.75');
    expect(response.body.data.quoteCount).toBe(0);
  });

  it('POST /api/requests returns 400 for unsupported category or city values', async () => {
    const response = await request(app).post('/api/requests').send({
      title: 'Office fit-out consultation',
      category: 'Unsupported Category',
      budget: 8000,
      city: 'London',
    });

    expect(response.status).toBe(400);
    expect(mockCreate).not.toHaveBeenCalled();
    expect(response.body.error.details).toMatchObject({
      category: expect.any(String),
      city: expect.any(String),
    });
  });

  it('GET /api/requests returns requests ordered newest first with serialized quote counts', async () => {
    mockFindMany.mockResolvedValue([
      {
        id: 'req-newest',
        title: 'Corporate website development',
        category: 'IT & Technology',
        budget: new Prisma.Decimal('18500.00'),
        city: 'Dubai',
        createdAt: new Date('2026-12-29T06:00:00.000Z'),
        updatedAt: new Date('2026-12-29T06:00:00.000Z'),
        _count: { quotes: 3 },
      },
      {
        id: 'req-older',
        title: 'Social media marketing campaign',
        category: 'Marketing & Advertising',
        budget: new Prisma.Decimal('9500.00'),
        city: 'Sharjah',
        createdAt: new Date('2026-12-26T06:00:00.000Z'),
        updatedAt: new Date('2026-12-26T06:00:00.000Z'),
        _count: { quotes: 0 },
      },
    ]);

    const response = await request(app).get('/api/requests');

    expect(response.status).toBe(200);
    expect(mockFindMany).toHaveBeenCalledWith({
      where: undefined,
      orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
      include: {
        _count: {
          select: { quotes: true },
        },
      },
    });
    expect(response.body.success).toBe(true);
    expect(response.body.data).toHaveLength(2);
    expect(response.body.data[0].quoteCount).toBe(3);
    expect(response.body.data[1].quoteCount).toBe(0);
    expect(response.body.data[0].budget).toBe('18500.00');
  });

  it('GET /api/requests?category=... passes decoded category filter including special characters', async () => {
    mockFindMany.mockResolvedValue([]);

    const response = await request(app).get('/api/requests?category=IT%20%26%20Technology');

    expect(response.status).toBe(200);
    expect(mockFindMany).toHaveBeenCalledWith({
      where: { category: 'IT & Technology' },
      orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
      include: {
        _count: {
          select: { quotes: true },
        },
      },
    });
    expect(response.body).toEqual({
      success: true,
      data: [],
    });
  });

  it('GET /api/requests returns 400 when category filter is invalid', async () => {
    const response = await request(app).get('/api/requests?category=Invalid%20Category');

    expect(response.status).toBe(400);
    expect(mockFindMany).not.toHaveBeenCalled();
    expect(response.body.success).toBe(false);
    expect(response.body.error.code).toBe('VALIDATION_ERROR');
  });

  it('returns 400 for malformed JSON payloads and 404 for unknown routes', async () => {
    const malformed = await request(app)
      .post('/api/requests')
      .set('Content-Type', 'application/json')
      .send('{"title": "Broken JSON"');

    expect(malformed.status).toBe(400);
    expect(malformed.body.error.code).toBe('INVALID_JSON');

    const missing = await request(app).get('/api/does-not-exist');
    expect(missing.status).toBe(404);
    expect(missing.body.error.code).toBe('NOT_FOUND');
  });
});
