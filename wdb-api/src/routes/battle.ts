import { Router } from 'express';
import { prisma } from '../lib/prisma.js';
import { authenticate } from '../middleware/auth.js';

const router = Router();

// GET /api/battle - 배틀 목록 조회 (status 필터링)
router.get('/', async (req, res) => {
  try {
    const { status } = req.query;

    // Convert lowercase to uppercase for Prisma enum
    const where = status ? { status: (status as string).toUpperCase() as any } : {};

    const battles = await prisma.battle.findMany({
      where,
      orderBy: { startDate: 'desc' },
      include: {
        _count: {
          select: { posts: true }
        }
      }
    });

    res.json(battles);
  } catch (error: any) {
    console.error('Get battles error:', error);
    res.status(500).json({ error: error.message || 'Failed to fetch battles' });
  }
});

// GET /api/battle/:id - 특정 배틀 조회
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;

    const battle = await prisma.battle.findUnique({
      where: { id },
      include: {
        posts: {
          include: {
            creator: {
              select: { id: true, nickname: true }
            },
            _count: {
              select: { votes: true, comments: true }
            }
          },
          orderBy: { likes: 'desc' }
        },
        _count: {
          select: { posts: true, votes: true }
        }
      }
    });

    if (!battle) {
      return res.status(404).json({ error: 'Battle not found' });
    }

    res.json(battle);
  } catch (error: any) {
    console.error('Get battle error:', error);
    res.status(500).json({ error: error.message || 'Failed to fetch battle' });
  }
});

// POST /api/battle - 배틀 생성 (관리자용, 인증 필요)
router.post('/', authenticate, async (req, res) => {
  try {
    const {
      title,
      theme,
      danceStyle,
      startDate,
      endDate,
      votingEndDate,
      entryFee,
      firstPrize,
      secondPrize,
      thirdPrize,
      coverImage
    } = req.body;

    if (!title || !danceStyle || !startDate || !endDate || !votingEndDate) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    const battle = await prisma.battle.create({
      data: {
        title,
        theme,
        danceStyle,
        startDate: new Date(startDate),
        endDate: new Date(endDate),
        votingEndDate: new Date(votingEndDate),
        entryFee: entryFee || 5000,
        firstPrize: firstPrize || 100000,
        secondPrize: secondPrize || 50000,
        thirdPrize: thirdPrize || 30000,
        coverImage,
        status: 'UPCOMING'
      }
    });

    res.json(battle);
  } catch (error: any) {
    console.error('Create battle error:', error);
    res.status(500).json({ error: error.message || 'Failed to create battle' });
  }
});

// GET /api/battle/:battleId/posts - 배틀의 포스트 목록 조회
router.get('/:battleId/posts', authenticate, async (req, res) => {
  try {
    const { battleId } = req.params;
    const userId = req.userId!;

    // 사용자가 이미 투표한 포스트 ID 조회
    const votedPosts = await prisma.vote.findMany({
      where: {
        battleId,
        userId
      },
      select: { postId: true }
    });

    const votedPostIds = votedPosts.map(v => v.postId);

    // 배틀의 모든 포스트 조회
    const posts = await prisma.post.findMany({
      where: { battleId },
      include: {
        creator: {
          select: { id: true, nickname: true }
        },
        votes: {
          where: { userId },
          select: { voteType: true }
        },
        _count: {
          select: { votes: true, comments: true }
        }
      },
      orderBy: { createdAt: 'desc' }
    });

    // 각 포스트에 투표 여부 추가
    const postsWithVoteStatus = posts.map(post => ({
      ...post,
      hasVoted: votedPostIds.includes(post.id),
      userVote: post.votes[0]?.voteType || null
    }));

    res.json(postsWithVoteStatus);
  } catch (error: any) {
    console.error('Get battle posts error:', error);
    res.status(500).json({ error: error.message || 'Failed to fetch posts' });
  }
});

export default router;
