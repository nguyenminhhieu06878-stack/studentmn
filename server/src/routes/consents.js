import { Router } from 'express';
import prisma from '../prisma.js';
import { authenticateToken, authorizeRole } from '../middleware/auth.js';

const router = Router();

// Get consent status for a student
router.get('/student/:studentId', authenticateToken, async (req, res) => {
  const studentId = Number(req.params.studentId);

  try {
    const consent = await prisma.dataConsent.findUnique({
      where: { student_id: studentId },
      include: { student: true }
    });

    res.json(consent || { consented: false });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// Create or update consent
router.post('/', authenticateToken, async (req, res) => {
  const { student_id, consented, parent_signature } = req.body;

  try {
    const consent = await prisma.dataConsent.upsert({
      where: { student_id },
      update: {
        consented,
        consent_date: consented ? new Date() : null,
        parent_signature
      },
      create: {
        student_id,
        consented,
        consent_date: consented ? new Date() : null,
        parent_signature
      }
    });

    res.json(consent);
  } catch (e) {
    res.status(400).json({ error: e.message });
  }
});

// Get all students with consent status
router.get('/all', authenticateToken, async (req, res) => {
  try {
    const students = await prisma.student.findMany({
      include: {
        consent: true,
        classes: {
          include: {
            class: true
          }
        }
      },
      orderBy: {
        code: 'asc'
      }
    });

    res.json(students);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// Get all students without consent
router.get('/pending', authenticateToken, async (req, res) => {
  try {
    const students = await prisma.student.findMany({
      where: {
        OR: [
          { consent: null },
          { consent: { consented: false } }
        ]
      },
      include: {
        consent: true
      }
    });

    res.json(students);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

export default router;
