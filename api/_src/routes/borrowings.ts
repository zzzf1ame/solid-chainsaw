import { Router } from 'express';
import { borrowBook, returnBook, renewBook, getMyBorrowings, getAllBorrowings } from '../controllers/borrowingController.js';
import { authMiddleware, adminMiddleware } from '../middleware/auth.js';

const router = Router();

router.use(authMiddleware);

router.post('/', borrowBook);
router.get('/my', getMyBorrowings);
router.get('/all', adminMiddleware, getAllBorrowings);
router.put('/:id/return', returnBook);
router.put('/:id/renew', renewBook);

export default router;
