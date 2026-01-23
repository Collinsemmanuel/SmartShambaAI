import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import dotenv from 'dotenv';
import swaggerUi from 'swagger-ui-express';

// Initialize Sentry first
import { initSentry, Sentry } from './config/sentry';

dotenv.config();
initSentry();

// Routes
import authRoutes from './routes/auth.routes';
import userRoutes from './routes/users.routes';
import courseRoutes from './routes/courses.routes';
import conversationRoutes from './routes/conversations.routes';
import botRoutes from './routes/bot.routes';
import lessonRoutes from './routes/lessons.routes';
import adminRoutes from './routes/admin.routes';
import facilitiesRoutes from './routes/facilities.routes';

// Middleware
import { errorHandler } from './middleware/error.middleware';

// Swagger
import { specs } from './config/swagger';

const app = express();
const PORT = process.env.PORT || 3001;

// Sentry request handler must be first
app.use(Sentry.Handlers.requestHandler());
app.use(Sentry.Handlers.tracingHandler());

// Middleware
app.use(helmet());
app.use(cors());
app.use(express.json());

// API Documentation
app.use('/api/docs', swaggerUi.serve, swaggerUi.setup(specs));

// Routes (rate limiting is applied per route now)
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/courses', courseRoutes);
app.use('/api/conversations', conversationRoutes);
app.use('/api/bot', botRoutes);
app.use('/api/lessons', lessonRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/facilities', facilitiesRoutes);

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'OK', timestamp: new Date().toISOString() });
});

// Sentry error handler must be before other error handlers
app.use(Sentry.Handlers.errorHandler());

// Error handling
app.use(errorHandler);

app.listen(PORT, () => {
  console.log(`🚀 ShamabSmart API running on port ${PORT}`);
  console.log(`📚 API Documentation: http://localhost:${PORT}/api/docs`);
});
