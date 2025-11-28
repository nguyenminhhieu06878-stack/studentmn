import { Router } from 'express';
import prisma from '../prisma.js';
import { authenticateToken, authorizeRole } from '../middleware/auth.js';

const router = Router();

// Get audit logs with filters
router.get('/', authenticateToken, async (req, res) => {
  try {
    const { action, entity_type, page = '1', limit = '50' } = req.query;
    const pageNum = parseInt(page);
    const limitNum = parseInt(limit);
    const skip = (pageNum - 1) * limitNum;

    const where = {};
    if (action) where.action = action;
    if (entity_type) where.entity_type = entity_type;

    const [logs, total] = await Promise.all([
      prisma.auditLog.findMany({
        where,
        include: {
          user: {
            select: {
              id: true,
              name: true,
              email: true
            }
          }
        },
        orderBy: { created_at: 'desc' },
        skip,
        take: limitNum
      }),
      prisma.auditLog.count({ where })
    ]);

    res.json({
      data: logs,
      pagination: {
        page: pageNum,
        limit: limitNum,
        total,
        totalPages: Math.ceil(total / limitNum)
      }
    });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// Get audit logs for specific entity
router.get('/entity/:entityType/:entityId', authenticateToken, async (req, res) => {
  try {
    const { entityType, entityId } = req.params;

    const logs = await prisma.auditLog.findMany({
      where: {
        entity_type: entityType,
        entity_id: parseInt(entityId)
      },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true
          }
        }
      },
      orderBy: { created_at: 'desc' }
    });

    res.json(logs);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

export default router;
