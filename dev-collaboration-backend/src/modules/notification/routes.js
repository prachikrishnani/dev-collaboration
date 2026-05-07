import express from 'express';
import { getNotifications, markRead } from './controller.js';
import { protect } from '../../middlewares/authMiddleware.js';

const router = express.Router();

router.get('/', protect, getNotifications);
router.put('/:id/read', protect, markRead);

export default router;
