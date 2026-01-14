import { Router } from 'express';
import { createReservation, cancelReservation, getMyReservations } from '../controllers/reservationController.js';
import { authMiddleware } from '../middleware/auth.js';

const router = Router();

router.use(authMiddleware);

router.post('/', createReservation);
router.get('/my', getMyReservations);
router.put('/:id/cancel', cancelReservation);

export default router;
