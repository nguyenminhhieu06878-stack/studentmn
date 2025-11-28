import dotenv from 'dotenv';
dotenv.config();
import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';
import { execSync } from 'child_process';

const prisma = new PrismaClient();

console.log('🚀 Bắt đầu tạo toàn bộ dữ liệu...\n');

try {
  // 1. Seed cơ bản
  console.log('1️⃣ Tạo admin, môn học, năm học...');
  execSync('npx prisma db seed', { stdio: 'inherit', cwd: process.cwd() });
  
  // 2. Tạo học sinh
  console.log('\n2️⃣ Tạo học sinh...');
  execSync('node prisma/seed_students.js', { stdio: 'inherit', cwd: process.cwd() });
  
  // 3. Tạo lớp và phân học sinh
  console.log('\n3️⃣ Tạo lớp và phân học sinh...');
  execSync('node prisma/seed_demo.js', { stdio: 'inherit', cwd: process.cwd() });
  
  // 4. Tạo điểm
  console.log('\n4️⃣ Tạo điểm cho học sinh...');
  execSync('node prisma/seed_scores.js', { stdio: 'inherit', cwd: process.cwd() });
  
  // 5. Cập nhật SĐT
  console.log('\n5️⃣ Cập nhật số điện thoại...');
  execSync('node prisma/update_phone_numbers.js', { stdio: 'inherit', cwd: process.cwd() });
  
  // 6. Xác nhận đồng ý
  console.log('\n6️⃣ Xác nhận đồng ý...');
  execSync('node prisma/approve_all_consents.js', { stdio: 'inherit', cwd: process.cwd() });
  
  // 7. Tạo thêm 1 admin (đã có 1 từ seed)
  console.log('\n7️⃣ Tạo tài khoản admin thứ 2...');
  const password_hash = await bcrypt.hash('Admin@123', 10);
  await prisma.user.upsert({
    where: { email: 'admin2@school.com' },
    update: {},
    create: {
      name: 'Trần Thị Bình',
      email: 'admin2@school.com',
      password_hash,
      role: 'ADMIN'
    }
  });
  
  console.log('\n✅ Hoàn thành tất cả!\n');
  console.log('📋 Tài khoản đăng nhập:');
  console.log('   1. admin@school.com / admin123');
  console.log('   2. admin2@school.com / Admin@123\n');
  
} catch (e) {
  console.error('❌ Lỗi:', e.message);
  process.exit(1);
} finally {
  await prisma.$disconnect();
}
