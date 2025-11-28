-- =====================================================
-- HỆ THỐNG QUẢN LÝ HỌC SINH - IMPORT MASTER SCRIPT
-- Ngày export: 19:18:54 25/11/2025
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
