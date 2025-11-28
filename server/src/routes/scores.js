import { Router } from 'express';
import { PrismaClient } from '@prisma/client';
import { authenticateToken, authorizeRole } from '../middleware/auth.js';
import { auditLog } from '../middleware/audit.js';

const prisma = new PrismaClient();
const router = Router();

// Nhập điểm cho học sinh
// POST /api/scores
// Middleware sẽ được hoàn thiện sau khi có chức năng phân công giảng dạy
router.post('/', authenticateToken, auditLog('CREATE', 'Score'), async (req, res) => {
  const { student_id, class_id, subject_id, term, type, score } = req.body;
  const created_by = req.user.userId;

  try {
    const newScore = await prisma.score.create({
      data: {
        student_id,
        class_id,
        subject_id,
        term,
        type,
        score,
        created_by,
      },
    });
    res.status(201).json(newScore);
  } catch (error) {
    console.error('Error creating score:', error);
    res.status(400).json({ error: error.message });
  }
});

// Lấy bảng điểm của một lớp theo môn học
// GET /api/scores/classes/:classId/subjects/:subjectId
router.get('/classes/:classId/subjects/:subjectId', authenticateToken, async (req, res) => {
  const class_id = Number(req.params.classId);
  const subject_id = Number(req.params.subjectId);

  try {
    const scores = await prisma.score.findMany({
      where: { class_id, subject_id },
      include: {
        student: true,
      },
      orderBy: {
        student: { full_name: 'asc' },
      },
    });
    res.json(scores);
  } catch (error) {
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Get a single score by ID
router.get('/:id', authenticateToken, async (req, res) => {
  const id = Number(req.params.id);
  try {
    const score = await prisma.score.findUnique({ 
      where: { id },
      include: { student: true, class: true, subject: true }
    });
    if (!score) return res.status(404).json({ error: 'Not found' });
    res.json(score);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// Update a score
router.put('/:id', authenticateToken, async (req, res) => {
  const id = Number(req.params.id);
  try {
    const updated = await prisma.score.update({ 
      where: { id }, 
      data: req.body 
    });
    res.json(updated);
  } catch (e) {
    res.status(400).json({ error: e.message });
  }
});

// Delete a score
router.delete('/:id', authenticateToken, authorizeRole('ADMIN'), async (req, res) => {
  const id = Number(req.params.id);
  try {
    await prisma.score.delete({ where: { id } });
    res.json({ ok: true });
  } catch (e) {
    res.status(400).json({ error: e.message });
  }
});

export default router;

