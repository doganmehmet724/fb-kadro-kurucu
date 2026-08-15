import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import path from 'path';
import fs from 'fs';
import apiRoutes from './routes/apiRoutes.js';
import { transfermarktService } from './services/transfermarktService.js';
import { cacheService } from './services/cacheService.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT ? parseInt(process.env.PORT, 10) : 3001;

app.use(cors());
app.use(express.json());

// Register API Routes
app.use('/api', apiRoutes);

// Healthcheck
app.get('/health', (_req, res) => {
  res.json({ status: 'OK', timestamp: new Date().toISOString() });
});

// Serve Vite Static Production Build if dist exists
const distPath = path.join(process.cwd(), 'dist');
if (fs.existsSync(distPath)) {
  app.use(express.static(distPath));
  app.get('*', (req, res, next) => {
    if (req.path.startsWith('/api')) return next();
    res.sendFile(path.join(distPath, 'index.html'));
  });
}

// Bind to 0.0.0.0 so external clients, LAN users, and cloud instances can connect
app.listen(PORT, '0.0.0.0', async () => {
  console.log(`🚀 Fenerbahçe Squad Builder Production Server running on http://0.0.0.0:${PORT}`);
  
  // Invalidate old cache on startup
  cacheService.invalidateCache();

  console.log('----------------------------------------------------');
  console.log('📊 SERVER INITIALIZATION LOG:');
  console.log('   DATA SOURCE: TRANSFERMARKT (Keyless Live Web Engine)');
  console.log('   CACHE STATUS: INITIALIZED & FRESHENED ON STARTUP');
  console.log(`   TIMESTAMP: ${new Date().toISOString()}`);
  console.log('----------------------------------------------------');

  // Initial background warm-up from Transfermarkt
  await transfermarktService.fetchAndRefreshData(true);
});
