import { Router } from 'express';
import { PrismaClient } from '@prisma/client';
import { authenticateToken, authorizeRole } from '../middleware/auth.js';
import { auditLog } from '../middleware/audit.js';

const prisma = new PrismaClient();
const router = Router();

// Điểm danh cho một lớp
// POST /api/attendance
router.post('/', authenticateToken, auditLog('CREATE', 'Attendance'), async (req, res) => {
  // Logic này sẽ được hoàn thiện sau, chỉ cho phép GVCN của lớp điểm danh
  const { class_id, records } = req.body; // records: [{ student_id, status, note }]
  const date = new Date();

  try {
    const createdRecords = await prisma.$transaction(
      records.map(record => prisma.attendance.create({
        data: {
          class_id,
          student_id: record.student_id,
          date,
          status: record.status,
          note: record.note,
        }
      }))
    );
    res.status(201).json(createdRecords);
  } catch (error) {
    console.error('Error creating attendance:', error);
    res.status(400).json({ error: error.message });
  }
});

// Lấy dữ liệu điểm danh của một lớp trong một ngày
// GET /api/attendance/classes/:classId?date=YYYY-MM-DD
router.get('/classes/:classId', authenticateToken, async (req, res) => {
  const class_id = Number(req.params.classId);
  const { date } = req.query; // date format: YYYY-MM-DD

  if (!date) {
    return res.status(400).json({ error: 'Date query parameter is required' });
  }

  try {
    const attendanceData = await prisma.attendance.findMany({
      where: {
        class_id,
        date: new Date(date),
      },
      include: {
        student: true,
      },
    });
    res.json(attendanceData);
  } catch (error) {
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Get a single attendance record by ID
router.get('/:id', authenticateToken, async (req, res) => {
  const id = Number(req.params.id);
  try {
    const attendance = await prisma.attendance.findUnique({ 
      where: { id },
      include: { student: true, class: true }
    });
    if (!attendance) return res.status(404).json({ error: 'Not found' });
    res.json(attendance);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// Update an attendance record
router.put('/:id', authenticateToken, auditLog('UPDATE', 'Attendance'), async (req, res) => {
  const id = Number(req.params.id);
  try {
    const updated = await prisma.attendance.update({ 
      where: { id }, 
      data: req.body 
    });
    res.json(updated);
  } catch (e) {
    res.status(400).json({ error: e.message });
  }
});

// Delete an attendance record
router.delete('/:id', authenticateToken, authorizeRole('ADMIN'), async (req, res) => {
  const id = Number(req.params.id);
  try {
    await prisma.attendance.delete({ where: { id } });
    res.json({ ok: true });
  } catch (e) {
    res.status(400).json({ error: e.message });
  }
});

export default router;

