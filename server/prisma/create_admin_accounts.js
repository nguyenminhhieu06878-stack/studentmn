import dotenv from 'dotenv';
dotenv.config();
import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

const admins = [
  { name: 'Nguyễn Văn An', email: 'admin1@school.com', password: 'Admin@123' },
  { name: 'Trần Thị Bình', email: 'admin2@school.com', password: 'Admin@123' },
  { name: 'Lê Văn Cường', email: 'admin3@school.com', password: 'Admin@123' },
  { name: 'Phạm Thị Dung', email: 'admin4@school.com', password: 'Admin@123' },
  { name: 'Hoàng Văn Em', email: 'admin5@school.com', password: 'Admin@123' }
];

async function createAdmins() {
  console.log('👥 Tạo 5 tài khoản admin...\n');

  try {
    for (const admin of admins) {
      const password_hash = await bcrypt.hash(admin.password, 10);
      
      const user = await prisma.user.upsert({
        where: { email: admin.email },
        update: {
          name: admin.name,
          password_hash,
          role: 'ADMIN'
        },
        create: {
          name: admin.name,
          email: admin.email,
          password_hash,
          role: 'ADMIN'
        }
      });

      console.log(`✅ ${user.name}`);
      console.log(`   Email: ${user.email}`);
      console.log(`   Password: ${admin.password}\n`);
    }

    console.log('🎉 Hoàn thành! Đã tạo 5 tài khoản admin\n');
    console.log('📋 Danh sách tài khoản:');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    admins.forEach((a, i) => {
      console.log(`${i + 1}. ${a.name}`);
      console.log(`   Email: ${a.email}`);
      console.log(`   Password: ${a.password}`);
      console.log('');
    });
    console.log('⚠️  Lưu ý: Đổi mật khẩu sau lần đăng nhập đầu tiên!\n');

  } catch (e) {
    console.error('❌ Lỗi:', e);
    process.exit(1);
  } finally {
    await prisma.$disconnect();
  }
}

createAdmins();
