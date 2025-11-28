import { Router } from 'express';
import prisma from '../prisma.js';
import { authenticateToken, authorizeRole } from '../middleware/auth.js';

const router = Router();

// Get all classes
router.get('/', authenticateToken, async (req, res) => {
  const { page = '1', limit = '10' } = req.query;
  const pageNum = parseInt(page);
  const limitNum = parseInt(limit);
  const skip = (pageNum - 1) * limitNum;

  const [classes, total] = await Promise.all([
    prisma.class.findMany({ 
      include: { year: true, homeroom_teacher: true }, 
      orderBy: { id: 'desc' },
      skip,
      take: limitNum
    }),
    prisma.class.count()
  ]);

  res.json({
    data: classes,
    pagination: {
      page: pageNum,
      limit: limitNum,
      total,
      totalPages: Math.ceil(total / limitNum)
    }
  });
});

// Get a single class by ID
router.get('/:id', authenticateToken, async (req, res) => {
  const id = Number(req.params.id);
  try {
    const classData = await prisma.class.findUnique({ 
      where: { id },
      include: { year: true, homeroom_teacher: true }
    });
    if (!classData) return res.status(404).json({ error: 'Not found' });
    res.json(classData);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// Create a new class
router.post('/', authenticateToken, authorizeRole('ADMIN'), async (req, res) => {
  try {
    const created = await prisma.class.create({ data: req.body });
    res.status(201).json(created);
  } catch (e) {
    res.status(400).json({ error: e.message });
  }
});

// Update a class
router.put('/:id', authenticateToken, authorizeRole('ADMIN'), async (req, res) => {
  const id = Number(req.params.id);
  try {
    const updated = await prisma.class.update({ 
      where: { id }, 
      data: req.body 
    });
    res.json(updated);
  } catch (e) {
    res.status(400).json({ error: e.message });
  }
});

// Delete a class
router.delete('/:id', authenticateToken, authorizeRole('ADMIN'), async (req, res) => {
  const id = Number(req.params.id);
  try {
    // Delete related records first (cascade delete)
    await prisma.$transaction([
      // Delete attendance records
      prisma.attendance.deleteMany({ where: { class_id: id } }),
      // Delete scores
      prisma.score.deleteMany({ where: { class_id: id } }),
      // Delete class-student assignments
      prisma.classStudent.deleteMany({ where: { class_id: id } }),
      // Finally delete the class
      prisma.class.delete({ where: { id } })
    ]);
    res.json({ ok: true });
  } catch (e) {
    console.error('Error deleting class:', e);
    res.status(400).json({ error: e.message });
  }
});

// Get students in a class
router.get('/:id/students', authenticateToken, async (req, res) => {
  const classId = Number(req.params.id);
  const list = await prisma.classStudent.findMany({
    where: { class_id: classId },
    include: { student: true },
    orderBy: { student: { full_name: 'asc' } }
  });
  res.json(list.map(item => item.student));
});

// Add a student to a class
router.post('/:id/students', authenticateToken, authorizeRole('ADMIN'), async (req, res) => {
  const class_id = Number(req.params.id);
  const { student_id } = req.body;
  try {
    const created = await prisma.classStudent.create({ 
      data: { 
        class_id, 
        student_id, 
        join_date: new Date()
      } 
    });
    res.status(201).json(created);
  } catch (e) {
    res.status(400).json({ error: e.message });
  }
});

// Remove a student from a class
router.delete('/:classId/students/:studentId', authenticateToken, authorizeRole('ADMIN'), async (req, res) => {
  const class_id = Number(req.params.classId);
  const student_id = Number(req.params.studentId);
  try {
    const relation = await prisma.classStudent.findFirst({
      where: { AND: [{class_id}, {student_id}] }
    });

    if (!relation) {
      return res.status(404).json({ error: 'Student not found in this class' });
    }

    await prisma.classStudent.delete({ where: { id: relation.id } });
    res.json({ ok: true });
  } catch (e) {
    res.status(400).json({ error: e.message });
  }
});

export default router;

