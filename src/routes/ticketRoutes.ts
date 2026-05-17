import { Router } from 'express';
import { getTickets, updateTicketStatus, rappelTicket } from '../controllers/ticketsController';
import { verifyToken } from '../middleware/authMiddleware';
import { resolveTenant } from '../middleware/tenantMiddleware';

const router = Router();

router.get('/', verifyToken, resolveTenant, getTickets);
router.patch('/:id/status', verifyToken, resolveTenant, updateTicketStatus);
router.post('/:id/rappel', verifyToken, resolveTenant, rappelTicket);

export default router;
