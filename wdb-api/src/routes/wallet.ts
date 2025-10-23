import { Router } from 'express';
import { prisma } from '../lib/prisma.js';
import { verifyJwt } from '../lib/auth.js';

const router = Router();

// 간단한 JWT 미들웨어 (Day1 임시)
router.use((req, res, next) => {
  const auth = req.headers.authorization;
  if (!auth?.startsWith('Bearer ')) return res.status(401).json({ error: 'NO_TOKEN' });
  try {
    const payload = verifyJwt(auth.slice(7));
    (req as any).userId = payload.userId;
    next();
  } catch {
    return res.status(401).json({ error: 'INVALID_TOKEN' });
  }
});

router.get('/', async (req, res) => {
  const userId = (req as any).userId as string;
  const wallet = await prisma.userWallet.findUnique({ where: { userId }});
  const recentTransactions = await prisma.pointTransaction.findMany({
    where: { userId },
    orderBy: { createdAt: 'desc' },
    take: 10
  });
  res.json({ wallet, recentTransactions });
});

export default router;

