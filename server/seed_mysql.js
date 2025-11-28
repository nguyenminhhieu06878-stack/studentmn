import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Bắt đầu seed dữ liệu...');

  // 1. Tạo users
  console.log('📝 Tạo users...');
  const hashedPassword1 = await bcrypt.hash('admin123', 10);
  const hashedPassword2 = await bcrypt.hash('Admin@123', 10);
  
  const admin1 = await prisma.user.create({
    data: {
      name: 'Admin',
      email: 'admin@school.com',
      password_hash: hashedPassword1,
      role: 'ADMIN'
    }
  });

  const admin2 = await prisma.user.create({
    data: {
      name: 'Admin 2',
      email: 'admin2@school.com',
      password_hash: hashedPassword2,
      role: 'ADMIN'
    }
  });

  console.log('✅ Đã tạo 2 users');

  // 2. Tạo năm học
  console.log('📝 Tạo năm học...');
  const year2023 = await prisma.schoolYear.create({
    data: {
      name: '2023-2024',
      start_date: new Date('2023-09-01'),
      end_date: new Date('2024-05-31')
    }
  });

  const year2024 = await prisma.schoolYear.create({
    data: {
      name: '2024-2025',
      start_date: new Date('2024-09-01'),
      end_date: new Date('2025-05-31')
    }
  });

  console.log('✅ Đã tạo 2 năm học');

  // 3. Tạo môn học
  console.log('📝 Tạo môn học...');
  const subjects = [
    'Toán', 'Ngữ văn', 'Tiếng Anh', 'Vật lý', 'Hóa học',
    'Sinh học', 'Lịch sử', 'Địa lý', 'GDCD', 'Tin học',
    'Thể dục', 'Âm nhạc', 'Mỹ thuật'
  ];

  for (const subjectName of subjects) {
    await prisma.subject.create({
      data: { name: subjectName }
    });
  }

  console.log(`✅ Đã tạo ${subjects.length} môn học`);

  // 4. Tạo lớp học
  console.log('📝 Tạo lớp học...');
  const classes = [];
  for (let grade = 6; grade <= 9; grade++) {
    for (let classNum = 1; classNum <= 3; classNum++) {
      const cls = await prisma.class.create({
        data: {
          name: `${grade}A${classNum}`,
          grade: grade,
          year_id: year2024.id,
          homeroom_teacher_id: admin1.id
        }
      });
      classes.push(cls);
    }
  }

  console.log(`✅ Đã tạo ${classes.length} lớp học`);

  // 5. Tạo học sinh
  console.log('📝 Tạo học sinh...');
  let studentCount = 0;
  
  for (const cls of classes) {
    // Mỗi lớp 10 học sinh
    for (let i = 1; i <= 10; i++) {
      studentCount++;
      const student = await prisma.student.create({
        data: {
          code: `HS${String(studentCount).padStart(4, '0')}`,
          full_name: `Học sinh ${studentCount}`,
          dob: new Date(2010 + Math.floor(Math.random() * 3), Math.floor(Math.random() * 12), Math.floor(Math.random() * 28) + 1),
          gender: i % 2 === 0 ? 'Nam' : 'Nữ',
          address: `Địa chỉ ${studentCount}`,
          parent_name: `Phụ huynh ${studentCount}`,
          parent_phone: `09${String(Math.floor(Math.random() * 100000000)).padStart(8, '0')}`,
          status: 'STUDYING'
        }
      });

      // Thêm học sinh vào lớp
      await prisma.classStudent.create({
        data: {
          class_id: cls.id,
          student_id: student.id,
          join_date: new Date('2024-09-01')
        }
      });
    }
  }

  console.log(`✅ Đã tạo ${studentCount} học sinh`);

  console.log('🎉 Hoàn tất seed dữ liệu!');
  console.log('\n📊 Tổng kết:');
  console.log(`   - Users: 2`);
  console.log(`   - Năm học: 2`);
  console.log(`   - Môn học: ${subjects.length}`);
  console.log(`   - Lớp học: ${classes.length}`);
  console.log(`   - Học sinh: ${studentCount}`);
}

main()
  .catch((e) => {
    console.error('❌ Lỗi:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
