/**
 * Export dữ liệu database thành nhiều file SQL nhỏ
 * Chạy: node export_database_split.js
 */

import { PrismaClient } from '@prisma/client';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const prisma = new PrismaClient();

function escapeString(str) {
  if (str === null || str === undefined) return 'NULL';
  return "N'" + String(str).replace(/'/g, "''") + "'";
}

function escapeValue(val) {
  if (val === null || val === undefined) return 'NULL';
  if (typeof val === 'boolean') return val ? '1' : '0';
  if (typeof val === 'number') return val;
  if (val instanceof Date) return "'" + val.toISOString().split('T')[0] + "'";
  return escapeString(val);
}

async function exportData() {
  console.log('🚀 Bắt đầu export dữ liệu...\n');
  
  const outputDir = path.join(__dirname, '..', 'database_export');
  if (!fs.existsSync(outputDir)) {
    fs.mkdirSync(outputDir);
  }

  try {
    // 1. Export Users
    console.log('📝 [1/7] Export Users...');
    const users = await prisma.user.findMany();
    let sql = `-- Users (${users.length} records)\nUSE school_mgr;\nGO\n\nSET IDENTITY_INSERT [User] ON;\n`;
    for (const user of users) {
      sql += `INSERT INTO [User] (id, name, email, password_hash, role) VALUES (${user.id}, ${escapeString(user.name)}, ${escapeString(user.email)}, ${escapeString(user.password_hash)}, ${escapeString(user.role)});\n`;
    }
    sql += `SET IDENTITY_INSERT [User] OFF;\nGO\n`;
    fs.writeFileSync(path.join(outputDir, '1_users.sql'), sql);
    console.log(`✓ Exported ${users.length} users → 1_users.sql`);

    // 2. Export SchoolYears & Subjects
    console.log('📝 [2/7] Export SchoolYears & Subjects...');
    const years = await prisma.schoolYear.findMany();
    const subjects = await prisma.subject.findMany();
    sql = `-- SchoolYears & Subjects\nUSE school_mgr;\nGO\n\n`;
    sql += `SET IDENTITY_INSERT [SchoolYear] ON;\n`;
    for (const year of years) {
      sql += `INSERT INTO [SchoolYear] (id, name, start_date, end_date) VALUES (${year.id}, ${escapeString(year.name)}, ${escapeValue(year.start_date)}, ${escapeValue(year.end_date)});\n`;
    }
    sql += `SET IDENTITY_INSERT [SchoolYear] OFF;\nGO\n\n`;
    sql += `SET IDENTITY_INSERT [Subject] ON;\n`;
    for (const subject of subjects) {
      sql += `INSERT INTO [Subject] (id, name) VALUES (${subject.id}, ${escapeString(subject.name)});\n`;
    }
    sql += `SET IDENTITY_INSERT [Subject] OFF;\nGO\n`;
    fs.writeFileSync(path.join(outputDir, '2_years_subjects.sql'), sql);
    console.log(`✓ Exported ${years.length} years, ${subjects.length} subjects → 2_years_subjects.sql`);

    // 3. Export Students
    console.log('📝 [3/7] Export Students...');
    const students = await prisma.student.findMany();
    sql = `-- Students (${students.length} records)\nUSE school_mgr;\nGO\n\nSET IDENTITY_INSERT [Student] ON;\n`;
    for (const student of students) {
      sql += `INSERT INTO [Student] (id, code, full_name, dob, gender, address, parent_name, parent_phone, status) VALUES (${student.id}, ${escapeString(student.code)}, ${escapeString(student.full_name)}, ${escapeValue(student.dob)}, ${escapeString(student.gender)}, ${escapeString(student.address)}, ${escapeString(student.parent_name)}, ${escapeString(student.parent_phone)}, ${escapeString(student.status)});\n`;
    }
    sql += `SET IDENTITY_INSERT [Student] OFF;\nGO\n`;
    fs.writeFileSync(path.join(outputDir, '3_students.sql'), sql);
    console.log(`✓ Exported ${students.length} students → 3_students.sql`);

    // 4. Export Classes
    console.log('📝 [4/7] Export Classes...');
    const classes = await prisma.class.findMany();
    sql = `-- Classes (${classes.length} records)\nUSE school_mgr;\nGO\n\nSET IDENTITY_INSERT [Class] ON;\n`;
    for (const cls of classes) {
      sql += `INSERT INTO [Class] (id, name, grade, year_id, homeroom_teacher_id) VALUES (${cls.id}, ${escapeString(cls.name)}, ${cls.grade}, ${cls.year_id}, ${escapeValue(cls.homeroom_teacher_id)});\n`;
    }
    sql += `SET IDENTITY_INSERT [Class] OFF;\nGO\n`;
    fs.writeFileSync(path.join(outputDir, '4_classes.sql'), sql);
    console.log(`✓ Exported ${classes.length} classes → 4_classes.sql`);

    // 5. Export ClassStudents
    console.log('📝 [5/7] Export ClassStudents...');
    const classStudents = await prisma.classStudent.findMany();
    sql = `-- ClassStudents (${classStudents.length} records)\nUSE school_mgr;\nGO\n\nSET IDENTITY_INSERT [ClassStudent] ON;\n`;
    for (const cs of classStudents) {
      sql += `INSERT INTO [ClassStudent] (id, class_id, student_id, join_date, leave_date) VALUES (${cs.id}, ${cs.class_id}, ${cs.student_id}, ${escapeValue(cs.join_date)}, ${escapeValue(cs.leave_date)});\n`;
    }
    sql += `SET IDENTITY_INSERT [ClassStudent] OFF;\nGO\n`;
    fs.writeFileSync(path.join(outputDir, '5_class_students.sql'), sql);
    console.log(`✓ Exported ${classStudents.length} class-students → 5_class_students.sql`);

    // 6. Export Scores (chia nhỏ)
    console.log('📝 [6/7] Export Scores...');
    const scoreCount = await prisma.score.count();
    const batchSize = 2000;
    let fileIndex = 1;
    
    for (let i = 0; i < scoreCount; i += batchSize) {
      const scores = await prisma.score.findMany({ skip: i, take: batchSize });
      sql = `-- Scores Part ${fileIndex} (${scores.length} records)\nUSE school_mgr;\nGO\n\nSET IDENTITY_INSERT [Score] ON;\n`;
      for (const score of scores) {
        sql += `INSERT INTO [Score] (id, student_id, class_id, subject_id, term, type, score, created_by) VALUES (${score.id}, ${score.student_id}, ${score.class_id}, ${score.subject_id}, ${escapeString(score.term)}, ${escapeString(score.type)}, ${score.score}, ${escapeValue(score.created_by)});\n`;
      }
      sql += `SET IDENTITY_INSERT [Score] OFF;\nGO\n`;
      fs.writeFileSync(path.join(outputDir, `6_scores_part${fileIndex}.sql`), sql);
      console.log(`  ✓ Part ${fileIndex}: ${scores.length} scores → 6_scores_part${fileIndex}.sql`);
      fileIndex++;
    }

    // 7. Export DataConsents
    console.log('📝 [7/7] Export DataConsents...');
    const consents = await prisma.dataConsent.findMany();
    sql = `-- DataConsents (${consents.length} records)\nUSE school_mgr;\nGO\n\nSET IDENTITY_INSERT [DataConsent] ON;\n`;
    for (const consent of consents) {
      sql += `INSERT INTO [DataConsent] (id, student_id, consented, consent_date, parent_signature, created_at, updated_at) VALUES (${consent.id}, ${consent.student_id}, ${consent.consented ? 1 : 0}, ${escapeValue(consent.consent_date)}, ${escapeString(consent.parent_signature)}, '${consent.created_at.toISOString()}', '${consent.updated_at.toISOString()}');\n`;
    }
    sql += `SET IDENTITY_INSERT [DataConsent] OFF;\nGO\n`;
    fs.writeFileSync(path.join(outputDir, '7_consents.sql'), sql);
    console.log(`✓ Exported ${consents.length} consents → 7_consents.sql`);

    // Tạo file master import
    const masterSql = `-- =====================================================
-- HỆ THỐNG QUẢN LÝ HỌC SINH - IMPORT MASTER SCRIPT
-- Ngày export: ${new Date().toLocaleString('vi-VN')}
-- =====================================================
-- 
-- Hướng dẫn: Chạy file này trong SSMS để import toàn bộ dữ liệu
-- Hoặc chạy từng file theo thứ tự: 1, 2, 3, 4, 5, 6, 7
--

USE school_mgr;
GO

PRINT 'Bắt đầu import dữ liệu...';
GO

-- Xóa dữ liệu cũ
DELETE FROM [DataConsent];
DELETE FROM [Score];
DELETE FROM [ClassStudent];
DELETE FROM [Class];
DELETE FROM [Subject];
DELETE FROM [SchoolYear];
DELETE FROM [Student];
DELETE FROM [User];
GO

PRINT '✓ Đã xóa dữ liệu cũ';
GO

-- Import từng file (copy nội dung từng file vào đây)
PRINT 'Vui lòng chạy các file theo thứ tự:';
PRINT '  1. 1_users.sql';
PRINT '  2. 2_years_subjects.sql';
PRINT '  3. 3_students.sql';
PRINT '  4. 4_classes.sql';
PRINT '  5. 5_class_students.sql';
PRINT '  6. 6_scores_part1.sql, 6_scores_part2.sql, ...';
PRINT '  7. 7_consents.sql';
GO
`;
    fs.writeFileSync(path.join(outputDir, '0_import_master.sql'), masterSql);

    console.log('\n✅ Export thành công!');
    console.log(`📁 Thư mục: ${outputDir}`);
    console.log(`📊 Tổng số file: ${fs.readdirSync(outputDir).length}`);

  } catch (error) {
    console.error('❌ Lỗi:', error);
  } finally {
    await prisma.$disconnect();
  }
}

exportData();
