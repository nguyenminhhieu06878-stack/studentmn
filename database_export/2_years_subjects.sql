-- SchoolYears & Subjects
USE school_mgr;
GO

SET IDENTITY_INSERT [SchoolYear] ON;
INSERT INTO [SchoolYear] (id, name, start_date, end_date) VALUES (1, N'2025-2026', '2025-09-01', '2026-05-31');
SET IDENTITY_INSERT [SchoolYear] OFF;
GO

SET IDENTITY_INSERT [Subject] ON;
INSERT INTO [Subject] (id, name) VALUES (12, N'Âm nhạc');
INSERT INTO [Subject] (id, name) VALUES (10, N'Công nghệ');
INSERT INTO [Subject] (id, name) VALUES (8, N'GDCD');
INSERT INTO [Subject] (id, name) VALUES (5, N'Hóa học');
INSERT INTO [Subject] (id, name) VALUES (7, N'Lịch sử & Địa lý');
INSERT INTO [Subject] (id, name) VALUES (13, N'Mỹ thuật');
INSERT INTO [Subject] (id, name) VALUES (2, N'Ngữ văn');
INSERT INTO [Subject] (id, name) VALUES (6, N'Sinh học');
INSERT INTO [Subject] (id, name) VALUES (11, N'Thể dục');
INSERT INTO [Subject] (id, name) VALUES (3, N'Tiếng Anh');
INSERT INTO [Subject] (id, name) VALUES (9, N'Tin học');
INSERT INTO [Subject] (id, name) VALUES (1, N'Toán');
INSERT INTO [Subject] (id, name) VALUES (4, N'Vật lý');
SET IDENTITY_INSERT [Subject] OFF;
GO
