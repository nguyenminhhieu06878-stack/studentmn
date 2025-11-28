BEGIN TRY

BEGIN TRAN;

-- CreateTable
CREATE TABLE [dbo].[User] (
    [id] INT NOT NULL IDENTITY(1,1),
    [name] NVARCHAR(1000) NOT NULL,
    [email] NVARCHAR(1000) NOT NULL,
    [password_hash] NVARCHAR(1000) NOT NULL,
    [role] NVARCHAR(1000) NOT NULL CONSTRAINT [User_role_df] DEFAULT 'ADMIN',
    CONSTRAINT [User_pkey] PRIMARY KEY CLUSTERED ([id]),
    CONSTRAINT [User_email_key] UNIQUE NONCLUSTERED ([email])
);

-- CreateTable
CREATE TABLE [dbo].[Student] (
    [id] INT NOT NULL IDENTITY(1,1),
    [code] NVARCHAR(1000) NOT NULL,
    [full_name] NVARCHAR(1000) NOT NULL,
    [dob] DATE,
    [gender] NVARCHAR(1000),
    [address] NVARCHAR(1000),
    [parent_name] NVARCHAR(1000),
    [parent_phone] NVARCHAR(1000),
    [status] NVARCHAR(1000) NOT NULL CONSTRAINT [Student_status_df] DEFAULT 'STUDYING',
    CONSTRAINT [Student_pkey] PRIMARY KEY CLUSTERED ([id]),
    CONSTRAINT [Student_code_key] UNIQUE NONCLUSTERED ([code])
);

-- CreateTable
CREATE TABLE [dbo].[SchoolYear] (
    [id] INT NOT NULL IDENTITY(1,1),
    [name] NVARCHAR(1000) NOT NULL,
    [start_date] DATE NOT NULL,
    [end_date] DATE NOT NULL,
    CONSTRAINT [SchoolYear_pkey] PRIMARY KEY CLUSTERED ([id])
);

-- CreateTable
CREATE TABLE [dbo].[Class] (
    [id] INT NOT NULL IDENTITY(1,1),
    [name] NVARCHAR(1000) NOT NULL,
    [grade] INT NOT NULL,
    [year_id] INT NOT NULL,
    [homeroom_teacher_id] INT,
    CONSTRAINT [Class_pkey] PRIMARY KEY CLUSTERED ([id])
);

-- CreateTable
CREATE TABLE [dbo].[ClassStudent] (
    [id] INT NOT NULL IDENTITY(1,1),
    [class_id] INT NOT NULL,
    [student_id] INT NOT NULL,
    [join_date] DATE,
    [leave_date] DATE,
    CONSTRAINT [ClassStudent_pkey] PRIMARY KEY CLUSTERED ([id])
);

-- CreateTable
CREATE TABLE [dbo].[Subject] (
    [id] INT NOT NULL IDENTITY(1,1),
    [name] NVARCHAR(1000) NOT NULL,
    CONSTRAINT [Subject_pkey] PRIMARY KEY CLUSTERED ([id]),
    CONSTRAINT [Subject_name_key] UNIQUE NONCLUSTERED ([name])
);

-- CreateTable
CREATE TABLE [dbo].[Score] (
    [id] INT NOT NULL IDENTITY(1,1),
    [student_id] INT NOT NULL,
    [class_id] INT NOT NULL,
    [subject_id] INT NOT NULL,
    [term] NVARCHAR(1000) NOT NULL,
    [type] NVARCHAR(1000) NOT NULL,
    [score] DECIMAL(4,2) NOT NULL,
    [created_by] INT,
    CONSTRAINT [Score_pkey] PRIMARY KEY CLUSTERED ([id])
);

-- CreateTable
CREATE TABLE [dbo].[Attendance] (
    [id] INT NOT NULL IDENTITY(1,1),
    [student_id] INT NOT NULL,
    [class_id] INT NOT NULL,
    [date] DATE NOT NULL,
    [status] NVARCHAR(1000) NOT NULL,
    [note] NVARCHAR(1000),
    CONSTRAINT [Attendance_pkey] PRIMARY KEY CLUSTERED ([id])
);

-- CreateTable
CREATE TABLE [dbo].[Conduct] (
    [id] INT NOT NULL IDENTITY(1,1),
    [student_id] INT NOT NULL,
    [class_id] INT NOT NULL,
    [term] NVARCHAR(1000) NOT NULL,
    [type] NVARCHAR(1000) NOT NULL,
    [note] NVARCHAR(1000),
    [created_at] DATETIME2 NOT NULL CONSTRAINT [Conduct_created_at_df] DEFAULT CURRENT_TIMESTAMP,
    [updated_at] DATETIME2 NOT NULL,
    CONSTRAINT [Conduct_pkey] PRIMARY KEY CLUSTERED ([id])
);

