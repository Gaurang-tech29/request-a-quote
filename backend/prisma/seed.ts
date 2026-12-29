import 'dotenv/config';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

interface SeedQuote {
  id: string;
  providerName: string;
  amount: string;
  createdAt: Date;
}

interface SeedRequest {
  id: string;
  title: string;
  category: string;
  budget: string;
  city: string;
  createdAt: Date;
  quotes: SeedQuote[];
}

// Fixed past anchor keeps seed timestamps deterministic and idempotent while ensuring
// any newly created request sorts to the top of the newest-first list.
const daysAgo = (days: number, hours = 0): Date => {
  const date = new Date('2026-12-28T08:00:00.000Z');
  date.setUTCDate(date.getUTCDate() - days);
  date.setUTCHours(date.getUTCHours() - hours);
  return date;
};

// Deterministic IDs make the seed script idempotent: running it repeatedly updates
// existing seed records in place instead of creating duplicates.
const seedRequests: SeedRequest[] = [
  {
    id: 'req-seed-01',
    title: 'Corporate website development',
    category: 'IT & Technology',
    budget: '18500.00',
    city: 'Dubai',
    createdAt: daysAgo(0, 2),
    quotes: [
      {
        id: 'quote-seed-01',
        providerName: 'Al Noor Digital Studio',
        amount: '17200.00',
        createdAt: daysAgo(0, 1),
      },
      {
        id: 'quote-seed-02',
        providerName: 'Crescent Cloud Solutions',
        amount: '18900.00',
        createdAt: daysAgo(0, 1),
      },
      {
        id: 'quote-seed-03',
        providerName: 'Horizon Web Engineering',
        amount: '16500.00',
        createdAt: daysAgo(0, 0),
      },
    ],
  },
  {
    id: 'req-seed-02',
    title: 'VAT registration assistance',
    category: 'Accounting & Tax',
    budget: '4500.00',
    city: 'Abu Dhabi',
    createdAt: daysAgo(1, 3),
    quotes: [
      {
        id: 'quote-seed-04',
        providerName: 'Emirates Ledger Co.',
        amount: '4200.00',
        createdAt: daysAgo(1, 1),
      },
      {
        id: 'quote-seed-05',
        providerName: 'Capital Fiscal Advisors',
        amount: '4450.00',
        createdAt: daysAgo(0, 20),
      },
    ],
  },
  {
    id: 'req-seed-03',
    title: 'Mainland company formation consultation',
    category: 'Business Setup',
    budget: '12000.00',
    city: 'Dubai',
    createdAt: daysAgo(2, 5),
    quotes: [
      {
        id: 'quote-seed-06',
        providerName: 'Desert Peak Corporate Services',
        amount: '11500.00',
        createdAt: daysAgo(2, 2),
      },
      {
        id: 'quote-seed-07',
        providerName: 'GulfBridge Formations',
        amount: '12400.00',
        createdAt: daysAgo(1, 18),
      },
      {
        id: 'quote-seed-08',
        providerName: 'Meridian Business Setup',
        amount: '11900.00',
        createdAt: daysAgo(1, 12),
      },
      {
        id: 'quote-seed-09',
        providerName: 'Bayside Licensing Group',
        amount: '10800.00',
        createdAt: daysAgo(1, 6),
      },
    ],
  },
  {
    id: 'req-seed-04',
    title: 'B2B social media marketing campaign',
    category: 'Marketing & Advertising',
    budget: '9500.00',
    city: 'Sharjah',
    createdAt: daysAgo(3, 1),
    quotes: [],
  },
  {
    id: 'req-seed-05',
    title: 'Technical recruitment for sales engineers',
    category: 'HR & Recruitment',
    budget: '15000.00',
    city: 'Abu Dhabi',
    createdAt: daysAgo(4, 4),
    quotes: [
      {
        id: 'quote-seed-10',
        providerName: 'Pearl Talent Partners',
        amount: '14250.00',
        createdAt: daysAgo(3, 19),
      },
    ],
  },
  {
    id: 'req-seed-06',
    title: 'Commercial lease agreement review',
    category: 'Legal Services',
    budget: '6500.00',
    city: 'Dubai',
    createdAt: daysAgo(5, 6),
    quotes: [
      {
        id: 'quote-seed-11',
        providerName: 'Al Majid Legal Consultants',
        amount: '6200.00',
        createdAt: daysAgo(5, 2),
      },
      {
        id: 'quote-seed-12',
        providerName: 'Dune & Partners Advocates',
        amount: '6800.00',
        createdAt: daysAgo(4, 21),
      },
    ],
  },
  {
    id: 'req-seed-07',
    title: 'Monthly bookkeeping and payroll support',
    category: 'Accounting & Tax',
    budget: '7800.00',
    city: 'Ajman',
    createdAt: daysAgo(6, 2),
    quotes: [],
  },
  {
    id: 'req-seed-08',
    title: 'Market entry strategy workshop',
    category: 'Consulting',
    budget: '22000.00',
    city: 'Ras Al Khaimah',
    createdAt: daysAgo(8, 0),
    quotes: [
      {
        id: 'quote-seed-13',
        providerName: 'Falcon Strategy Group',
        amount: '21000.00',
        createdAt: daysAgo(7, 16),
      },
      {
        id: 'quote-seed-14',
        providerName: 'Northern Emirates Advisory',
        amount: '19800.00',
        createdAt: daysAgo(7, 10),
      },
    ],
  },
  {
    id: 'req-seed-09',
    title: 'Cloud ERP migration assessment',
    category: 'IT & Technology',
    budget: '28500.00',
    city: 'Fujairah',
    createdAt: daysAgo(10, 3),
    quotes: [
      {
        id: 'quote-seed-15',
        providerName: 'East Coast Systems Lab',
        amount: '27000.00',
        createdAt: daysAgo(9, 14),
      },
    ],
  },
];

async function main(): Promise<void> {
  let quoteTotal = 0;

  for (const item of seedRequests) {
    await prisma.request.upsert({
      where: { id: item.id },
      update: {
        title: item.title,
        category: item.category,
        budget: item.budget,
        city: item.city,
        createdAt: item.createdAt,
      },
      create: {
        id: item.id,
        title: item.title,
        category: item.category,
        budget: item.budget,
        city: item.city,
        createdAt: item.createdAt,
      },
    });

    for (const quote of item.quotes) {
      await prisma.quote.upsert({
        where: { id: quote.id },
        update: {
          requestId: item.id,
          providerName: quote.providerName,
          amount: quote.amount,
          createdAt: quote.createdAt,
        },
        create: {
          id: quote.id,
          requestId: item.id,
          providerName: quote.providerName,
          amount: quote.amount,
          createdAt: quote.createdAt,
        },
      });
      quoteTotal += 1;
    }
  }

  console.log(`Seed complete: ${seedRequests.length} requests and ${quoteTotal} quotes upserted.`);
}

main()
  .catch((error: unknown) => {
    console.error('Failed to seed database:', error instanceof Error ? error.message : error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
