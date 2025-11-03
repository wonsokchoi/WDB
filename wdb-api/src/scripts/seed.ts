import { prisma } from '../lib/prisma.js';

async function main() {
  console.log('🌱 Seeding database...');

  // Create test battles
  const battle1 = await prisma.battle.create({
    data: {
      title: '힙합 댄스 배틀 1회',
      theme: '2024 겨울 시즌',
      danceStyle: 'HIPHOP',
      startDate: new Date('2024-12-01'),
      endDate: new Date('2024-12-15'),
      votingEndDate: new Date('2024-12-20'),
      status: 'VOTING',
      entryFee: 5000,
      firstPrize: 100000,
      secondPrize: 50000,
      thirdPrize: 30000,
    }
  });

  const battle2 = await prisma.battle.create({
    data: {
      title: '프리스타일 챔피언십',
      theme: '자유로운 춤의 세계',
      danceStyle: 'FREESTYLE',
      startDate: new Date('2024-12-10'),
      endDate: new Date('2024-12-25'),
      votingEndDate: new Date('2024-12-30'),
      status: 'ACTIVE',
      entryFee: 5000,
      firstPrize: 100000,
      secondPrize: 50000,
      thirdPrize: 30000,
    }
  });

  console.log('✅ Created battles:', { battle1: battle1.id, battle2: battle2.id });

  // Find or create a test user
  const testUser = await prisma.user.upsert({
    where: { email: 'test@example.com' },
    update: {},
    create: {
      email: 'test@example.com',
      passwordHash: '$2a$10$test', // placeholder
      nickname: '테스트댄서',
      provider: 'email',
      wallet: {
        create: {
          pointsBalance: 50000,
          pointsEarnedTotal: 50000,
        }
      }
    },
    include: { wallet: true }
  });

  console.log('✅ Created test user:', testUser.email);

  // Create sample posts for battle1
  const sampleVideos = [
    {
      title: '힙합 댄스 루틴 #1',
      description: '파워풀한 힙합 무브',
      videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4',
    },
    {
      title: '힙합 댄스 루틴 #2',
      description: '그루비한 플로우',
      videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerEscapes.mp4',
    },
    {
      title: '힙합 댄스 루틴 #3',
      description: '스타일리시한 무브먼트',
      videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerFun.mp4',
    }
  ];

  for (const video of sampleVideos) {
    const post = await prisma.post.create({
      data: {
        battleId: battle1.id,
        userId: testUser.id,
        title: video.title,
        description: video.description,
        videoUrl: video.videoUrl,
        danceStyle: 'HIPHOP',
        duration: 30,
      }
    });
    console.log('✅ Created post:', post.title);
  }

  console.log('🎉 Seeding completed!');
}

main()
  .catch((e) => {
    console.error('❌ Seeding failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
