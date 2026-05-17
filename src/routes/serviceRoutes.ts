import { Router } from 'express';
import { getServices, createService, updateService, deleteService, getSousServices, createSousService, deleteSousService } from '../controllers/serviceController';
import { verifyToken, requireRole } from '../middleware/authMiddleware';
import { resolveTenant } from '../middleware/tenantMiddleware';

const router = Router();
router.use(verifyToken);
router.use(resolveTenant);

router.get('/', getServices);
router.post('/', requireRole(['super_admin', 'admin']), createService);
router.put('/:id', requireRole(['super_admin', 'admin']), updateService);
router.delete('/:id', requireRole(['super_admin', 'admin']), deleteService);

// Sous-services
router.get('/:serviceId/sous-services', getSousServices);
router.post('/:serviceId/sous-services', requireRole(['super_admin', 'admin']), createSousService);
router.delete('/sous-services/:id', requireRole(['super_admin', 'admin']), deleteSousService);

export default router;
