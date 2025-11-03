import { Router } from 'express';
import { prisma } from '../lib/prisma.js';
import { authenticate } from '../middleware/auth.js';

const router = Router();

// POST /api/vote - 포스트에 투표 (좋아요/싫어요)
router.post('/', authenticate, async (req, res) => {
  try {
    const userId = req.userId!;
    const { postId, voteType } = req.body;

    if (!postId || !voteType) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    if (voteType !== 'LIKE' && voteType !== 'DISLIKE') {
      return res.status(400).json({ error: 'Invalid vote type' });
    }

    // 포스트 조회
    const post = await prisma.post.findUnique({
      where: { id: postId },
      include: {
        battle: true,
        creator: true
      }
    });

    if (!post) {
      return res.status(404).json({ error: 'Post not found' });
    }

    // 자신의 포스트에는 투표 불가
    if (post.userId === userId) {
      return res.status(400).json({ error: 'Cannot vote on your own post' });
    }

    // 배틀이 투표 가능 상태인지 확인
    if (post.battle.status !== 'VOTING' && post.battle.status !== 'ACTIVE') {
      return res.status(400).json({ error: 'Battle is not open for voting' });
    }

    // 이미 투표했는지 확인
    const existingVote = await prisma.vote.findUnique({
      where: {
        postId_userId: {
          postId,
          userId
        }
      }
    });

    if (existingVote) {
      return res.status(400).json({ error: 'Already voted on this post' });
    }

    // 트랜잭션: 투표 생성 + 포스트 likes 업데이트 + 보상 지급
    const result = await prisma.$transaction(async (tx) => {
      // 투표 생성
      const vote = await tx.vote.create({
        data: {
          battleId: post.battleId,
          postId,
          userId,
          voteType
        }
      });

      // 좋아요인 경우 포스트의 likes 증가
      if (voteType === 'LIKE') {
        await tx.post.update({
          where: { id: postId },
          data: { likes: { increment: 1 } }
        });

        // 포스트 작성자에게 포인트 보상 (좋아요당 100 포인트)
        const rewardAmount = 100;

        await tx.userWallet.update({
          where: { userId: post.userId },
          data: {
            pointsBalance: { increment: rewardAmount },
            pointsEarnedTotal: { increment: rewardAmount }
          }
        });

        await tx.pointTransaction.create({
          data: {
            userId: post.userId,
            amount: rewardAmount,
            type: 'vote_bonus',
            description: `Received like on post: ${post.title}`
          }
        });

        await tx.post.update({
          where: { id: postId },
          data: {
            totalPointsEarned: { increment: rewardAmount }
          }
        });
      }

      return vote;
    });

    res.json(result);
  } catch (error: any) {
    console.error('Create vote error:', error);
    res.status(500).json({ error: error.message || 'Failed to create vote' });
  }
});

// GET /api/vote/user/posts - 사용자가 투표한 포스트 목록
router.get('/user/posts', authenticate, async (req, res) => {
  try {
    const userId = req.userId!;

    const votes = await prisma.vote.findMany({
      where: { userId },
      include: {
        post: {
          include: {
            creator: {
              select: { id: true, nickname: true }
            },
            battle: {
              select: { id: true, title: true, status: true }
            }
          }
        }
      },
      orderBy: { createdAt: 'desc' }
    });

    res.json(votes);
  } catch (error: any) {
    console.error('Get user votes error:', error);
    res.status(500).json({ error: error.message || 'Failed to fetch votes' });
  }
});

export default router;
