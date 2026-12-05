import { repository } from '../services/repository.js';
import { buildAnalytics } from '../agents/feedbackAgent.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const getAnalytics = asyncHandler(async (req, res) => {
  const [applications, matches, internships, profile] = await Promise.all([
    repository('applications').getAll({ userId: req.userId }), repository('matches').getAll({ userId: req.userId }),
    repository('internships').getAll(), repository('profiles').getOne({ userId: req.userId }),
  ]);
  res.json({ analytics: buildAnalytics({ applications, matches, internships, profile }) });
});
