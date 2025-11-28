import { Router } from 'express';
import prisma from '../prisma.js';
import { authenticateToken, authorizeRole } from '../middleware/auth.js';
import { validatePersonalData } from '../middleware/validation.js';
import { auditLog } from '../middleware/audit.js';

const router = Router();

// CRUD for Students
router.get('/', authenticateToken, async (req, res) => {
  const { status, search, page = '1', limit = '10' } = req.query;
  const where = {};

  if (status) {
    where.status = status.toUpperCase();
  }

  if (search) {
    where.OR = [
      { full_name: { contains: search } },
      { code: { contains: search } },
    ];
  }

  const pageNum = parseInt(page);
  const limitNum = parseInt(limit);
  const skip = (pageNum - 1) * limitNum;

  const [students, total] = await Promise.all([
    prisma.student.findMany({ 
      where,
      orderBy: { id: 'desc' },
      skip,
      take: limitNum
    }),
    prisma.student.count({ where })
  ]);

  res.json({
    data: students,
    pagination: {
      page: pageNum,
      limit: limitNum,
      total,
      totalPages: Math.ceil(total / limitNum)
    }
  });
});

router.post('/', authenticateToken, validatePersonalData, auditLog('CREATE', 'Student'), async (req, res) => {
  const data = req.body;
  try {
    const created = await prisma.student.create({ data });
    res.status(201).json(created);
  } catch (e) {
    res.status(400).json({ error: e.message });
  }
});

router.get('/:id', authenticateToken, async (req, res) => {
  const id = Number(req.params.id);
  const student = await prisma.student.findUnique({ where: { id } });
  if (!student) return res.status(404).json({ error: 'Not found' });
  res.json(student);
});

router.put('/:id', authenticateToken, validatePersonalData, auditLog('UPDATE', 'Student'), async (req, res) => {
  const id = Number(req.params.id);
  try {
    // If status is being changed to MOVED or GRADUATED, remove from all classes
    if (req.body.status === 'MOVED' || req.body.status === 'GRADUATED') {
      await prisma.$transaction([
        // Remove from all classes
        prisma.classStudent.deleteMany({ where: { student_id: id } }),
        // Update student
        prisma.student.update({ where: { id }, data: req.body })
      ]);
    } else {
      // Just update student
      await prisma.student.update({ where: { id }, data: req.body });
    }
    
    const updated = await prisma.student.findUnique({ where: { id } });
    res.json(updated);
  } catch (e) {
    res.status(400).json({ error: e.message });
  }
});

router.delete('/:id', authenticateToken, auditLog('DELETE', 'Student'), async (req, res) => {
  const id = Number(req.params.id);
  try {
    // Delete related records first (cascade delete)
    await prisma.$transaction([
      // Delete attendance records
      prisma.attendance.deleteMany({ where: { student_id: id } }),
      // Delete scores
      prisma.score.deleteMany({ where: { student_id: id } }),
      // Delete class assignments
      prisma.classStudent.deleteMany({ where: { student_id: id } }),
      // Finally delete the student
      prisma.student.delete({ where: { id } })
    ]);
    res.json({ ok: true });
  } catch (e) {
    console.error('Error deleting student:', e);
    res.status(400).json({ error: e.message });
  }
});

export default router;

