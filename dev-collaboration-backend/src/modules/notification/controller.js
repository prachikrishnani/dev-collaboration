import NotificationRepository from './repository.js';

export const getNotifications = async (req, res) => {
    try {
        const notifications = await NotificationRepository.findByUser(req.user.id);
        res.status(200).json({ success: true, data: notifications });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

export const markRead = async (req, res) => {
    try {
        const notification = await NotificationRepository.markAsRead(req.params.id);
        res.status(200).json({ success: true, data: notification });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};
