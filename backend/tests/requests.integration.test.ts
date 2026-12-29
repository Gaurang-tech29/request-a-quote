import 'dotenv/config';
import { PrismaClient } from '@prisma/client';
import request from 'supertest';
import { afterAll, beforeEach, describe, expect, it } from 'vitest';

const testDatabaseUrl = process.env.TEST_DATABASE_URL;
const primaryDatabaseUrl = process.env.DATABASE_URL;

// Guard against accidentally wiping a real development or production database.
const canRunIntegrationTests = Boolean(testDatabaseUrl) && testDatabaseUrl !== primaryDatabaseUrl;

if (canRunIntegrationTests && testDatabaseUrl) {
  process.env.DATABASE_URL = testDatabaseUrl;
}

describe.skipIf(!canRunIntegrationTests)(
  'Request a Quote API — PostgreSQL integration tests',
  () => {
    let prisma: PrismaClient;
    let app: Awaited<ReturnType<(typeof import('../src/app'))['createApp']>>;

    beforeEach(async () => {
      if (!prisma) {
        const prismaModule = await import('../src/lib/prisma');
        prisma = prismaModule.prisma;
        const appModule = await import('../src/app');
        app = appModule.createApp();
      }
      await prisma.quote.deleteMany();
      await prisma.request.deleteMany();
    });

    afterAll(async () => {
      if (prisma) {
        await prisma.quote.deleteMany();
        await prisma.request.deleteMany();
        await prisma.$disconnect();
      }
    });

    it('creates a valid request, returns 201, and persists it in PostgreSQL', async () => {
      const response = await request(app).post('/api/requests').send({
        title: 'Corporate website development',
        category: 'IT & Technology',
        budget: 5000,
        city: 'Dubai',
      });

      expect(response.status).toBe(201);
      expect(response.body.success).toBe(true);
      expect(response.body.data).toMatchObject({
        title: 'Corporate website development',
        category: 'IT & Technology',
        budget: '5000.00',
        city: 'Dubai',
        quoteCount: 0,
      });

      const persisted = await prisma.request.findUnique({
        where: { id: response.body.data.id },
      });
      expect(persisted).not.toBeNull();
      expect(persisted?.title).toBe('Corporate website development');
    });

    it('returns 400 when required fields are missing', async () => {
      const response = await request(app).post('/api/requests').send({
        title: 'Missing fields request',
      });

      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
      expect(response.body.error.code).toBe('VALIDATION_ERROR');
    });

    it('returns 400 for negative or zero budgets', async () => {
      const negative = await request(app).post('/api/requests').send({
        title: 'Negative budget request',
        category: 'Consulting',
        budget: -100,
        city: 'Dubai',
      });
      expect(negative.status).toBe(400);

      const zero = await request(app).post('/api/requests').send({
        title: 'Zero budget request',
        category: 'Consulting',
        budget: 0,
        city: 'Dubai',
      });
      expect(zero.status).toBe(400);
    });

    it('lists existing requests ordered newest first', async () => {
      await prisma.request.create({
        data: {
          title: 'Older request',
          category: 'Legal Services',
          budget: '3000.00',
          city: 'Sharjah',
          createdAt: new Date('2026-12-01T10:00:00.000Z'),
        },
      });
      await prisma.request.create({
        data: {
          title: 'Newer request',
          category: 'Business Setup',
          budget: '12000.00',
          city: 'Dubai',
          createdAt: new Date('2026-12-10T10:00:00.000Z'),
        },
      });

      const response = await request(app).get('/api/requests');

      expect(response.status).toBe(200);
      expect(response.body.data).toHaveLength(2);
      expect(response.body.data[0].title).toBe('Newer request');
      expect(response.body.data[1].title).toBe('Older request');
    });

    it('filters requests accurately by category via query string', async () => {
      await prisma.request.createMany({
        data: [
          {
            title: 'Cloud migration project',
            category: 'IT & Technology',
            budget: '20000.00',
            city: 'Dubai',
          },
          {
            title: 'Payroll bookkeeping setup',
            category: 'Accounting & Tax',
            budget: '4500.00',
            city: 'Abu Dhabi',
          },
        ],
      });

      const response = await request(app).get('/api/requests?category=IT%20%26%20Technology');

      expect(response.status).toBe(200);
      expect(response.body.data).toHaveLength(1);
      expect(response.body.data[0].title).toBe('Cloud migration project');

      const empty = await request(app).get('/api/requests?category=Other');
      expect(empty.status).toBe(200);
      expect(empty.body.data).toEqual([]);
    });

    it('calculates quoteCount accurately for requests with 0 and multiple quotes', async () => {
      const withQuotes = await prisma.request.create({
        data: {
          title: 'Website redesign',
          category: 'IT & Technology',
          budget: '15000.00',
          city: 'Dubai',
          quotes: {
            create: [
              { providerName: 'Al Noor Digital', amount: '14000.00' },
              { providerName: 'Crescent Cloud', amount: '15500.00' },
              { providerName: 'Horizon Web', amount: '13800.00' },
            ],
          },
        },
      });

      const withoutQuotes = await prisma.request.create({
        data: {
          title: 'New brand campaign',
          category: 'Marketing & Advertising',
          budget: '8500.00',
          city: 'Ajman',
        },
      });

      const response = await request(app).get('/api/requests');

      expect(response.status).toBe(200);
      const byId = new Map(
        response.body.data.map((item: { id: string; quoteCount: number }) => [
          item.id,
          item.quoteCount,
        ]),
      );
      expect(byId.get(withQuotes.id)).toBe(3);
      expect(byId.get(withoutQuotes.id)).toBe(0);
    });
  },
);
