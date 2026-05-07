import TaskRepository from './repository.js';
import ProjectRepository from '../project/repository.js';

export const createTask = async (req, res) => {
    try {
        const { title, description, projectId, assignee, priority, dueDate } = req.body;
        
        const project = await ProjectRepository.findById(projectId);
        if (!project) {
            return res.status(404).json({ success: false, message: 'Project not found' });
        }

        const task = await TaskRepository.create({
            title,
            description,
            project: projectId,
            assignee,
            priority,
            dueDate
        });

        res.status(201).json({ success: true, data: task });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

export const getProjectTasks = async (req, res) => {
    try {
        const tasks = await TaskRepository.findByProject(req.params.projectId);
        res.status(200).json({ success: true, data: tasks });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

export const updateTask = async (req, res) => {
    try {
        const task = await TaskRepository.update(req.params.id, req.body);
        res.status(200).json({ success: true, data: task });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

export const deleteTask = async (req, res) => {
    try {
        await TaskRepository.delete(req.params.id);
        res.status(200).json({ success: true, message: 'Task deleted' });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};
