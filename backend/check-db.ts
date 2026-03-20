import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function checkDatabase() {
  try {
    console.log('🔍 Checking database...\n');

    // Count users
    const userCount = await prisma.user.count();
    console.log(`📊 Total users: ${userCount}`);

    // Count signals
    const signalCount = await prisma.signal.count();
    console.log(`📊 Total signals: ${signalCount}`);

    // Get recent signals
    const signals = await prisma.signal.findMany({
      take: 5,
      orderBy: { createdAt: 'desc' },
      include: {
        author: {
          select: {
            id: true,
            username: true,
            email: true,
          },
        },
      },
    });

    console.log('\n📝 Recent signals:');
    signals.forEach((signal, index) => {
      console.log(`\n${index + 1}. ${signal.title}`);
      console.log(`   ID: ${signal.id}`);
      console.log(`   Author: ${signal.author.username} (${signal.author.email})`);
      console.log(`   Type: ${signal.signalType}`);
      console.log(`   Public: ${signal.isPublic}`);
      console.log(`   Created: ${signal.createdAt}`);
    });

    if (signals.length === 0) {
      console.log('   No signals found in database!');
    }

  } catch (error) {
    console.error('❌ Error checking database:', error);
  } finally {
    await prisma.$disconnect();
  }
}

checkDatabase();
