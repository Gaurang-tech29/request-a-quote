import type { Request as PrismaRequest } from '@prisma/client';
import { prisma } from '../lib/prisma';
import type { CreateRequestInput } from '../validators/request.validator';

export interface RequestDTO {
  id: string;
  title: string;
  category: string;
  budget: string;
  city: string;
  quoteCount: number;
  createdAt: string;
}

type RequestWithQuoteCount = PrismaRequest & {
  _count: {
    quotes: number;
  };
};

// Serialize Prisma Decimal values as fixed two-decimal strings so financial amounts
// never suffer from IEEE-754 floating-point drift in JSON responses.
const toRequestDTO = (record: RequestWithQuoteCount): RequestDTO => ({
  id: record.id,
  title: record.title,
  category: record.category,
  budget: record.budget.toFixed(2),
  city: record.city,
  quoteCount: record._count.quotes,
  createdAt: record.createdAt.toISOString(),
});

export const createRequest = async (input: CreateRequestInput): Promise<RequestDTO> => {
  const created = await prisma.request.create({
    data: {
      title: input.title,
      category: input.category,
      budget: input.budget,
      city: input.city,
    },
    include: {
      _count: {
        select: { quotes: true },
      },
    },
  });

  return toRequestDTO(created);
};

export const listRequests = async (category?: string): Promise<RequestDTO[]> => {
  // Prisma translates _count into a single query with aggregated quote counts,
  // avoiding N+1 lookups across the Request -> Quote relationship.
  const requests = await prisma.request.findMany({
    where: category ? { category } : undefined,
    orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
    include: {
      _count: {
        select: { quotes: true },
      },
    },
  });

  return requests.map(toRequestDTO);
};
