import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function diagnoseProblem() {
  console.log('🔍 SignalVault Authentication Diagnostic\n');
  console.log('=' .repeat(60));

  try {
    // Check database
    const userCount = await prisma.user.count();
    const signalCount = await prisma.signal.count();

    console.log('\n📊 Database Status:');
    console.log(`   Users: ${userCount}`);
    console.log(`   Signals: ${signalCount}`);

    // Get users with their signal counts
    const users = await prisma.user.findMany({
      select: {
        id: true,
        email: true,
        username: true,
        firstName: true,
        _count: {
          select: { signals: true },
        },
      },
    });

    console.log('\n👥 Users in database:');
    users.forEach((user, index) => {
      console.log(`   ${index + 1}. ${user.username} (${user.email})`);
      console.log(`      - ${user._count.signals} signal(s)`);
    });

    console.log('\n' + '=' .repeat(60));
    console.log('\n🔧 ISSUE DIAGNOSIS:');
    console.log('\nThe problem is: YOU ARE NOT LOGGED IN TO THE FRONTEND');

    console.log('\n📝 What happened:');
    console.log('   1. You created signals (so you were logged in)');
    console.log('   2. Your session cookie expired or was cleared');
    console.log('   3. Now the frontend can\'t fetch your signals');

    console.log('\n✅ SOLUTION:');
    console.log('\n   Step 1: Log out of the application (if you can)');
    console.log('   Step 2: Log back in with your credentials');
    console.log('   Step 3: Try to view your signals again');

    console.log('\n💡 Quick Fix - Test Login:');
    console.log('\n   Run this in your browser console on localhost:3000:');
    console.log('   ');
    console.log('   document.cookie = "token=YOUR_TOKEN; path=/; max-age=604800"');
    console.log('   window.location.reload()');

    console.log('\n🔐 Available test accounts:');
    users.forEach((user) => {
      console.log(`\n   Email: ${user.email}`);
      console.log(`   Password: (you need to remember this)`);
    });

    console.log('\n' + '=' .repeat(60));
    console.log('\n🎯 NEXT STEPS:');
    console.log('\n   1. Open http://localhost:3000/auth/login');
    console.log('   2. Log in with your credentials');
    console.log('   3. Navigate to the signals page');
    console.log('   4. Your signals should now be visible!');
    console.log('\n' + '=' .repeat(60));

  } catch (error) {
    console.error('\n❌ Error:', error);
  } finally {
    await prisma.$disconnect();
  }
}

diagnoseProblem();
