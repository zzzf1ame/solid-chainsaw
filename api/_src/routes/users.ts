import { Router } from 'express';
import { getUsers, updateUser, getUserHistory } from '../controllers/userController.js';
import { authMiddleware, adminMiddleware } from '../middleware/auth.js';

const router = Router();

// 需要登录
router.use(authMiddleware);

// 管理员接口
router.get('/', adminMiddleware, getUsers);
router.put('/:id', adminMiddleware, updateUser);
router.get('/:id/history', adminMiddleware, getUserHistory);

// 用户自己查看历史 (需要在controller里判断权限，或者这里分路由)
// 为了简单，复用controller逻辑
router.get('/history/my', (req, res, next) => {
  // @ts-ignore
  req.params.id = req.user.userId;
  next();
}, getUserHistory);

export default router;
