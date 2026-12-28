import express from 'express';
import http from 'http';
import os from 'os';
import path from 'path';
import cors from 'cors';
import { WebSocketServer } from 'ws';
import { authRouter } from './routes/auth';
import { profilesRouter } from './routes/profiles';
import { moviesRouter } from './routes/movies';
import { userRouter } from './routes/user';
import { pickerRouter } from './routes/picker';
import { partyRouter } from './routes/party';
import { nightRouter } from './routes/night';
import { billingRouter } from './routes/billing';
import { adminRouter } from './routes/admin';
import { setupWebSockets } from './ws/partyWs';

const app = express();
const server = http.createServer(app);
const wss = new WebSocketServer({ server });

app.disable('x-powered-by');
app.use((_req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('Referrer-Policy', 'no-referrer');
  res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
  next();
});

app.use(
  cors({
    origin: true,
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'X-Profile-Id'],
  })
);
app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true, limit: '1mb' }));

// Global request logger
app.use((req, _res, next) => {
  if (process.env.NODE_ENV !== 'test') {
    console.log(`[SERVER] ${req.method} ${req.url}`);
  }
  next();
});

// API v1 routes
app.use('/api/v1', authRouter);
app.use('/api/v1', profilesRouter);
app.use('/api/v1', moviesRouter);
app.use('/api/v1', userRouter);
app.use('/api/v1', pickerRouter);
app.use('/api/v1', partyRouter);
app.use('/api/v1', nightRouter);
app.use('/api/v1', billingRouter);
app.use('/api/v1', adminRouter);

// Serve Enterprise OTT Admin Studio & Film Art Assets
const repoRoot = path.resolve(__dirname, '..', '..');
app.use('/assets/art', express.static(path.join(repoRoot, 'assets', 'art')));
app.use('/admin', express.static(path.join(repoRoot, 'admin')));
app.get('/admin', (_req, res) => {
  res.sendFile(path.join(repoRoot, 'admin', 'index.html'));
});

// Dev helper endpoints (also available at top level for convenience)
app.use('/', billingRouter);
app.use('/api/v1', authRouter);

// Health check
app.get('/health', (_req, res) => {
  res.json({ status: 'ok', service: 'kadr-mock-server', timestamp: Date.now() });
});

// 404 handler
app.use((_req, res) => {
  res.status(404).json({
    error: { code: 'NOT_FOUND', message: 'Marshrut topilmadi' },
  });
});

// Setup WebSocket handling
setupWebSockets(wss);

function getLanIp(): string {
  const nets = os.networkInterfaces();
  for (const name of Object.keys(nets)) {
    const list = nets[name];
    if (!list) continue;
    for (const net of list) {
      if (net.family === 'IPv4' && !net.internal) {
        return net.address;
      }
    }
  }
  return 'localhost';
}

const PORT = process.env.PORT || 4001;

if (process.env.NODE_ENV !== 'test') {
  const handleListenError = (err: NodeJS.ErrnoException) => {
    if (err.code === 'EADDRINUSE') {
      console.error(
        `❌ Port ${PORT} allaqachon boshqa dastur tomonidan band qilingan! Oldingi serverni yoping yoki PORT=4001 bilan ishga tushiring.`
      );
      process.exit(1);
    }
    throw err;
  };
  server.on('error', handleListenError);
  wss.on('error', handleListenError);

  server.listen(Number(PORT), () => {
    const lanIp = getLanIp();
    console.log(`🎬 KinoMedia Tv Server running on http://localhost:${PORT} (LAN: http://${lanIp}:${PORT})`);
    console.log(`🛡️ Admin Studio URL: http://localhost:${PORT}/admin`);
    console.log(`⚡ WebSocket listening on ws://localhost:${PORT} (LAN: ws://${lanIp}:${PORT})`);
    console.log(`📱 Expo Go URL: exp://${lanIp}:8081`);
    console.log(`📱 QR kodni ko'rish uchun: npm run qr`);
  });
}

export { app, server };

