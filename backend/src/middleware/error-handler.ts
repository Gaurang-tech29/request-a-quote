import { Prisma } from '@prisma/client';
import type { NextFunction, Request, Response } from 'express';
import { AppError } from '../lib/errors';

interface BodyParserSyntaxError extends SyntaxError {
  status?: number;
  type?: string;
}

const isMalformedJsonError = (error: unknown): error is BodyParserSyntaxError => {
  if (!(error instanceof SyntaxError)) {
    return false;
  }
  const bodyError = error as BodyParserSyntaxError;
  return bodyError.status === 400 && bodyError.type === 'entity.parse.failed';
};

const isPayloadTooLargeError = (error: unknown): boolean => {
  if (typeof error !== 'object' || error === null) {
    return false;
  }
  return (error as { type?: string }).type === 'entity.too.large';
};

export const errorHandler = (
  error: unknown,
  _req: Request,
  res: Response,
  _next: NextFunction,
): void => {
  if (error instanceof AppError) {
    res.status(error.statusCode).json({
      success: false,
      error: {
        code: error.code,
        message: error.message,
        ...(error.details ? { details: error.details } : {}),
      },
    });
    return;
  }

  if (isMalformedJsonError(error)) {
    res.status(400).json({
      success: false,
      error: {
        code: 'INVALID_JSON',
        message: 'Request body contains invalid JSON.',
      },
    });
    return;
  }

  if (isPayloadTooLargeError(error)) {
    res.status(413).json({
      success: false,
      error: {
        code: 'PAYLOAD_TOO_LARGE',
        message: 'Request payload exceeds the maximum allowed size.',
      },
    });
    return;
  }

  if (error instanceof Prisma.PrismaClientKnownRequestError) {
    if (error.code === 'P2002') {
      res.status(409).json({
        success: false,
        error: {
          code: 'CONFLICT',
          message: 'A record with the same unique details already exists.',
        },
      });
      return;
    }

    if (error.code === 'P2025') {
      res.status(404).json({
        success: false,
        error: {
          code: 'NOT_FOUND',
          message: 'The requested record could not be found.',
        },
      });
      return;
    }

    console.error('Database request error:', error.code);
    res.status(500).json({
      success: false,
      error: {
        code: 'DATABASE_ERROR',
        message: 'Unable to complete the database operation right now.',
      },
    });
    return;
  }

  if (error instanceof Prisma.PrismaClientInitializationError) {
    console.error('Database initialization error');
    res.status(503).json({
      success: false,
      error: {
        code: 'DATABASE_UNAVAILABLE',
        message: 'The database service is currently unavailable. Please try again shortly.',
      },
    });
    return;
  }

  if (process.env.NODE_ENV !== 'production') {
    console.error('Unhandled API error:', error);
  } else {
    console.error('Unhandled API error');
  }

  res.status(500).json({
    success: false,
    error: {
      code: 'INTERNAL_SERVER_ERROR',
      message: 'An unexpected error occurred. Please try again later.',
    },
  });
};