-- CreateTable
CREATE TABLE [dbo].[AuditLog] (
    [id] INT NOT NULL IDENTITY(1,1),
    [user_id] INT,
    [action] NVARCHAR(1000) NOT NULL,
    [entity_type] NVARCHAR(1000) NOT NULL,
    [entity_id] INT,
    [old_value] TEXT,
    [new_value] TEXT,
    [ip_address] NVARCHAR(1000),
    [user_agent] NVARCHAR(1000),
    [created_at] DATETIME2 NOT NULL CONSTRAINT [AuditLog_created_at_df] DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT [AuditLog_pkey] PRIMARY KEY CLUSTERED ([id])
);

-- CreateTable
CREATE TABLE [dbo].[DataConsent] (
    [id] INT NOT NULL IDENTITY(1,1),
    [student_id] INT NOT NULL,
    [consented] BIT NOT NULL CONSTRAINT [DataConsent_consented_df] DEFAULT 0,
    [consent_date] DATETIME2,
    [parent_signature] NVARCHAR(1000),
    [created_at] DATETIME2 NOT NULL CONSTRAINT [DataConsent_created_at_df] DEFAULT CURRENT_TIMESTAMP,
    [updated_at] DATETIME2 NOT NULL,
    CONSTRAINT [DataConsent_pkey] PRIMARY KEY CLUSTERED ([id]),
    CONSTRAINT [DataConsent_student_id_key] UNIQUE NONCLUSTERED ([student_id])
);

-- CreateIndex
CREATE NONCLUSTERED INDEX [AuditLog_user_id_idx] ON [dbo].[AuditLog]([user_id]);

-- CreateIndex
CREATE NONCLUSTERED INDEX [AuditLog_entity_type_entity_id_idx] ON [dbo].[AuditLog]([entity_type], [entity_id]);

-- CreateIndex
CREATE NONCLUSTERED INDEX [AuditLog_created_at_idx] ON [dbo].[AuditLog]([created_at]);

-- AddForeignKey
ALTER TABLE [dbo].[Class] ADD CONSTRAINT [Class_year_id_fkey] FOREIGN KEY ([year_id]) REFERENCES [dbo].[SchoolYear]([id]) ON DELETE NO ACTION ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE [dbo].[Class] ADD CONSTRAINT [Class_homeroom_teacher_id_fkey] FOREIGN KEY ([homeroom_teacher_id]) REFERENCES [dbo].[User]([id]) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE [dbo].[ClassStudent] ADD CONSTRAINT [ClassStudent_class_id_fkey] FOREIGN KEY ([class_id]) REFERENCES [dbo].[Class]([id]) ON DELETE NO ACTION ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE [dbo].[ClassStudent] ADD CONSTRAINT [ClassStudent_student_id_fkey] FOREIGN KEY ([student_id]) REFERENCES [dbo].[Student]([id]) ON DELETE NO ACTION ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE [dbo].[Score] ADD CONSTRAINT [Score_created_by_fkey] FOREIGN KEY ([created_by]) REFERENCES [dbo].[User]([id]) ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE [dbo].[Score] ADD CONSTRAINT [Score_student_id_fkey] FOREIGN KEY ([student_id]) REFERENCES [dbo].[Student]([id]) ON DELETE NO ACTION ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE [dbo].[Score] ADD CONSTRAINT [Score_class_id_fkey] FOREIGN KEY ([class_id]) REFERENCES [dbo].[Class]([id]) ON DELETE NO ACTION ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE [dbo].[Score] ADD CONSTRAINT [Score_subject_id_fkey] FOREIGN KEY ([subject_id]) REFERENCES [dbo].[Subject]([id]) ON DELETE NO ACTION ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE [dbo].[Attendance] ADD CONSTRAINT [Attendance_student_id_fkey] FOREIGN KEY ([student_id]) REFERENCES [dbo].[Student]([id]) ON DELETE NO ACTION ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE [dbo].[Attendance] ADD CONSTRAINT [Attendance_class_id_fkey] FOREIGN KEY ([class_id]) REFERENCES [dbo].[Class]([id]) ON DELETE NO ACTION ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE [dbo].[Conduct] ADD CONSTRAINT [Conduct_student_id_fkey] FOREIGN KEY ([student_id]) REFERENCES [dbo].[Student]([id]) ON DELETE NO ACTION ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE [dbo].[Conduct] ADD CONSTRAINT [Conduct_class_id_fkey] FOREIGN KEY ([class_id]) REFERENCES [dbo].[Class]([id]) ON DELETE NO ACTION ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE [dbo].[AuditLog] ADD CONSTRAINT [AuditLog_user_id_fkey] FOREIGN KEY ([user_id]) REFERENCES [dbo].[User]([id]) ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE [dbo].[DataConsent] ADD CONSTRAINT [DataConsent_student_id_fkey] FOREIGN KEY ([student_id]) REFERENCES [dbo].[Student]([id]) ON DELETE NO ACTION ON UPDATE CASCADE;

COMMIT TRAN;

END TRY
BEGIN CATCH

IF @@TRANCOUNT > 0
BEGIN
    ROLLBACK TRAN;
END;
THROW

END CATCH
