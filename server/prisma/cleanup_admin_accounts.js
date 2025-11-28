import dotenv from 'dotenv';
dotenv.config();
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function cleanupAdmins() {
  console.log('🧹 Dọn dẹp tài khoản admin...\n');

  try {
    // Xóa các tài khoản admin thừa (giữ lại 2 tài khoản đầu)
    const emailsToDelete = [
      'admin3@school.com',
      'admin4@school.com', 
      'admin5@school.com'
    ];

    for (const email of emailsToDelete) {
      const user = await prisma.user.findUnique({ where: { email } });
      
      if (user) {
        await prisma.user.delete({ where: { email } });
        console.log(`❌ Đã xóa: ${email}`);
      }
    }

    console.log('\n✅ Hoàn thành! Còn lại 2 tài khoản admin:\n');
    
    const remainingAdmins = await prisma.user.findMany({
      where: { role: 'ADMIN' },
      orderBy: { id: 'asc' }
    });

    console.log('📋 Danh sách tài khoản admin:');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    remainingAdmins.forEach((admin, i) => {
      console.log(`${i + 1}. ${admin.name}`);
      console.log(`   Email: ${admin.email}`);
      console.log(`   ID: ${admin.id}\n`);
    });

  } catch (e) {
    console.error('❌ Lỗi:', e);
    process.exit(1);
  } finally {
    await prisma.$disconnect();
  }
}

cleanupAdmins();
