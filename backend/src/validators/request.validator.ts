import { z } from 'zod';
import {
  BUDGET_MAX_AMOUNT,
  SERVICE_CATEGORIES,
  TITLE_MAX_LENGTH,
  TITLE_MIN_LENGTH,
  UAE_CITIES,
} from '../lib/constants';
import { AppError, type ErrorFieldMap } from '../lib/errors';

const DECIMAL_WITH_UP_TO_TWO_PLACES = /^\d+(\.\d{1,2})?$/;

const budgetSchema = z.unknown().transform((value, ctx): string => {
  if (typeof value === 'number') {
    if (!Number.isFinite(value)) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'Budget must be a valid finite number.',
      });
      return z.NEVER;
    }

    if (value <= 0) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'Budget must be greater than 0 AED.',
      });
      return z.NEVER;
    }

    if (value > BUDGET_MAX_AMOUNT) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: `Budget cannot exceed AED ${BUDGET_MAX_AMOUNT.toLocaleString('en-US')}.`,
      });
      return z.NEVER;
    }

    const raw = String(value);
    if (!DECIMAL_WITH_UP_TO_TWO_PLACES.test(raw)) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'Budget can include at most two decimal places.',
      });
      return z.NEVER;
    }

    return value.toFixed(2);
  }

  if (typeof value === 'string') {
    const trimmed = value.trim();
    if (trimmed.length === 0) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'Budget is required.',
      });
      return z.NEVER;
    }

    if (!/^-?\d+(\.\d+)?$/.test(trimmed)) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'Budget must be a valid numeric amount.',
      });
      return z.NEVER;
    }

    const numeric = Number(trimmed);
    if (!Number.isFinite(numeric)) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'Budget must be a valid finite number.',
      });
      return z.NEVER;
    }

    if (numeric <= 0) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'Budget must be greater than 0 AED.',
      });
      return z.NEVER;
    }

    if (numeric > BUDGET_MAX_AMOUNT) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: `Budget cannot exceed AED ${BUDGET_MAX_AMOUNT.toLocaleString('en-US')}.`,
      });
      return z.NEVER;
    }

    if (!DECIMAL_WITH_UP_TO_TWO_PLACES.test(trimmed)) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'Budget can include at most two decimal places.',
      });
      return z.NEVER;
    }

    return numeric.toFixed(2);
  }

  ctx.addIssue({
    code: z.ZodIssueCode.custom,
    message:
      value === undefined || value === null
        ? 'Budget is required.'
        : 'Budget must be a valid numeric amount.',
  });
  return z.NEVER;
});

export const createRequestSchema = z.object({
  title: z
    .string({
      required_error: 'Request title is required.',
      invalid_type_error: 'Request title must be text.',
    })
    .trim()
    .min(TITLE_MIN_LENGTH, `Request title must be at least ${TITLE_MIN_LENGTH} characters.`)
    .max(TITLE_MAX_LENGTH, `Request title cannot exceed ${TITLE_MAX_LENGTH} characters.`),
  category: z.enum(SERVICE_CATEGORIES, {
    errorMap: (issue) => ({
      message:
        issue.code === 'invalid_type'
          ? 'Please select a service category.'
          : 'Please select a valid service category.',
    }),
  }),
  budget: budgetSchema,
  city: z.enum(UAE_CITIES, {
    errorMap: (issue) => ({
      message:
        issue.code === 'invalid_type' ? 'Please select a city.' : 'Please select a valid UAE city.',
    }),
  }),
});

export const listRequestsQuerySchema = z.object({
  category: z
    .string()
    .trim()
    .optional()
    .transform((value) => (value && value.length > 0 ? value : undefined))
    .refine(
      (value) => value === undefined || (SERVICE_CATEGORIES as readonly string[]).includes(value),
      {
        message: 'Invalid category filter. Please select a supported service category.',
      },
    ),
});

export type CreateRequestInput = z.infer<typeof createRequestSchema>;

const formatZodIssues = (error: z.ZodError): ErrorFieldMap => {
  const details: ErrorFieldMap = {};

  for (const issue of error.issues) {
    const field = issue.path[0] ? String(issue.path[0]) : 'request';
    if (!details[field]) {
      details[field] = issue.message;
    }
  }

  return details;
};

export const parseCreateRequest = (payload: unknown): CreateRequestInput => {
  const result = createRequestSchema.safeParse(payload);
  if (!result.success) {
    throw new AppError(
      400,
      'VALIDATION_ERROR',
      'Please review the highlighted fields and try again.',
      formatZodIssues(result.error),
    );
  }
  return result.data;
};

export const parseListRequestsQuery = (query: unknown): { category?: string } => {
  const result = listRequestsQuerySchema.safeParse(query);
  if (!result.success) {
    throw new AppError(
      400,
      'VALIDATION_ERROR',
      'Invalid category filter parameter.',
      formatZodIssues(result.error),
    );
  }
  return result.data;
};
