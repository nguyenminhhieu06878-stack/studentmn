-- Users (2 records)
USE school_mgr;
GO

SET IDENTITY_INSERT [User] ON;
INSERT INTO [User] (id, name, email, password_hash, role) VALUES (1, N'Admin User', N'admin@school.com', N'$2a$10$TSc1BsDsVaj1EEGxAfx4YOCJnt2SOq2cprUsZDu6rw7Xng1hYYcum', N'ADMIN');
INSERT INTO [User] (id, name, email, password_hash, role) VALUES (2, N'Trần Thị Bình', N'admin2@school.com', N'$2a$10$NEFHh8mtc2pFAoJn0yArPe8uhMwCzjCGM.x8yRAVr3PULNU.7zR22', N'ADMIN');
SET IDENTITY_INSERT [User] OFF;
GO
