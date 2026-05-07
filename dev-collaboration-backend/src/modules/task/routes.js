import express from 'express';
import { createTask, getProjectTasks, updateTask, deleteTask } from './controller.js';
import { protect } from '../../middlewares/authMiddleware.js';

const router = express.Router();

router.route('/')
    .post(protect, createTask);

router.route('/project/:projectId')
    .get(protect, getProjectTasks);

router.route('/:id')
    .put(protect, updateTask)
    .delete(protect, deleteTask);

export default router;
