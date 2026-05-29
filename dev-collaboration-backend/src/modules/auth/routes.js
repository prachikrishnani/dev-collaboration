import express from 'express';
import { register, login, logout, getMe, updateMe, forgotPassword, resetPassword } from './controller.js';
import { protect } from '../../middlewares/authMiddleware.js';

const router = express.Router();

router.post('/register', register);
router.post('/login', login);
router.get('/logout', logout);
router.get('/me', protect, getMe);
router.put('/update-me', protect, updateMe);
router.post('/forgotpassword', forgotPassword);
router.put('/resetpassword/:resettoken', resetPassword);

export default router;
