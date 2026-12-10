import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import env from './config/env.js';
import { apiLimiter } from './middlewares/rateLimitMiddleware.js';
import { errorHandler, notFound } from './middlewares/errorMiddleware.js';
import v1Routes from './routes/v1/index.js';

const app = express();

app.use(helmet());
app.use(
  cors({
    origin: env.clientUrl,
    credentials: true,
  })
);
app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true }));

if (env.nodeEnv !== 'test') {
  app.use(morgan('dev'));
}

app.use('/api', apiLimiter);
app.use('/api/v1', v1Routes);

app.use(notFound);
app.use(errorHandler);

export default app;
