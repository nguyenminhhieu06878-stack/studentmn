import dotenv from 'dotenv';
dotenv.config();
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function resetDatabase() {
  console.log('🗑️  Bắt đầu xóa toàn bộ dữ liệu...\n');

  try {
    // Xóa theo thứ tự (foreign key constraints)
    console.log('Đang xóa dữ liệu...');
    
    await prisma.auditLog.deleteMany({});
    console.log('✓ Xóa audit logs');
    
    await prisma.dataConsent.deleteMany({});
    console.log('✓ Xóa data consents');
    
    await prisma.conduct.deleteMany({});
    console.log('✓ Xóa conducts');
    
    await prisma.attendance.deleteMany({});
    console.log('✓ Xóa attendances');
    
    await prisma.score.deleteMany({});
    console.log('✓ Xóa scores');
    
    await prisma.classStudent.deleteMany({});
    console.log('✓ Xóa class-student relations');
    
    await prisma.class.deleteMany({});
    console.log('✓ Xóa classes');
    
    await prisma.student.deleteMany({});
    console.log('✓ Xóa students');
    
    await prisma.subject.deleteMany({});
    console.log('✓ Xóa subjects');
    
    await prisma.schoolYear.deleteMany({});
    console.log('✓ Xóa school years');
    
    await prisma.user.deleteMany({});
    console.log('✓ Xóa users');

    console.log('\n🎉 Đã xóa toàn bộ dữ liệu!\n');
    console.log('📝 Để tạo dữ liệu mới, chạy:');
    console.log('   npx prisma db seed');

  } catch (e) {
    console.error('❌ Lỗi:', e);
    process.exit(1);
  } finally {
    await prisma.$disconnect();
  }
}

resetDatabase();
