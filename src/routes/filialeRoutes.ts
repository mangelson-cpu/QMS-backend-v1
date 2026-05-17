import { Router } from 'express';
import { createFiliale, getFiliales } from '../controllers/filialeController';
import { verifyToken, requireRole } from '../middleware/authMiddleware';

const router = Router();

// Toutes les routes filiales nécessitent d'être connecté
router.use(verifyToken);

// Seul le super_admin peut lister et créer les filiales
router.get('/', requireRole(['super_admin']), getFiliales);
router.post('/', requireRole(['super_admin']), createFiliale);

export default router;
