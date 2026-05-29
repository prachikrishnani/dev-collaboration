import express from 'express';
import { suggestTaskDescription, suggestProjectRoadmap, chat } from './controller.js';
import { protect } from '../../middlewares/authMiddleware.js';

const router = express.Router();

router.post('/suggest-task', protect, suggestTaskDescription);
router.post('/suggest-roadmap', protect, suggestProjectRoadmap);
router.post('/chat', protect, chat);

export default router;
