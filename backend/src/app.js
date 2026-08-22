import dns from 'dns';
import express from 'express';
import session from 'express-session';
import cors from 'cors';
import dotenv from 'dotenv';

import authRoutes from './routes/authRoutes.js';
import recordRoutes from './routes/recordRoutes.js';
import { requireAuth } from './middleware/authMiddleware.js';
import { errorMiddleware } from './middleware/errorMiddleware.js';

dotenv.config();

// Preserve the DNS order returned by the operating system.
// Your network currently reaches Salesforce through IPv6/NAT64.
dns.setDefaultResultOrder('verbatim');

const app = express();
const isProduction = process.env.NODE_ENV === 'production';

if (isProduction) app.set('trust proxy', 1);

app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:5173',
  credentials: true
}));

app.use(express.json({ limit: '1mb' }));

app.use(session({
  name: 'sfcrud.sid',
  secret: process.env.SESSION_SECRET || 'development-only-change-me',
  resave: false,
  saveUninitialized: false,
  cookie: {
    httpOnly: true,
    secure: isProduction,
    sameSite: isProduction ? 'none' : 'lax',
    maxAge: 8 * 60 * 60 * 1000
  }
}));

app.get('/health', (req, res) =>
  res.json({
    ok: true,
    service: 'salesforce-crud-manager-api'
  })
);

app.use('/auth', authRoutes);
app.use('/api/records', requireAuth, recordRoutes);

app.use(errorMiddleware);

const port = Number(process.env.PORT || 5000);

app.listen(port, () => {
  console.log(`Backend listening on port ${port}`);
});