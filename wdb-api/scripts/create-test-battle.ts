import { PrismaClient, BattleStatus } from '../src/generated/prisma/index.js';

const prisma = new PrismaClient();

async function createTestBattle() {
  try {
    // Create a test battle
    const battle = await prisma.battle.create({
      data: {
        title: '12월 크리스마스 배틀 🎄',
        theme: 'Christmas Special Dance Battle',
        danceStyle: 'HIPHOP',
        status: BattleStatus.ACTIVE,
        entryFee: 5000,
        firstPrize: 100000,
        secondPrize: 50000,
        thirdPrize: 30000,
        startDate: new Date(),
        endDate: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000),
        votingEndDate: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000),
      },
    });

    console.log('✅ Test battle created successfully!');
    console.log('Battle ID:', battle.id);
    console.log('Title:', battle.title);
    console.log('Status:', battle.status);
    console.log('Dance Style:', battle.danceStyle);
    console.log('Entry Fee:', battle.entryFee);
    console.log('End Date:', battle.endDate);
    console.log('Voting End Date:', battle.votingEndDate);

    return battle;
  } catch (error) {
    console.error('❌ Error creating battle:', error);
    throw error;
  } finally {
    await prisma.$disconnect();
  }
}

createTestBattle();
