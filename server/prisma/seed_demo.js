import dotenv from 'dotenv';
dotenv.config();
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

function chunk(arr, size) {
  const out = []
  for (let i = 0; i < arr.length; i += size) out.push(arr.slice(i, i + size))
  return out
}

async function ensureYear(name = '2025-2026') {
  let year = await prisma.schoolYear.findFirst({ where: { name } })
  if (!year) {
    year = await prisma.schoolYear.create({
      data: {
        name,
        start_date: new Date('2025-09-01'),
        end_date: new Date('2026-05-31'),
      }
    })
    console.log('Created school year:', name)
  }
  return year
}

async function ensureSubjects() {
  const subjects = [
    'Toán', 'Ngữ văn', 'Tiếng Anh', 'Vật lý', 'Hóa học', 'Sinh học',
    'Lịch sử & Địa lý', 'GDCD', 'Tin học', 'Công nghệ', 'Thể dục', 'Âm nhạc', 'Mỹ thuật'
  ]
  for (const name of subjects) {
    await prisma.subject.upsert({ where: { name }, update: {}, create: { name } })
  }
  console.log('Ensured subjects:', subjects.length)
  return prisma.subject.findMany()
}

async function createClasses(yearId) {
  const names = []
  const grades = [6,7,8,9]
  for (const g of grades) {
    for (let i = 1; i <= 3; i++) {
      names.push({ name: `${g}A${i}`, grade: g })
    }
  }
  for (const { name, grade } of names) {
    const existed = await prisma.class.findFirst({ where: { name, year_id: yearId } })
    if (!existed) {
      await prisma.class.create({ data: { name, grade, year_id: yearId } })
      console.log('Created class:', name)
    }
  }
  return prisma.class.findMany({ where: { year_id: yearId }, orderBy: { id: 'asc' } })
}

async function assignStudentsToClasses(classes) {
  const students = await prisma.student.findMany({ where: { status: 'STUDYING' }, orderBy: { id: 'asc' } })
  if (students.length === 0 || classes.length === 0) return
  console.log(`Assigning ${students.length} students to ${classes.length} classes...`)

  // simple round-robin
  let idx = 0
  for (const s of students) {
    const c = classes[idx % classes.length]
    const existed = await prisma.classStudent.findFirst({ where: { AND: [{ class_id: c.id }, { student_id: s.id }] } })
    if (!existed) {
      await prisma.classStudent.create({ data: { class_id: c.id, student_id: s.id, join_date: new Date() } })
    }
    idx++
  }
  console.log('Assigned students to classes')
}

async function seedScores(classes) {
  const subjectNames = ['Toán','Ngữ văn','Tiếng Anh','Vật lý','Hóa học']
  const subjects = await prisma.subject.findMany({ where: { name: { in: subjectNames } } })
  for (const c of classes) {
    const roster = await prisma.classStudent.findMany({ where: { class_id: c.id } })
    for (const r of roster) {
      for (const subj of subjects) {
        // create three scores for term 1 if not exists
        const exist = await prisma.score.findFirst({ where: { class_id: c.id, student_id: r.student_id, subject_id: subj.id, term: 'TERM_1', type: 'FINAL_TERM' } })
        if (!exist) {
          const values = [
            { type: 'REGULAR', score: (6 + Math.random()*4).toFixed(2) },
            { type: 'MID_TERM', score: (6 + Math.random()*4).toFixed(2) },
            { type: 'FINAL_TERM', score: (6 + Math.random()*4).toFixed(2) },
          ]
          for (const v of values) {
            await prisma.score.create({ data: { student_id: r.student_id, class_id: c.id, subject_id: subj.id, term: 'TERM_1', type: v.type, score: v.score } })
          }
        }
      }
    }
  }
  console.log('Seeded sample scores')
}

async function seedAttendance(classes) {
  const today = new Date();
  for (const c of classes) {
    const roster = await prisma.classStudent.findMany({ where: { class_id: c.id } })
    for (const r of roster) {
      const existed = await prisma.attendance.findFirst({ where: { class_id: c.id, student_id: r.student_id, date: today } })
      if (!existed) {
        const status = Math.random() < 0.92 ? 'PRESENT' : (Math.random() < 0.5 ? 'LATE' : 'ABSENT_WITH_LEAVE')
        await prisma.attendance.create({ data: { class_id: c.id, student_id: r.student_id, date: today, status } })
      }
    }
  }
  console.log('Seeded today attendance')
}

async function main() {
  const year = await ensureYear('2025-2026')
  await ensureSubjects()
  const classes = await createClasses(year.id)
  await assignStudentsToClasses(classes)
  await seedScores(classes)
  await seedAttendance(classes)
  console.log('Demo data seeding completed.')
}

main().catch(e => { console.error(e); process.exit(1); }).finally(async () => { await prisma.$disconnect() })

