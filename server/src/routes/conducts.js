import { Router } from 'express';
import prisma from '../prisma.js';
import { authenticateToken, authorizeRole } from '../middleware/auth.js';
import { auditLog } from '../middleware/audit.js';

const router = Router();

// Get conducts by class and term
router.get('/class/:classId/term/:term', authenticateToken, async (req, res) => {
  const classId = Number(req.params.classId);
  const term = req.params.term;

  try {
    const conducts = await prisma.conduct.findMany({
      where: {
        class_id: classId,
        term: term
      },
      include: {
        student: true
      }
    });

    res.json(conducts);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// Create or update conduct
router.post('/', authenticateToken, auditLog('CREATE', 'Conduct'), async (req, res) => {
  const { student_id, class_id, term, type, note } = req.body;

  try {
    // Check if conduct already exists
    const existing = await prisma.conduct.findFirst({
      where: {
        student_id,
        class_id,
        term
      }
    });

    let conduct;
    if (existing) {
      conduct = await prisma.conduct.update({
        where: { id: existing.id },
        data: { type, note }
      });
    } else {
      conduct = await prisma.conduct.create({
        data: {
          student_id,
          class_id,
          term,
          type,
          note
        }
      });
    }

    res.json(conduct);
  } catch (e) {
    res.status(400).json({ error: e.message });
  }
});

export default router;
