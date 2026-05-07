import Task from './model.js';

class TaskRepository {
    async create(taskData) {
        return await Task.create(taskData);
    }

    async findByProject(projectId) {
        return await Task.find({ project: projectId }).sort('order');
    }

    async findById(id) {
        return await Task.findById(id).populate('assignee', 'name avatar');
    }

    async update(id, updateData) {
        return await Task.findByIdAndUpdate(id, updateData, {
            new: true,
            runValidators: true,
        });
    }

    async delete(id) {
        return await Task.findByIdAndDelete(id);
    }

    async updateOrder(projectId, taskOrders) {
        const bulkOps = taskOrders.map((item) => ({
            updateOne: {
                filter: { _id: item.id },
                update: { order: item.order, status: item.status },
            },
        }));
        return await Task.bulkWrite(bulkOps);
    }
}

export default new TaskRepository();
