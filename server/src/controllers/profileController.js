import { repository } from '../services/repository.js';
import { parseResume } from '../agents/profileAgent.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { httpError } from '../utils/httpError.js';
import { parseListInput, summarizeText } from '../utils/text.js';
import { syncInternshipsForProfile } from '../services/pipelineService.js';

export const getProfile = asyncHandler(async (req, res) => {
  res.json({ profile: await repository('profiles').getOne({ userId: req.userId }) });
});

export const getHistory = asyncHandler(async (req, res) => {
  const history = await repository('resumeHistory').getAll({ userId: req.userId });
  history.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  res.json({ history });
});

export const updatePreferences = asyncHandler(async (req, res) => {
  const profiles = repository('profiles');
  const current = await profiles.getOne({ userId: req.userId });
  if (!current) throw httpError(404, 'Profile not found');
  const preferences = {
    roles: parseListInput(req.body.roles),
    location: String(req.body.location || '').trim(),
    workMode: String(req.body.workMode || '').trim(),
    stipendRange: String(req.body.stipendRange || '').trim(),
  };
  res.json({ profile: await profiles.updateById(current._id, { preferences }) });
});

export const uploadResume = asyncHandler(async (req, res) => {
  if (!req.file) throw httpError(400, 'A PDF resume is required');
  let parsed;
  try {
    parsed = await parseResume(req.file.buffer);
    if (!parsed.resumeText || parsed.resumeText.trim().length < 30) throw new Error('The PDF contains too little readable text');
  } catch {
    throw httpError(422, 'Could not read enough text from this PDF. Your existing profile was not changed.');
  }

  const profiles = repository('profiles');
  const previous = await profiles.getOne({ userId: req.userId });
  if (!previous) throw httpError(404, 'Profile not found');

  if (previous.resumeText) {
    const [matches, versions, internships] = await Promise.all([
      repository('matches').getAll({ userId: req.userId }),
      repository('resumeVersions').getAll({ userId: req.userId }),
      repository('internships').getAll(),
    ]);
    const topMatches = matches.sort((a, b) => b.score - a.score).slice(0, 3).map((match) => {
      const internship = internships.find((item) => String(item._id) === String(match.internshipId));
      return internship ? { title: internship.title, company: internship.company, score: match.score } : null;
    }).filter(Boolean);
    const count = matches.length;
    await repository('resumeHistory').create({
      userId: req.userId,
      label: `Resume #${(await repository('resumeHistory').getAll({ userId: req.userId })).length + 1}`,
      skills: previous.skills || [], summary: summarizeText(previous.resumeText), topMatches,
      matchCount: count, highMatchCount: matches.filter((match) => match.score >= 70).length,
      resumeVersionCount: versions.length, supersededAt: new Date().toISOString(),
    });
  }

  const profile = await profiles.updateById(previous._id, {
    skills: parsed.skills, projects: parsed.projects, experience: parsed.experience,
    education: parsed.education, resumeText: parsed.resumeText, embedding: parsed.embedding,
  });
  await Promise.all([
    repository('matches').deleteWhere({ userId: req.userId }),
    repository('resumeVersions').deleteWhere({ userId: req.userId }),
  ]);
  try { await syncInternshipsForProfile(profile); } catch (error) { console.warn('Best-effort discovery sync failed after resume upload:', error.message); }
  res.json({ profile, summary: parsed.summary, pipelineReset: true });
});
