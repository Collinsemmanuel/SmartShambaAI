import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import dotenv from 'dotenv';

// Routes
import authRoutes from './routes/auth.routes';
import userRoutes from './routes/users.routes';
import courseRoutes from './routes/courses.routes';
import conversationRoutes from './routes/conversations.routes';
import botRoutes from './routes/bot.routes';
import lessonRoutes from './routes/lessons.routes';

// Middleware
import { errorHandler } from './middleware/error.middleware';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(helmet());
app.use(cors());
app.use(express.json());

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/courses', courseRoutes);
app.use('/api/conversations', conversationRoutes);
app.use('/api/bot', botRoutes);
app.use('/api/lessons', lessonRoutes);

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'OK', timestamp: new Date().toISOString() });
});

// Error handling
app.use(errorHandler);

app.listen(PORT, () => {
  console.log(`🚀 ShamabSmart API running on port ${PORT}`);
});
