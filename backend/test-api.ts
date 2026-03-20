import { PrismaClient } from '@prisma/client';
import jwt from 'jsonwebtoken';

const prisma = new PrismaClient();

async function testAPI() {
  try {
    // Get a user to test with
    const user = await prisma.user.findFirst({
      where: { username: 'kjansdk' },
    });

    if (!user) {
      console.log('❌ User not found');
      return;
    }

    console.log('✅ Found user:', user.username, user.email);
    console.log('User ID:', user.id);

    // Generate a JWT token
    const token = jwt.sign(
      { id: user.id, email: user.email, username: user.username, role: user.role },
      process.env.JWT_SECRET || 'test-secret',
      { expiresIn: '7d' }
    );

    console.log('\n🔑 Generated JWT token for testing');
    console.log('Token:', token.substring(0, 50) + '...');

    // Test getting user's signals
    const signals = await prisma.signal.findMany({
      where: { authorId: user.id },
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

    console.log(`\n📊 User has ${signals.length} signals`);
    signals.forEach((signal) => {
      console.log(`  - ${signal.title} (${signal.signalType}) - Public: ${signal.isPublic}`);
    });

    console.log('\n\n🧪 Test the API with this curl command:');
    console.log(`curl -s "http://localhost:5000/api/v1/signals/my" -H "Cookie: token=${token}"`);

  } catch (error) {
    console.error('❌ Error:', error);
  } finally {
    await prisma.$disconnect();
  }
}

testAPI();
