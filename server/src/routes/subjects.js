import { Router } from 'express';
import prisma from '../prisma.js';
import { authenticateToken, authorizeRole } from '../middleware/auth.js';
import { auditLog } from '../middleware/audit.js';

const router = Router();

// Get all subjects
router.get('/', authenticateToken, async (req, res) => {
  const subjects = await prisma.subject.findMany({ orderBy: { id: 'asc' } });
  res.json(subjects);
});

// Get a single subject by ID
router.get('/:id', authenticateToken, async (req, res) => {
  const id = Number(req.params.id);
  try {
    const subject = await prisma.subject.findUnique({ where: { id } });
    if (!subject) return res.status(404).json({ error: 'Not found' });
    res.json(subject);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// Create a new subject
router.post('/', authenticateToken, auditLog('CREATE', 'Subject'), async (req, res) => {
  try {
    const created = await prisma.subject.create({ data: req.body });
    res.status(201).json(created);
  } catch (e) {
    res.status(400).json({ error: e.message });
  }
});

// Update a subject
router.put('/:id', authenticateToken, auditLog('UPDATE', 'Subject'), async (req, res) => {
  const id = Number(req.params.id);
  try {
    const updated = await prisma.subject.update({ 
      where: { id }, 
      data: req.body 
    });
    res.json(updated);
  } catch (e) {
    res.status(400).json({ error: e.message });
  }
});

// Delete a subject
router.delete('/:id', authenticateToken, auditLog('DELETE', 'Subject'), async (req, res) => {
  const id = Number(req.params.id);
  try {
    // Check if there are scores using this subject
    const scoreCount = await prisma.score.count({ where: { subject_id: id } });
    if (scoreCount > 0) {
      return res.status(400).json({ error: `Không thể xóa. Có ${scoreCount} điểm đang sử dụng môn học này.` });
    }
    await prisma.subject.delete({ where: { id } });
    res.json({ ok: true });
  } catch (e) {
    console.error('Error deleting subject:', e);
    res.status(400).json({ error: e.message });
  }
});

export default router;

