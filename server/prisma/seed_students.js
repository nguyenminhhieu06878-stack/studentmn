import dotenv from 'dotenv';
dotenv.config();
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

function randomChoice(arr) { return arr[Math.floor(Math.random() * arr.length)] }

function makeVietnameseName() {
  const lastNames = ['Nguyễn','Trần','Lê','Phạm','Hoàng','Huỳnh','Phan','Vũ','Võ','Đặng','Bùi','Đỗ','Hồ','Ngô','Dương','Lý'];
  const middleNames = ['Văn','Thị','Hữu','Hoài','Ngọc','Gia','Minh','Thanh','Quang','Anh','Phúc','Thái','Tuấn','Thuỳ','Hà','Khánh','Trung','Thiên','Phương'];
  const firstNames = ['An','Anh','Bảo','Bình','Châu','Dương','Giang','Hà','Hải','Hiếu','Hiền','Hùng','Huy','Hạnh','Khánh','Khoa','Kiệt','Lan','Linh','Long','Mai','Minh','My','Nam','Ngân','Ngọc','Nhi','Như','Phong','Phú','Phúc','Quân','Quang','Quyên','Sơn','Tâm','Tân','Thảo','Thắng','Thịnh','Thiên','Thiện','Thu','Thư','Trang','Trung','Trí','Trinh','Tú','Tùng','Vy','Yến'];
  return `${randomChoice(lastNames)} ${randomChoice(middleNames)} ${randomChoice(firstNames)}`;
}

async function main() {
  const total = 120; // số lượng học sinh muốn tạo
  console.log(`Seeding ${total} students...`);

  const statuses = ['STUDYING','MOVED','GRADUATED'];

  for (let i = 1; i <= total; i++) {
    const code = `HS${String(i).padStart(4,'0')}`;
    const full_name = makeVietnameseName();
    const status = Math.random() < 0.88 ? 'STUDYING' : randomChoice(statuses);

    await prisma.student.upsert({
      where: { code },
      update: { full_name, status },
      create: { code, full_name, status },
    });
    if (i % 20 === 0) console.log(`  Created/updated: ${code} - ${full_name}`);
  }

  // Gán vào lớp nếu có lớp sẵn
  const classes = await prisma.class.findMany();
  if (classes.length) {
    console.log(`Assigning students to ${classes.length} classes...`);
    const studyingStudents = await prisma.student.findMany({ where: { status: 'STUDYING' } });
    for (const s of studyingStudents) {
      const c = randomChoice(classes);
      // kiểm tra đã có quan hệ chưa
      const existed = await prisma.classStudent.findFirst({ where: { AND: [{ class_id: c.id }, { student_id: s.id }] } });
      if (!existed) {
        await prisma.classStudent.create({ data: { class_id: c.id, student_id: s.id, join_date: new Date() } });
      }
    }
    console.log('Assigned students to classes.');
  }

  console.log('Student seeding completed.');
}

main().catch(e => { console.error(e); process.exit(1); }).finally(async () => { await prisma.$disconnect(); });

