import { Router } from 'express';
import { getEvaluationByTicket } from '../controllers/evaluationController';
import { verifyToken } from '../middleware/authMiddleware';
import { resolveTenant } from '../middleware/tenantMiddleware';

const router = Router();

router.get('/', verifyToken, resolveTenant, getEvaluationByTicket);

export default router;
