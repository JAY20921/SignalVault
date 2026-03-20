/**
 * SignalVault Database Seed Script
 * Creates initial admin user and sample signal cards
 */

import { PrismaClient, Role, SignalType, RiskLevel, SignalStatus } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('🚀 Starting database seed...\n');

  // Create Admin User
  const adminPassword = await bcrypt.hash('Admin123!@#', 12);
  const admin = await prisma.user.upsert({
    where: { email: 'admin@signalvault.io' },
    update: {},
    create: {
      email: 'admin@signalvault.io',
      username: 'admin',
      passwordHash: adminPassword,
      firstName: 'Signal',
      lastName: 'Admin',
      role: Role.ADMIN,
      isActive: true,
    },
  });
  console.log('✅ Admin user created:', admin.email);

  // Create Demo User
  const userPassword = await bcrypt.hash('User123!@#', 12);
  const demoUser = await prisma.user.upsert({
    where: { email: 'trader@signalvault.io' },
    update: {},
    create: {
      email: 'trader@signalvault.io',
      username: 'alextrader',
      passwordHash: userPassword,
      firstName: 'Alex',
      lastName: 'Trader',
      role: Role.USER,
      isActive: true,
    },
  });
  console.log('✅ Demo user created:', demoUser.email);

  // Create Sample Signal Cards
  const sampleSignals = [
    {
      title: 'Bitcoin Strong Buy Signal',
      description: 'BTC showing strong momentum with RSI divergence and increasing volume. Key support held at $45,000. Technical analysis shows a bullish divergence on the 4H chart.',
      asset: 'BTC',
      signalType: SignalType.BUY,
      riskLevel: RiskLevel.MEDIUM,
      confidence: 85,
      entryPrice: 47500.00,
      targetPrice: 55000.00,
      stopLoss: 44000.00,
      reasoning: 'MACD crossing above signal line with increasing histogram. Volume profile suggests accumulation phase. Key resistance at $52,000 needs to be broken for continuation.',
      status: SignalStatus.ACTIVE,
      isPublic: true,
      authorId: admin.id,
      tags: ['bitcoin', 'momentum', 'technical'],
    },
    {
      title: 'Ethereum DeFi Breakout',
      description: 'ETH breaking out of consolidation pattern. DeFi TVL increasing, suggesting renewed interest in the ecosystem.',
      asset: 'ETH',
      signalType: SignalType.BUY,
      riskLevel: RiskLevel.MEDIUM,
      confidence: 75,
      entryPrice: 2800.00,
      targetPrice: 3500.00,
      stopLoss: 2500.00,
      reasoning: 'Ethereum showing strength relative to Bitcoin. ETH/BTC ratio turning bullish. Layer 2 adoption accelerating with lower gas fees driving usage.',
      status: SignalStatus.ACTIVE,
      isPublic: true,
      authorId: demoUser.id,
      tags: ['ethereum', 'defi', 'breakout'],
    },
    {
      title: 'Solana Caution - Overextended',
      description: 'SOL showing signs of exhaustion after 40% rally. Consider taking partial profits and waiting for pullback.',
      asset: 'SOL',
      signalType: SignalType.HOLD,
      riskLevel: RiskLevel.HIGH,
      confidence: 65,
      entryPrice: 120.00,
      targetPrice: 150.00,
      stopLoss: 100.00,
      reasoning: 'RSI in overbought territory. Expecting a pullback to the 20 EMA before continuation. Network metrics remain strong but price needs consolidation.',
      status: SignalStatus.ACTIVE,
      isPublic: true,
      authorId: admin.id,
      tags: ['solana', 'caution', 'overbought'],
    },
    {
      title: 'NVIDIA AI Play',
      description: 'NVDA showing continued strength with AI momentum. Data center revenue expected to beat estimates.',
      asset: 'NVDA',
      signalType: SignalType.BUY,
      riskLevel: RiskLevel.HIGH,
      confidence: 70,
      entryPrice: 850.00,
      targetPrice: 1000.00,
      stopLoss: 780.00,
      reasoning: 'AI chip demand remains robust. Options market pricing in 8% move. Risk defined entry recommended with stop below recent swing low.',
      status: SignalStatus.ACTIVE,
      isPublic: false,
      authorId: demoUser.id,
      tags: ['nvidia', 'stocks', 'ai'],
    },
    {
      title: 'Chainlink Integration Catalyst',
      description: 'LINK showing accumulation pattern ahead of major protocol integrations. Oracle demand increasing.',
      asset: 'LINK',
      signalType: SignalType.WATCH,
      riskLevel: RiskLevel.MEDIUM,
      confidence: 72,
      entryPrice: 15.00,
      targetPrice: 22.00,
      stopLoss: 12.50,
      reasoning: 'Multiple DeFi protocols announcing Chainlink integration. CCIP adoption growing. Technical setup suggests breakout imminent.',
      status: SignalStatus.ACTIVE,
      isPublic: true,
      authorId: admin.id,
      tags: ['chainlink', 'oracle', 'defi'],
    },
    {
      title: 'Gold Safe Haven Rally',
      description: 'Geopolitical tensions driving gold demand. Central banks accumulating at record pace.',
      asset: 'XAU',
      signalType: SignalType.BUY,
      riskLevel: RiskLevel.LOW,
      confidence: 88,
      entryPrice: 2150.00,
      targetPrice: 2400.00,
      stopLoss: 2050.00,
      reasoning: 'Gold breaking all-time highs with strong momentum. Central bank buying at record levels. Real yields declining support bullish thesis.',
      status: SignalStatus.ACTIVE,
      isPublic: true,
      authorId: demoUser.id,
      tags: ['gold', 'commodities', 'safe-haven'],
    },
    {
      title: 'Avalanche Ecosystem Growth',
      description: 'AVAX showing strength as subnet adoption increases. Gaming and enterprise solutions driving demand.',
      asset: 'AVAX',
      signalType: SignalType.BUY,
      riskLevel: RiskLevel.HIGH,
      confidence: 68,
      entryPrice: 38.00,
      targetPrice: 55.00,
      stopLoss: 32.00,
      reasoning: 'Subnet architecture gaining traction with major gaming studios. TVL recovering with new DeFi protocols launching. Risk/reward favorable at current levels.',
      status: SignalStatus.ACTIVE,
      isPublic: true,
      authorId: admin.id,
      tags: ['avalanche', 'gaming', 'layer1'],
    },
    {
      title: 'XRP Legal Victory Play',
      description: 'XRP benefiting from regulatory clarity. Institutional interest returning after court ruling.',
      asset: 'XRP',
      signalType: SignalType.HOLD,
      riskLevel: RiskLevel.MEDIUM,
      confidence: 60,
      entryPrice: 0.55,
      targetPrice: 0.85,
      stopLoss: 0.45,
      reasoning: 'SEC case providing clarity for broader crypto market. ODL adoption continuing. Wait for clear breakout above resistance for entry.',
      status: SignalStatus.ACTIVE,
      isPublic: false,
      authorId: demoUser.id,
      tags: ['xrp', 'regulatory', 'payments'],
    },
  ];

  for (const signal of sampleSignals) {
    const created = await prisma.signal.create({
      data: {
        title: signal.title,
        description: signal.description,
        asset: signal.asset,
        signalType: signal.signalType,
        riskLevel: signal.riskLevel,
        confidence: signal.confidence,
        entryPrice: signal.entryPrice,
        targetPrice: signal.targetPrice,
        stopLoss: signal.stopLoss,
        reasoning: signal.reasoning,
        status: signal.status,
        isPublic: signal.isPublic,
        authorId: signal.authorId,
        tags: signal.tags,
      },
    });
    console.log(`✅ Signal created: ${created.title}`);
  }

  // Create audit log entries
  await prisma.auditLog.createMany({
    data: [
      { userId: admin.id, action: 'USER_REGISTERED', entityType: 'User', entityId: admin.id },
      { userId: demoUser.id, action: 'USER_REGISTERED', entityType: 'User', entityId: demoUser.id },
    ],
  });
  console.log('✅ Audit logs created');

  console.log('\n🎉 Database seeding completed successfully!\n');
  console.log('╔════════════════════════════════════════════════════════════╗');
  console.log('║                    Test Credentials                        ║');
  console.log('╠════════════════════════════════════════════════════════════╣');
  console.log('║  Admin:  admin@signalvault.io  /  Admin123!@#              ║');
  console.log('║  User:   trader@signalvault.io /  User123!@#               ║');
  console.log('╚════════════════════════════════════════════════════════════╝\n');
}

main()
  .catch((e) => {
    console.error('❌ Seed failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
