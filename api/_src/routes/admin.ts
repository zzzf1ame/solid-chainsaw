import { Router } from 'express';
import { getDashboardStats } from '../controllers/adminController.js';
import { getUsers, updateUser } from '../controllers/userController.js';
import { authMiddleware, adminMiddleware } from '../middleware/auth.js';

const router = Router();

// 所有接口都需要管理员权限
router.use(authMiddleware, adminMiddleware);

router.get('/dashboard', getDashboardStats);
router.get('/users', getUsers);
router.put('/users/:id', updateUser);

export default router;
