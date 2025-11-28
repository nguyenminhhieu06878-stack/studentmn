// Move grade 9 classes to year 2024-2025
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function moveGrade9Classes() {
  console.log('🚀 Moving grade 9 classes to 2024-2025...\n');

  try {
    // Find year 2024-2025
    const year2024 = await prisma.schoolYear.findFirst({
      where: { name: '2024-2025' }
    });

    if (!year2024) {
      console.log('❌ Year 2024-2025 not found!');
      return;
    }

    console.log(`✅ Found year 2024-2025 (ID: ${year2024.id})\n`);

    // Find all grade 9 classes
    const grade9Classes = await prisma.class.findMany({
      where: { grade: 9 },
      include: {
        students: true
      }
    });

    console.log(`📊 Found ${grade9Classes.length} grade 9 classes\n`);

    // Update each class to year 2024-2025
    for (const cls of grade9Classes) {
      await prisma.class.update({
        where: { id: cls.id },
        data: { year_id: year2024.id }
      });

      console.log(`✅ Moved ${cls.name} (${cls.students.length} students) → 2024-2025`);
    }

    console.log('\n✨ Done! All grade 9 classes are now in year 2024-2025');
    console.log('\nNow you can:');
    console.log('1. Go to Years page');
    console.log('2. Click "Lên lớp"');
    console.log('3. From: 2024-2025 → To: 2025-2026');
    console.log('4. Students will graduate!');

  } catch (error) {
    console.error('❌ Error:', error);
  } finally {
    await prisma.$disconnect();
  }
}

moveGrade9Classes();
