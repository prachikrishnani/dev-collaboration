import ProjectRepository from './repository.js';
import UserRepository from '../user/repository.js';
import NotificationRepository from '../notification/repository.js';

export const createProject = async (req, res) => {
    try {
        const { name, description } = req.body;
        const project = await ProjectRepository.create({
            name,
            description,
            owner: req.user.id
        });
        res.status(201).json({ success: true, data: project });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

export const getProjects = async (req, res) => {
    try {
        const projects = await ProjectRepository.findByUser(req.user.id);
        res.status(200).json({ success: true, data: projects });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

export const getProject = async (req, res) => {
    try {
        const project = await ProjectRepository.findById(req.params.id);
        if (!project) {
            return res.status(404).json({ success: false, message: 'Project not found' });
        }
        res.status(200).json({ success: true, data: project });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

export const updateProject = async (req, res) => {
    try {
        let project = await ProjectRepository.findById(req.params.id);
        if (!project) {
            return res.status(404).json({ success: false, message: 'Project not found' });
        }

        if (project.owner._id.toString() !== req.user.id) {
            return res.status(403).json({ success: false, message: 'Not authorized' });
        }

        project = await ProjectRepository.update(req.params.id, req.body);
        res.status(200).json({ success: true, data: project });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

export const inviteMember = async (req, res) => {
    try {
        const { email } = req.body;
        const project = await ProjectRepository.findById(req.params.id);

        if (!project) {
            return res.status(404).json({ success: false, message: 'Project not found' });
        }

        if (project.owner._id.toString() !== req.user.id) {
            return res.status(403).json({ success: false, message: 'Only the owner can invite members' });
        }

        const userToInvite = await UserRepository.searchByEmail(email);
        if (!userToInvite) {
            return res.status(404).json({ success: false, message: 'User not found with this email' });
        }

        if (project.members.some(m => m._id.toString() === userToInvite._id.toString())) {
            return res.status(400).json({ success: false, message: 'User is already a member' });
        }

        const updatedProject = await ProjectRepository.addMember(req.params.id, userToInvite._id);

        // Create notification
        await NotificationRepository.create({
            recipient: userToInvite._id,
            sender: req.user.id,
            type: 'invite',
            project: project._id,
            message: `You have been invited to join the project: ${project.name}`,
        });

        res.status(200).json({ success: true, data: updatedProject });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};
