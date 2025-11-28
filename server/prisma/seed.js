import dotenv from 'dotenv';
dotenv.config();
import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('Start seeding ...');

  // Create Admin User
  const adminPassword = await bcrypt.hash('admin123', 10);
  const admin = await prisma.user.upsert({
    where: { email: 'admin@school.com' },
    update: {},
    create: {
      email: 'admin@school.com',
      name: 'Admin User',
      password_hash: adminPassword,
      role: 'ADMIN',
    },
  });
  console.log(`Created admin user: ${admin.email}`);

  // Create Subjects
  const subjects = [
    'Toán', 'Ngữ văn', 'Tiếng Anh', 'Vật lý', 'Hóa học', 'Sinh học',
    'Lịch sử & Địa lý', 'GDCD', 'Tin học', 'Công nghệ', 'Thể dục', 'Âm nhạc', 'Mỹ thuật'
  ];
  for (const name of subjects) {
    await prisma.subject.upsert({
      where: { name: name },
      update: {},
      create: { name },
    });
    console.log(`Created subject: ${name}`);
  }

  // Create School Year
  const yearName = '2025-2026';
  const yearExists = await prisma.schoolYear.findFirst({ where: { name: yearName } });
  if (!yearExists) {
    await prisma.schoolYear.create({
      data: {
        name: yearName,
        start_date: new Date('2025-09-01'),
        end_date: new Date('2026-05-31'),
      }
    });
    console.log(`Created school year: ${yearName}`);
  }

  console.log('Seeding finished.');
}

main().catch(e => {
  console.error(e);
  process.exit(1);
}).finally(async () => {
  await prisma.$disconnect();
});

