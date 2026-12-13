import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import { rateLimit } from 'express-rate-limit';
import { connectDB } from './config/db.js';
import customerRoutes from './routes/customerRoutes.js';
import { errorHandler, notFound } from './middleware/errorMiddleware.js';
import { handleMcpRequest } from './mcpServer.js';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const app = express();
const port = process.env.PORT || 5000;

app.use(cors({
  origin: process.env.FRONTEND_URL ? process.env.FRONTEND_URL.split(',').map((url) => url.trim()) : true,
  credentials: true
}));
app.use(express.json({ limit: '1mb' }));
app.use(rateLimit({ windowMs: 60 * 1000, limit: 300, standardHeaders: true, legacyHeaders: false }));

app.get('/health', (req, res) => res.json({ status: 'ok', service: 'SmartFollow backend' }));
app.use('/api/customers', customerRoutes);
app.all('/mcp', handleMcpRequest);

const frontendDist = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../frontend/dist');
app.use(express.static(frontendDist));
app.use((req, res, next) => {
  if (req.method === 'GET' && !req.path.startsWith('/api/') && req.path !== '/health' && req.path !== '/mcp') {
    return res.sendFile(path.join(frontendDist, 'index.html'), (error) => {
      if (error) next();
    });
  }
  next();
});
app.use(notFound);
app.use(errorHandler);

connectDB().then(() => {
  app.listen(port, '0.0.0.0', () => console.log(`SmartFollow backend listening on port ${port}`));
}).catch((error) => {
  console.error('Failed to start backend:', error.message);
  process.exit(1);
});
