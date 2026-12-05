import { repository } from '../services/repository.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { httpError } from '../utils/httpError.js';

export const listNotifications = asyncHandler(async (req, res) => {
  const notifications = await repository('notifications').getAll({ userId: req.userId });
  notifications.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  res.json({ notifications });
});
export const markNotificationRead = asyncHandler(async (req, res) => {
  const repo = repository('notifications');
  const item = await repo.getById(req.params.id);
  if (!item || String(item.userId) !== String(req.userId)) throw httpError(404, 'Notification not found');
  res.json({ notification: await repo.updateById(item._id, { read: true }) });
});
