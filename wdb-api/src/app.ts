import express from 'express';
import cors from 'cors';
import pino from 'pino';
import {pinoHttp} from 'pino-http';

import authRouter from './routes/auth.js';
import socialAuthRouter from './routes/socialAuth.js';
import walletRouter from './routes/wallet.js';
import battleRouter from './routes/battle.js';
import postRouter from './routes/post.js';
import voteRouter from './routes/vote.js';

const logger = pino({ level: 'info' });
export const app = express();

app.use(cors());
app.use(express.json({ limit: '2mb' }));
app.use(pinoHttp({ logger }));

app.get('/health', (req, res) => res.json({ ok: true }));

app.use('/api/auth', authRouter);
app.use('/api/auth/social', socialAuthRouter);
app.use('/api/wallet', walletRouter);
app.use('/api/battle', battleRouter);
app.use('/api/post', postRouter);
app.use('/api/vote', voteRouter);

