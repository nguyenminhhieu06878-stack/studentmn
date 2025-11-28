import dotenv from 'dotenv';
dotenv.config();
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

// Tạo số điện thoại Việt Nam hợp lệ
function generateVietnamesePhone() {
  // Các đầu số di động phổ biến ở VN
  const prefixes = [
    '091', '094', '088', '083', '084', '085', '081', '082', // Vinaphone
    '090', '093', '089', '070', '079', '077', '076', '078', // Mobifone
    '096', '097', '098', '086', '032', '033', '034', '035', '036', '037', '038', '039', // Viettel
    '092', '056', '058', '099', '059' // Vietnamobile, Gmobile
  ];
  
  const prefix = prefixes[Math.floor(Math.random() * prefixes.length)];
  const suffix = Math.floor(1000000 + Math.random() * 9000000); // 7 chữ số
  
  return `0${prefix.slice(1)}${suffix}`;
}

async function updatePhoneNumbers() {
  console.log('🔄 Bắt đầu cập nhật số điện thoại phụ huynh...\n');

  try {
    // Lấy tất cả học sinh
    const students = await prisma.student.findMany();
    
    console.log(`📊 Tìm thấy ${students.length} học sinh\n`);

    let updated = 0;
    
    for (const student of students) {
      // Tạo số điện thoại mới
      const newPhone = generateVietnamesePhone();
      
      await prisma.student.update({
        where: { id: student.id },
        data: {
          parent_phone: newPhone
        }
      });
      
      updated++;
      
      if (updated % 10 === 0) {
        console.log(`   ✅ Đã cập nhật ${updated}/${students.length} học sinh...`);
      }
    }

    console.log(`\n🎉 Hoàn thành!`);
    console.log(`   📱 Đã cập nhật ${updated} số điện thoại phụ huynh`);
    console.log(`   ✓ Tất cả số điện thoại đều hợp lệ theo định dạng Việt Nam\n`);

    // Hiển thị một vài ví dụ
    const samples = await prisma.student.findMany({
      take: 5,
      select: {
        code: true,
        full_name: true,
        parent_name: true,
        parent_phone: true
      }
    });

    console.log('📋 Ví dụ một số học sinh:');
    samples.forEach(s => {
      console.log(`   ${s.code} - ${s.full_name}`);
      console.log(`   Phụ huynh: ${s.parent_name} - ${s.parent_phone}\n`);
    });

  } catch (e) {
    console.error('❌ Lỗi:', e);
    process.exit(1);
  } finally {
    await prisma.$disconnect();
  }
}

updatePhoneNumbers();
