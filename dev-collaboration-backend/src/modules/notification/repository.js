import Notification from './model.js';

class NotificationRepository {
    async create(notificationData) {
        return await Notification.create(notificationData);
    }

    async findByUser(userId) {
        return await Notification.find({ recipient: userId })
            .populate('sender', 'name avatar')
            .sort('-createdAt');
    }

    async markAsRead(id) {
        return await Notification.findByIdAndUpdate(id, { isRead: true }, { new: true });
    }
}

export default new NotificationRepository();
