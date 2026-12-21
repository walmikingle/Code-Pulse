import incidentRoutes from './routes/incidentRoutes.js';
import dashboardRoutes from './routes/dashboardRoutes.js';
import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import morgan from 'morgan';
import cookieParser from 'cookie-parser';
import { ZodError } from 'zod';
import CreateIncident from './pages/CreateIncident';
import { config } from './config/env.js';
import authRoutes from './routes/authRoutes.js';

const app = express();

app.use(helmet());

app.use(cors({
  origin: config.clientOrigin,
  credentials: true,
}));
app.use(cookieParser());
morgan.token('pathname', (req) => req.path);
app.use(morgan(':remote-addr :method :pathname :status :response-time ms'));
app.use('/api/dashboard', dashboardRoutes);
app.use(express.json({ limit: '10kb' }));


app.get('/api/health', (req, res) => {
  res.json({
    success: true,
    data: { status: 'ok' },
  });
});

app.use('/api/auth', authRoutes);
app.use('/api/incidents', incidentRoutes);
app.use((req, res, next) => {
  const error = new Error('Route not found');
  error.statusCode = 404;
  next(error);
});

const publicErrors = {
  400: { code: 'BAD_REQUEST', message: 'Invalid request' },
  401: { code: 'UNAUTHORIZED', message: 'Authentication required' },
  403: { code: 'FORBIDDEN', message: 'Forbidden' },
  404: { code: 'NOT_FOUND', message: 'Route not found' },
  413: { code: 'PAYLOAD_TOO_LARGE', message: 'Request payload is too large' },
  422: { code: 'UNPROCESSABLE_ENTITY', message: 'Validation failed' },
  500: { code: 'INTERNAL_SERVER_ERROR', message: 'Internal server error' },
};

const redactSensitiveInfo = (value) => String(value)
  .replace(/(mongodb(?:\+srv)?:\/\/)[^@\s]+@/gi, '$1[REDACTED]@')
  .replace(/((?:password|passwd|token|secret|api[_-]?key)=)[^&\s]+/gi, '$1[REDACTED]');

app.use((err, req, res, next) => {
  if (res.headersSent) {
    return next(err);
  }

  const requestedStatus = err instanceof ZodError
    ? 422
    : Number(err.statusCode ?? err.status);

  const statusCode = Object.hasOwn(publicErrors, requestedStatus)
    ? requestedStatus
    : 500;

  const publicError = publicErrors[statusCode];

  console.error('[API error]', {
    statusCode,
    diagnostic: redactSensitiveInfo(err?.stack || err?.message || 'Unknown error'),
  });

  const error = { ...publicError };

  if (err instanceof ZodError) {
    error.details = err.issues.map((issue) => ({
      code: issue.code,
      path: issue.path.map(String),
      message: issue.message,
    }));
  }

  res.status(statusCode).json({
    success: false,
    error,
  });
});

export default app;
