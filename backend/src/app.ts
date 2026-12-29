import cors, { type CorsOptions } from 'cors';
import express, { type Express } from 'express';
import helmet from 'helmet';
import { AppError } from './lib/errors';
import { errorHandler } from './middleware/error-handler';
import { notFoundHandler } from './middleware/not-found';
import healthRoutes from './routes/health.routes';
import requestRoutes from './routes/request.routes';

const getAllowedOrigins = (): string[] => {
  const raw = process.env.CORS_ORIGIN ?? 'http://localhost:3000';
  return raw
    .split(',')
    .map((origin) => origin.trim().replace(/\/+$/, ''))
    .filter((origin) => origin.length > 0);
};

export const createApp = (): Express => {
  const app = express();
  const allowedOrigins = getAllowedOrigins();

  const corsOptions: CorsOptions = {
    origin: (origin, callback) => {
      // Allow non-browser clients (curl, health checks, Supertest) with no Origin header.
      if (!origin) {
        callback(null, true);
        return;
      }

      const normalized = origin.replace(/\/+$/, '');
      if (allowedOrigins.includes(normalized)) {
        callback(null, true);
        return;
      }

      callback(new AppError(403, 'CORS_FORBIDDEN', 'Origin is not permitted by CORS policy.'));
    },
    methods: ['GET', 'POST', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Accept'],
  };

  app.disable('x-powered-by');
  app.use(helmet());
  app.use(cors(corsOptions));
  app.use(express.json({ limit: '10kb' }));

  app.use('/api/health', healthRoutes);
  app.use('/api/requests', requestRoutes);

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
};
