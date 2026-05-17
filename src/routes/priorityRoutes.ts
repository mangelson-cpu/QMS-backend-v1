import { Router } from 'express';
import { getPriorities, createPriority, updatePriority, deletePriority } from '../controllers/priorityController';
import { getAgencePriorities, toggleAgencePriority } from '../controllers/agencePriorityController';
import { verifyToken, requireRole } from '../middleware/authMiddleware';
import { resolveTenant } from '../middleware/tenantMiddleware';

const router = Router();
router.use(verifyToken);
router.use(resolveTenant);

// Routes de lecture (accessibles par admin et super_admin)
router.get('/', requireRole(['super_admin', 'admin']), getPriorities);

// Routes de gestion globale (uniquement super_admin)
router.post('/', requireRole(['super_admin']), createPriority);
router.put('/:id', requireRole(['super_admin']), updatePriority);
router.delete('/:id', requireRole(['super_admin']), deletePriority);

// Affectation priorités par agence (accessibles par admin et super_admin)
router.get('/agence', requireRole(['super_admin', 'admin']), getAgencePriorities);
router.post('/agence/toggle', requireRole(['super_admin', 'admin']), toggleAgencePriority);

export default router;
