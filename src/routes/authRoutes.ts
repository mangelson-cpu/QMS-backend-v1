import { Router } from 'express';
import { login, getMe, updateProfile, createUser, getUsers, updateUser } from '../controllers/authController';
import { verifyToken, requireRole } from '../middleware/authMiddleware';

const router = Router();

// Route publique
router.post('/login', login);

// Routes protégées
router.get('/me', verifyToken, getMe);
router.put('/profile', verifyToken, updateProfile);

// Gestion des utilisateurs (super_admin uniquement)
router.get('/users', verifyToken, requireRole(['super_admin', 'admin']), getUsers);
router.post('/users', verifyToken, requireRole(['super_admin', 'admin']), createUser);
router.put('/users/:id', verifyToken, requireRole(['super_admin', 'admin']), updateUser);

export default router;
