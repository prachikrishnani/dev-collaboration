import express from 'express';
import { suggestTaskDescription, suggestProjectRoadmap } from './controller.js';
import { protect } from '../../middlewares/authMiddleware.js';

const router = express.Router();

router.post('/suggest-task', protect, suggestTaskDescription);
router.post('/suggest-roadmap', protect, suggestProjectRoadmap);

export default router;
