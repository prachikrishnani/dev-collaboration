import express from 'express';
import { register, login, logout, getMe, updateMe } from './controller.js';
import { protect } from '../../middlewares/authMiddleware.js';

const router = express.Router();

router.post('/register', register);
router.post('/login', login);
router.get('/logout', logout);
router.get('/me', protect, getMe);
router.put('/update-me', protect, updateMe);

export default router;
