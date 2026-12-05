import { repository } from '../services/repository.js';
import { regenerateMatches } from '../services/pipelineService.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { httpError } from '../utils/httpError.js';

export const generateMatches = asyncHandler(async (req, res) => {
  const profile = await repository('profiles').getOne({ userId: req.userId });
  res.json({ matches: await regenerateMatches(req.userId, profile) });
});
export const listMatches = asyncHandler(async (req, res) => {
  const [matches, internships] = await Promise.all([repository('matches').getAll({ userId: req.userId }), repository('internships').getAll()]);
  res.json({ matches: matches.map((match) => ({ ...match, internship: internships.find((item) => String(item._id) === String(match.internshipId)) || null })).sort((a, b) => b.score - a.score) });
});
export const getSkillGap = asyncHandler(async (req, res) => {
  const match = await repository('matches').getOne({ userId: req.userId, internshipId: req.params.internshipId });
  if (!match) throw httpError(404, 'Generate matches before viewing this skill gap');
  const { buildSkillGapReport } = await import('../agents/skillGapAgent.js');
  res.json({ skillGap: buildSkillGapReport(match) });
});
