/**
 * Export toàn bộ dữ liệu database thành file SQL
 * Chạy: node export_full_database.js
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
  
  let sql = `-- =====================================================
-- HỆ THỐNG QUẢN LÝ HỌC SINH - FULL DATABASE EXPORT
-- Ngày export: ${new Date().toLocaleString('vi-VN')}
-- =====================================================

USE school_mgr;
GO

-- Xóa dữ liệu cũ (nếu có)
DELETE FROM [DataConsent];
DELETE FROM [AuditLog];
DELETE FROM [Conduct];
DELETE FROM [Attendance];
DELETE FROM [Score];
DELETE FROM [ClassStudent];
DELETE FROM [Subject];
DELETE FROM [Class];
DELETE FROM [SchoolYear];
DELETE FROM [Student];
DELETE FROM [User];
GO

PRINT 'Đang import dữ liệu...';
GO

`;

  try {
    // Export Users
    console.log('📝 Export Users...');
    const users = await prisma.user.findMany();
    if (users.length > 0) {
      sql += `\n-- Users (${users.length} records)\n`;
      sql += `SET IDENTITY_INSERT [User] ON;\n`;
      for (const user of users) {
        sql += `INSERT INTO [User] (id, name, email, password_hash, role) VALUES (${user.id}, ${escapeString(user.name)}, ${escapeString(user.email)}, ${escapeString(user.password_hash)}, ${escapeString(user.role)});\n`;
      }
      sql += `SET IDENTITY_INSERT [User] OFF;\n`;
      console.log(`✓ Exported ${users.length} users`);
    }

    // Export Students
    console.log('📝 Export Students...');
    const students = await prisma.student.findMany();
    if (students.length > 0) {
      sql += `\n-- Students (${students.length} records)\n`;
      sql += `SET IDENTITY_INSERT [Student] ON;\n`;
      for (const student of students) {
        sql += `INSERT INTO [Student] (id, code, full_name, dob, gender, address, parent_name, parent_phone, status) VALUES (${student.id}, ${escapeString(student.code)}, ${escapeString(student.full_name)}, ${escapeValue(student.dob)}, ${escapeString(student.gender)}, ${escapeString(student.address)}, ${escapeString(student.parent_name)}, ${escapeString(student.parent_phone)}, ${escapeString(student.status)});\n`;
      }
      sql += `SET IDENTITY_INSERT [Student] OFF;\n`;
      console.log(`✓ Exported ${students.length} students`);
    }

    // Export SchoolYears
    console.log('📝 Export SchoolYears...');
    const years = await prisma.schoolYear.findMany();
    if (years.length > 0) {
      sql += `\n-- SchoolYears (${years.length} records)\n`;
      sql += `SET IDENTITY_INSERT [SchoolYear] ON;\n`;
      for (const year of years) {
        sql += `INSERT INTO [SchoolYear] (id, name, start_date, end_date) VALUES (${year.id}, ${escapeString(year.name)}, ${escapeValue(year.start_date)}, ${escapeValue(year.end_date)});\n`;
      }
      sql += `SET IDENTITY_INSERT [SchoolYear] OFF;\n`;
      console.log(`✓ Exported ${years.length} school years`);
    }

    // Export Subjects
    console.log('📝 Export Subjects...');
    const subjects = await prisma.subject.findMany();
    if (subjects.length > 0) {
      sql += `\n-- Subjects (${subjects.length} records)\n`;
      sql += `SET IDENTITY_INSERT [Subject] ON;\n`;
      for (const subject of subjects) {
        sql += `INSERT INTO [Subject] (id, name) VALUES (${subject.id}, ${escapeString(subject.name)});\n`;
      }
      sql += `SET IDENTITY_INSERT [Subject] OFF;\n`;
      console.log(`✓ Exported ${subjects.length} subjects`);
    }

    // Export Classes
    console.log('📝 Export Classes...');
    const classes = await prisma.class.findMany();
    if (classes.length > 0) {
      sql += `\n-- Classes (${classes.length} records)\n`;
      sql += `SET IDENTITY_INSERT [Class] ON;\n`;
      for (const cls of classes) {
        sql += `INSERT INTO [Class] (id, name, grade, year_id, homeroom_teacher_id) VALUES (${cls.id}, ${escapeString(cls.name)}, ${cls.grade}, ${cls.year_id}, ${escapeValue(cls.homeroom_teacher_id)});\n`;
      }
      sql += `SET IDENTITY_INSERT [Class] OFF;\n`;
      console.log(`✓ Exported ${classes.length} classes`);
    }

    // Export ClassStudents
    console.log('📝 Export ClassStudents...');
    const classStudents = await prisma.classStudent.findMany();
    if (classStudents.length > 0) {
      sql += `\n-- ClassStudents (${classStudents.length} records)\n`;
      sql += `SET IDENTITY_INSERT [ClassStudent] ON;\n`;
      for (const cs of classStudents) {
        sql += `INSERT INTO [ClassStudent] (id, class_id, student_id, join_date, leave_date) VALUES (${cs.id}, ${cs.class_id}, ${cs.student_id}, ${escapeValue(cs.join_date)}, ${escapeValue(cs.leave_date)});\n`;
      }
      sql += `SET IDENTITY_INSERT [ClassStudent] OFF;\n`;
      console.log(`✓ Exported ${classStudents.length} class-student relations`);
    }

    // Export Scores (có thể rất nhiều, export theo batch)
    console.log('📝 Export Scores...');
    const scoreCount = await prisma.score.count();
    sql += `\n-- Scores (${scoreCount} records)\n`;
    sql += `SET IDENTITY_INSERT [Score] ON;\n`;
    
    const batchSize = 1000;
    for (let i = 0; i < scoreCount; i += batchSize) {
      const scores = await prisma.score.findMany({
        skip: i,
        take: batchSize
      });
      
      for (const score of scores) {
        sql += `INSERT INTO [Score] (id, student_id, class_id, subject_id, term, type, score, created_by) VALUES (${score.id}, ${score.student_id}, ${score.class_id}, ${score.subject_id}, ${escapeString(score.term)}, ${escapeString(score.type)}, ${score.score}, ${escapeValue(score.created_by)});\n`;
      }
      
      console.log(`  ✓ Exported ${Math.min(i + batchSize, scoreCount)}/${scoreCount} scores`);
    }
    sql += `SET IDENTITY_INSERT [Score] OFF;\n`;

    // Export DataConsents
    console.log('📝 Export DataConsents...');
    const consents = await prisma.dataConsent.findMany();
    if (consents.length > 0) {
      sql += `\n-- DataConsents (${consents.length} records)\n`;
      sql += `SET IDENTITY_INSERT [DataConsent] ON;\n`;
      for (const consent of consents) {
        sql += `INSERT INTO [DataConsent] (id, student_id, consented, consent_date, parent_signature, created_at, updated_at) VALUES (${consent.id}, ${consent.student_id}, ${consent.consented ? 1 : 0}, ${escapeValue(consent.consent_date)}, ${escapeString(consent.parent_signature)}, '${consent.created_at.toISOString()}', '${consent.updated_at.toISOString()}');\n`;
      }
      sql += `SET IDENTITY_INSERT [DataConsent] OFF;\n`;
      console.log(`✓ Exported ${consents.length} consents`);
    }

    sql += `\nGO\n\nPRINT '✅ Import hoàn tất!';\nGO\n`;

    // Ghi file
    const outputPath = path.join(__dirname, '..', 'database_full_export.sql');
    fs.writeFileSync(outputPath, sql, 'utf8');
    
    console.log('\n✅ Export thành công!');
    console.log(`📁 File: ${outputPath}`);
    console.log(`📊 Dung lượng: ${(fs.statSync(outputPath).size / 1024 / 1024).toFixed(2)} MB`);

  } catch (error) {
    console.error('❌ Lỗi:', error);
  } finally {
    await prisma.$disconnect();
  }
}

exportData();
