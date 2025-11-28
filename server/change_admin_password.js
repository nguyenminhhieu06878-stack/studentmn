/**
 * Script đổi mật khẩu admin
 * Chạy: node change_admin_password.js
 */

const bcrypt = require('bcrypt');
const { PrismaClient } = require('@prisma/client');
const readline = require('readline');

const prisma = new PrismaClient();

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

function question(query) {
  return new Promise(resolve => rl.question(query, resolve));
}

async function changePassword() {
  try {
    console.log('\n🔐 ĐỔI MẬT KHẨU ADMIN\n');
    
    // Nhập email
    const email = await question('Nhập email admin (mặc định: admin@school.com): ');
    const adminEmail = email.trim() || 'admin@school.com';
    
    // Kiểm tra admin có tồn tại không
    const admin = await prisma.user.findUnique({
      where: { email: adminEmail }
    });
    
    if (!admin) {
      console.log(`\n❌ Không tìm thấy admin với email: ${adminEmail}`);
      rl.close();
      return;
    }
    
    console.log(`\n✓ Tìm thấy admin: ${admin.name}`);
    
    // Nhập mật khẩu mới
    const newPassword = await question('\nNhập mật khẩu mới (tối thiểu 6 ký tự): ');
    
    if (newPassword.length < 6) {
      console.log('\n❌ Mật khẩu phải có ít nhất 6 ký tự!');
      rl.close();
      return;
    }
    
    // Xác nhận mật khẩu
    const confirmPassword = await question('Xác nhận mật khẩu mới: ');
    
    if (newPassword !== confirmPassword) {
      console.log('\n❌ Mật khẩu xác nhận không khớp!');
      rl.close();
      return;
    }
    
    // Hash password
    console.log('\n⏳ Đang cập nhật mật khẩu...');
    const hash = await bcrypt.hash(newPassword, 10);
    
    // Cập nhật database
    await prisma.user.update({
      where: { email: adminEmail },
      data: { password_hash: hash }
    });
    
    console.log('\n✅ Đổi mật khẩu thành công!');
    console.log(`\n📋 Thông tin đăng nhập mới:`);
    console.log(`   Email: ${adminEmail}`);
    console.log(`   Password: ${newPassword}`);
    console.log('\n⚠️  Lưu ý: Hãy ghi nhớ mật khẩu mới!\n');
    
  } catch (error) {
    console.error('\n❌ Lỗi:', error.message);
  } finally {
    rl.close();
    await prisma.$disconnect();
  }
}

changePassword();
