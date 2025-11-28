import dotenv from 'dotenv';
dotenv.config();
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function resetAutoIncrement() {
  console.log('🔄 Reset auto-increment...\n');

  try {
    const tables = [
      'User', 'Student', 'SchoolYear', 'Class', 'ClassStudent',
      'Subject', 'Score', 'Attendance', 'Conduct', 'AuditLog', 'DataConsent'
    ];

    for (const table of tables) {
      await prisma.$executeRawUnsafe(`ALTER TABLE ${table} AUTO_INCREMENT = 1`);
      console.log(`✓ Reset ${table}`);
    }

    console.log('\n✅ Hoàn thành!\n');

  } catch (e) {
    console.error('❌ Lỗi:', e.message);
  } finally {
    await prisma.$disconnect();
  }
}

resetAutoIncrement();
