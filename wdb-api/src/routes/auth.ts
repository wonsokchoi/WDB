import { Router } from 'express';
import { prisma } from '../lib/prisma.ts';
import { z } from 'zod';
import bcrypt from 'bcrypt';
import { signJwt } from '../lib/auth.ts';

const router = Router();

const signupSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8),
  nickname: z.string().min(2)
});

router.post('/signup/email', async (req, res) => {
  const parsed = signupSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: 'INVALID_INPUT' });

  const { email, password, nickname } = parsed.data;

  const hash = await bcrypt.hash(password, 10);
  const user = await prisma.$transaction(async (tx) => {
    const u = await tx.user.create({
      data: { email, passwordHash: hash, nickname, provider: 'email' }
    });
    await tx.userWallet.create({ data: { userId: u.id }});
    await tx.pointTransaction.create({
      data: { userId: u.id, amount: 30000, type: 'signup', description: 'Welcome bonus' }
    });
    return u;
  });

  const token = signJwt({ userId: user.id });
  res.json({ user, token });
});

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string()
});

router.post('/login/email', async (req, res) => {
  const parsed = loginSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: 'INVALID_INPUT' });

  const { email, password } = parsed.data;
  const user = await prisma.user.findUnique({ where: { email } });
  if (!user?.passwordHash) return res.status(401).json({ error: 'INVALID_CREDENTIALS' });

  const ok = await bcrypt.compare(password, user.passwordHash);
  if (!ok) return res.status(401).json({ error: 'INVALID_CREDENTIALS' });

  const token = signJwt({ userId: user.id });
  res.json({ user, token });
});

export default router;

