import { Router } from 'express';
import { resolveKioskBySlug, generateTicketPublic, verifyKioskPassword, getEcranDataBySlug, submitSatisfaction } from '../controllers/publicController';

const router = Router();

// Routes publiques (sans authentification)
router.get('/kiosk/resolve/:slug', resolveKioskBySlug);
router.post('/kiosk/verify-password', verifyKioskPassword);
router.post('/tickets/generate', generateTicketPublic);
router.get('/ecran/data/:slug', getEcranDataBySlug);
router.post('/satisfaction', submitSatisfaction);

export default router;
