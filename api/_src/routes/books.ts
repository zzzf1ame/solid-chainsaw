import { Router } from 'express';
import { getBooks, getBook, createBook, updateBook, deleteBook } from '../controllers/bookController.js';
import { authMiddleware, adminMiddleware } from '../middleware/auth.js';

const router = Router();

// 公开接口
router.get('/', getBooks);
router.get('/:id', getBook);

// 管理员接口
router.post('/', authMiddleware, adminMiddleware, createBook);
router.put('/:id', authMiddleware, adminMiddleware, updateBook);
router.delete('/:id', authMiddleware, adminMiddleware, deleteBook);

export default router;
