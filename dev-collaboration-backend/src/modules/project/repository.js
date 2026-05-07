import Project from './model.js';

class ProjectRepository {
    async create(projectData) {
        return await Project.create(projectData);
    }

    async findById(id) {
        return await Project.findById(id).populate('owner members', 'name email avatar');
    }

    async findByUser(userId) {
        return await Project.find({
            $or: [
                { owner: userId },
                { members: userId }
            ]
        }).populate('owner members', 'name email avatar');
    }

    async update(id, updateData) {
        return await Project.findByIdAndUpdate(id, updateData, {
            new: true,
            runValidators: true,
        });
    }

    async addMember(id, userId) {
        return await Project.findByIdAndUpdate(
            id,
            { $addToSet: { members: userId } },
            { new: true }
        );
    }
}

export default new ProjectRepository();
