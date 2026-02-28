import express from 'express';
import analysesRouter from './routes/analyses';
import { errorHandler } from './middleware/error-handler';

const app = express();
app.use(express.json());

app.get('/health', (_req, res) => res.json({ status: 'ok', timestamp: new Date().toISOString() }));

app.use('/analyses', analysesRouter);
app.use(errorHandler);

export default app;
