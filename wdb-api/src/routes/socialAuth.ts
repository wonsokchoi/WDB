import { Router } from 'express';
import { OAuth2Client } from 'google-auth-library';
import axios from 'axios';
import jwt from 'jsonwebtoken';
import { prisma } from '../lib/prisma.js';

const router = Router();
const googleClient = new OAuth2Client(process.env.GOOGLE_WEB_CLIENT_ID);

// Kakao 토큰 검증 및 사용자 정보 가져오기
async function verifyKakaoToken(accessToken: string) {
  const { data } = await axios.get('https://kapi.kakao.com/v2/user/me', {
    headers: { Authorization: `Bearer ${accessToken}` },
  });
  return {
    providerId: String(data.id),
    email: data.kakao_account?.email,
    nickname: data.kakao_account?.profile?.nickname || `kakao_${data.id}`,
  };
}

// Google 토큰 검증 및 사용자 정보 가져오기
async function verifyGoogleToken(idToken: string) {
  const ticket = await googleClient.verifyIdToken({
    idToken,
    audience: process.env.GOOGLE_WEB_CLIENT_ID,
  });
  const payload = ticket.getPayload();
  if (!payload) throw new Error('Invalid Google token');

  return {
    providerId: payload.sub,
    email: payload.email,
    nickname: payload.name || payload.email?.split('@')[0] || `google_${payload.sub}`,
  };
}

// POST /api/auth/social/:provider (kakao | google)
router.post('/:provider', async (req, res) => {
  try {
    const { provider } = req.params;
    const { accessToken, idToken } = req.body;

    if (!['kakao', 'google'].includes(provider)) {
      return res.status(400).json({ error: 'Invalid provider' });
    }

    // 1. 토큰 검증 및 사용자 정보 가져오기
    let userInfo;
    if (provider === 'kakao') {
      if (!accessToken) return res.status(400).json({ error: 'accessToken required' });
      userInfo = await verifyKakaoToken(accessToken);
    } else {
      if (!idToken) return res.status(400).json({ error: 'idToken required' });
      userInfo = await verifyGoogleToken(idToken);
    }

    // 2. 사용자 찾기 or 생성
    let user = await prisma.user.findUnique({
      where: { providerId: userInfo.providerId },
    });

    if (!user) {
      // 신규 사용자 생성 + 지갑 30,000P
      user = await prisma.$transaction(async (tx) => {
        const newUser = await tx.user.create({
          data: {
            email: userInfo.email,
            nickname: userInfo.nickname,
            provider,
            providerId: userInfo.providerId,
          },
        });

        await tx.userWallet.create({
          data: {
            userId: newUser.id,
            pointsBalance: 30000,
            pointsEarnedTotal: 30000,
          },
        });

        await tx.pointTransaction.create({
          data: {
            userId: newUser.id,
            amount: 30000,
            type: 'signup',
            description: `${provider} signup bonus`,
          },
        });

        return newUser;
      });
    }

    // 3. JWT 발급
    const token = jwt.sign({ userId: user.id }, process.env.JWT_SECRET!, {
      expiresIn: '30d',
    });

    res.json({
      token,
      user: {
        id: user.id,
        email: user.email,
        nickname: user.nickname,
        provider: user.provider,
      },
    });
  } catch (error: any) {
    console.error('Social auth error:', error);
    res.status(500).json({ error: error.message || 'Social authentication failed' });
  }
});

export default router;
