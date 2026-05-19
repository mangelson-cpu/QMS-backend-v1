import { Router } from 'express';
import { getAgences, createAgence, updateAgence, deleteAgence, updateKioskPassword } from '../controllers/agenceController';
import { verifyToken, requireRole } from '../middleware/authMiddleware';
import { resolveTenant } from '../middleware/tenantMiddleware';

const router = Router();

// Toutes les requêtes doivent être authentifiées
router.use(verifyToken);
// Seuls super_admin et admin peuvent gérer les agences
router.use(requireRole(['super_admin', 'admin']));
// Le middleware tenant détermine dans quel schéma chercher/écrire
router.use(resolveTenant);

router.get('/', getAgences);
router.post('/', createAgence);
router.post('/kiosk-password', updateKioskPassword);
router.put('/:id', updateAgence);
router.delete('/:id', deleteAgence);

export default router;
