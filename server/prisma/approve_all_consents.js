import dotenv from 'dotenv';
dotenv.config();
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function approveAllConsents() {
  console.log('✅ Bắt đầu xác nhận đồng ý cho tất cả học sinh...\n');

  try {
    // Lấy tất cả học sinh
    const students = await prisma.student.findMany();
    
    console.log(`📊 Tìm thấy ${students.length} học sinh\n`);

    let created = 0;
    let updated = 0;
    
    for (const student of students) {
      // Kiểm tra xem đã có consent chưa
      const existing = await prisma.dataConsent.findUnique({
        where: { student_id: student.id }
      });

      if (existing) {
        // Cập nhật nếu đã có
        await prisma.dataConsent.update({
          where: { student_id: student.id },
          data: {
            consented: true,
            consent_date: new Date(),
            parent_signature: 'Đã ký'
          }
        });
        updated++;
      } else {
        // Tạo mới nếu chưa có
        await prisma.dataConsent.create({
          data: {
            student_id: student.id,
            consented: true,
            consent_date: new Date(),
            parent_signature: 'Đã ký'
          }
        });
        created++;
      }
      
      if ((created + updated) % 20 === 0) {
        console.log(`   ✓ Đã xử lý ${created + updated}/${students.length} học sinh...`);
      }
    }

    console.log(`\n🎉 Hoàn thành!`);
    console.log(`   ✅ Tạo mới: ${created} đồng ý`);
    console.log(`   🔄 Cập nhật: ${updated} đồng ý`);
    console.log(`   📈 Tổng cộng: ${created + updated} học sinh đã được xác nhận đồng ý\n`);

    // Thống kê
    const totalConsents = await prisma.dataConsent.count({
      where: { consented: true }
    });

    console.log(`📊 Thống kê:`);
    console.log(`   Tổng số học sinh: ${students.length}`);
    console.log(`   Đã đồng ý: ${totalConsents}`);
    console.log(`   Tỷ lệ: ${((totalConsents / students.length) * 100).toFixed(1)}%\n`);

  } catch (e) {
    console.error('❌ Lỗi:', e);
    process.exit(1);
  } finally {
    await prisma.$disconnect();
  }
}

approveAllConsents();
