import express from 'express';
import { createProject, getProjects, getProject, updateProject, inviteMember } from './controller.js';
import { protect } from '../../middlewares/authMiddleware.js';

const router = express.Router();

router.route('/')
    .post(protect, createProject)
    .get(protect, getProjects);

router.route('/:id')
    .get(protect, getProject)
    .put(protect, updateProject);

router.post('/:id/invite', protect, inviteMember);

export default router;
