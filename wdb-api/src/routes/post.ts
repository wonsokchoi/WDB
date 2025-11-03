import { Router } from 'express';
import { prisma } from '../lib/prisma.js';
import { authenticate } from '../middleware/auth.js';

const router = Router();

// POST /api/post - 포스트 생성 (배틀 참가)
router.post('/', authenticate, async (req, res) => {
  try {
    const userId = req.userId!;
    const {
      battleId,
      title,
      description,
      videoUrl,
      thumbnailUrl,
      duration,
      danceStyle
    } = req.body;

    if (!battleId || !title || !videoUrl || !danceStyle) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    // 배틀 존재 여부 및 상태 확인
    const battle = await prisma.battle.findUnique({
      where: { id: battleId }
    });

    if (!battle) {
      return res.status(404).json({ error: 'Battle not found' });
    }

    if (battle.status !== 'ACTIVE') {
      return res.status(400).json({ error: 'Battle is not active for submissions' });
    }

    // 사용자 지갑 확인
    const wallet = await prisma.userWallet.findUnique({
      where: { userId }
    });

    if (!wallet || wallet.pointsBalance < battle.entryFee) {
      return res.status(400).json({ error: 'Insufficient points for entry fee' });
    }

    // 이미 참가했는지 확인
    const existingPost = await prisma.post.findFirst({
      where: {
        battleId,
        userId
      }
    });

    if (existingPost) {
      return res.status(400).json({ error: 'Already submitted to this battle' });
    }

    // 트랜잭션: 포스트 생성 + 참가비 차감
    const result = await prisma.$transaction(async (tx) => {
      // 포스트 생성
      const post = await tx.post.create({
        data: {
          battleId,
          userId,
          title,
          description,
          videoUrl,
          thumbnailUrl,
          duration,
          danceStyle
        },
        include: {
          creator: {
            select: { id: true, nickname: true }
          }
        }
      });

      // 지갑에서 참가비 차감
      await tx.userWallet.update({
        where: { userId },
        data: {
          pointsBalance: { decrement: battle.entryFee },
          pointsSpentTotal: { increment: battle.entryFee }
        }
      });

      // 거래 기록 생성
      await tx.pointTransaction.create({
        data: {
          userId,
          amount: -battle.entryFee,
          type: 'battle_entry_fee',
          description: `Entry fee for battle: ${battle.title}`
        }
      });

      return post;
    });

    res.json(result);
  } catch (error: any) {
    console.error('Create post error:', error);
    res.status(500).json({ error: error.message || 'Failed to create post' });
  }
});

// GET /api/post/:id - 특정 포스트 조회
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;

    const post = await prisma.post.findUnique({
      where: { id },
      include: {
        creator: {
          select: { id: true, nickname: true }
        },
        battle: {
          select: { id: true, title: true, status: true }
        },
        comments: {
          include: {
            user: {
              select: { id: true, nickname: true }
            }
          },
          orderBy: { createdAt: 'desc' },
          take: 10
        },
        _count: {
          select: { votes: true, comments: true }
        }
      }
    });

    if (!post) {
      return res.status(404).json({ error: 'Post not found' });
    }

    // 조회수 증가
    await prisma.post.update({
      where: { id },
      data: { views: { increment: 1 } }
    });

    res.json(post);
  } catch (error: any) {
    console.error('Get post error:', error);
    res.status(500).json({ error: error.message || 'Failed to fetch post' });
  }
});

// POST /api/post/:id/comment - 포스트에 댓글 작성
router.post('/:id/comment', authenticate, async (req, res) => {
  try {
    const userId = req.userId!;
    const { id: postId } = req.params;
    const { content } = req.body;

    if (!content || content.trim().length === 0) {
      return res.status(400).json({ error: 'Comment content is required' });
    }

    const comment = await prisma.$transaction(async (tx) => {
      // 댓글 생성
      const newComment = await tx.comment.create({
        data: {
          postId,
          userId,
          content: content.trim()
        },
        include: {
          user: {
            select: { id: true, nickname: true }
          }
        }
      });

      // 포스트의 댓글 수 업데이트
      await tx.post.update({
        where: { id: postId },
        data: { commentsCount: { increment: 1 } }
      });

      return newComment;
    });

    res.json(comment);
  } catch (error: any) {
    console.error('Create comment error:', error);
    res.status(500).json({ error: error.message || 'Failed to create comment' });
  }
});

export default router;
