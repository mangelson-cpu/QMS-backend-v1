import { Router } from 'express';
import { getGuichets, upsertGuichet, deleteGuichet } from '../controllers/guichetController';
import { getGuichetServices, saveGuichetServices, deleteGuichetServices } from '../controllers/guichetServiceController';
import { getActiveGuichets, lockGuichet, unlockGuichet } from '../controllers/activeGuichetController';
import { verifyToken, requireRole } from '../middleware/authMiddleware';
import { resolveTenant } from '../middleware/tenantMiddleware';

const router = Router();
router.use(verifyToken);
router.use(resolveTenant);

router.get('/', getGuichets);
router.post('/', requireRole(['super_admin', 'admin']), upsertGuichet);
router.delete('/', requireRole(['super_admin', 'admin']), deleteGuichet);

// Guichets actifs (prise de poste)
router.get('/active', getActiveGuichets);
router.post('/active', lockGuichet);
router.delete('/active', unlockGuichet);

// Affectation services aux guichets
router.get('/services', getGuichetServices);
router.post('/services', requireRole(['super_admin', 'admin']), saveGuichetServices);
router.delete('/services', requireRole(['super_admin', 'admin']), deleteGuichetServices);

export default router;
