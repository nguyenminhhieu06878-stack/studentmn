import prisma from '../prisma.js';

// Middleware để log tất cả các thao tác
export const auditLog = (action, entityType) => {
  return async (req, res, next) => {
    const originalJson = res.json.bind(res);
    const userId = req.user?.userId || req.user?.id;
    const entityId = req.params.id ? Number(req.params.id) : null;

    // Lấy old value nếu là UPDATE hoặc DELETE
    let oldValue = null;
    if ((action === 'UPDATE' || action === 'DELETE') && entityId) {
      try {
        const model = prisma[entityType.toLowerCase()];
        if (model) {
          const record = await model.findUnique({ where: { id: entityId } });
          oldValue = record ? JSON.stringify(record) : null;
        }
      } catch (e) {
        console.error('Error fetching old value:', e);
      }
    }

    // Override res.json để capture new value
    res.json = function(data) {
      // Log audit sau khi response thành công
      if (res.statusCode >= 200 && res.statusCode < 300) {
        const newValue = action === 'DELETE' ? null : JSON.stringify(data);
        
        prisma.auditLog.create({
          data: {
            user_id: userId,
            action: action,
            entity_type: entityType,
            entity_id: entityId,
            old_value: oldValue,
            new_value: newValue,
            ip_address: req.ip || req.connection.remoteAddress,
            user_agent: req.get('user-agent')
          }
        }).catch(err => console.error('Audit log error:', err));
      }
      
      return originalJson(data);
    };

    next();
  };
};

// Log login/logout
export const logAuth = async (userId, action, req) => {
  try {
    await prisma.auditLog.create({
      data: {
        user_id: userId,
        action: action,
        entity_type: 'User',
        entity_id: userId,
        ip_address: req.ip || req.connection.remoteAddress,
        user_agent: req.get('user-agent')
      }
    });
  } catch (e) {
    console.error('Auth audit log error:', e);
  }
};
