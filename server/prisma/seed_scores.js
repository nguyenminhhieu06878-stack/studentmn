import dotenv from 'dotenv';
dotenv.config();
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

// Hàm tạo điểm ngẫu nhiên theo phân bố thực tế
function generateScore(baseScore = 7) {
  // Tạo điểm với phân bố chuẩn quanh baseScore
  const variance = 1.5;
  const score = baseScore + (Math.random() - 0.5) * variance * 2;
  return Math.max(0, Math.min(10, Number(score.toFixed(2))));
}

// Tạo điểm cho học sinh với xu hướng nhất quán
function generateStudentScores(studentLevel = 'average') {
  const baseLevels = {
    'excellent': 9.0,
    'good': 7.5,
    'average': 6.5,
    'weak': 5.0
  };
  
  const base = baseLevels[studentLevel] || 6.5;
  
  return {
    regular1: generateScore(base),
    regular2: generateScore(base),
    regular3: generateScore(base),
    midTerm: generateScore(base),
    finalTerm: generateScore(base + 0.2) // Cuối kỳ thường cao hơn chút
  };
}

async function seedAllScores() {
  console.log('🎯 Bắt đầu nhập điểm cho tất cả học sinh...');

  // Lấy tất cả môn học
  const subjects = await prisma.subject.findMany();
  console.log(`📚 Tìm thấy ${subjects.length} môn học`);

  // Lấy tất cả lớp
  const classes = await prisma.class.findMany({
    include: {
      students: {
        include: {
          student: true
        }
      }
    }
  });
  console.log(`🏫 Tìm thấy ${classes.length} lớp học`);

  let totalScoresCreated = 0;
  let totalScoresUpdated = 0;

  for (const classData of classes) {
    console.log(`\n📝 Đang xử lý lớp ${classData.name}...`);
    
    if (classData.students.length === 0) {
      console.log(`   ⚠️  Lớp chưa có học sinh, bỏ qua`);
      continue;
    }

    for (const classStudent of classData.students) {
      const student = classStudent.student;
      
      // Xác định trình độ học sinh ngẫu nhiên
      const rand = Math.random();
      let studentLevel;
      if (rand < 0.15) studentLevel = 'excellent';
      else if (rand < 0.45) studentLevel = 'good';
      else if (rand < 0.85) studentLevel = 'average';
      else studentLevel = 'weak';

      // Nhập điểm cho từng môn
      for (const subject of subjects) {
        // Nhập điểm cho cả 2 học kỳ
        for (const term of ['TERM_1', 'TERM_2']) {
          const scores = generateStudentScores(studentLevel);
          
          // Tạo điểm thường xuyên (3 điểm)
          for (let i = 1; i <= 3; i++) {
            const scoreValue = scores[`regular${i}`];
            
            const existing = await prisma.score.findFirst({
              where: {
                student_id: student.id,
                class_id: classData.id,
                subject_id: subject.id,
                term: term,
                type: 'REGULAR'
              },
              skip: i - 1
            });

            if (!existing) {
              await prisma.score.create({
                data: {
                  student_id: student.id,
                  class_id: classData.id,
                  subject_id: subject.id,
                  term: term,
                  type: 'REGULAR',
                  score: scoreValue
                }
              });
              totalScoresCreated++;
            }
          }

          // Tạo điểm giữa kỳ
          const existingMid = await prisma.score.findFirst({
            where: {
              student_id: student.id,
              class_id: classData.id,
              subject_id: subject.id,
              term: term,
              type: 'MID_TERM'
            }
          });

          if (!existingMid) {
            await prisma.score.create({
              data: {
                student_id: student.id,
                class_id: classData.id,
                subject_id: subject.id,
                term: term,
                type: 'MID_TERM',
                score: scores.midTerm
              }
            });
            totalScoresCreated++;
          } else {
            await prisma.score.update({
              where: { id: existingMid.id },
              data: { score: scores.midTerm }
            });
            totalScoresUpdated++;
          }

          // Tạo điểm cuối kỳ
          const existingFinal = await prisma.score.findFirst({
            where: {
              student_id: student.id,
              class_id: classData.id,
              subject_id: subject.id,
              term: term,
              type: 'FINAL_TERM'
            }
          });

          if (!existingFinal) {
            await prisma.score.create({
              data: {
                student_id: student.id,
                class_id: classData.id,
                subject_id: subject.id,
                term: term,
                type: 'FINAL_TERM',
                score: scores.finalTerm
              }
            });
            totalScoresCreated++;
          } else {
            await prisma.score.update({
              where: { id: existingFinal.id },
              data: { score: scores.finalTerm }
            });
            totalScoresUpdated++;
          }
        }
      }
      
      console.log(`   ✅ Đã nhập điểm cho ${student.full_name} (${studentLevel})`);
    }
  }

  console.log(`\n🎉 Hoàn thành!`);
  console.log(`   📊 Tạo mới: ${totalScoresCreated} điểm`);
  console.log(`   🔄 Cập nhật: ${totalScoresUpdated} điểm`);
  console.log(`   📈 Tổng cộng: ${totalScoresCreated + totalScoresUpdated} điểm`);
}

async function main() {
  try {
    await seedAllScores();
  } catch (e) {
    console.error('❌ Lỗi:', e);
    process.exit(1);
  } finally {
    await prisma.$disconnect();
  }
}

main();
