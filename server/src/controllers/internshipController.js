import { repository } from '../services/repository.js';
import { syncInternshipsForProfile } from '../services/pipelineService.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { seedInternships } from '../data/seedInternships.js';

export const listInternships = asyncHandler(async (req, res) => {
  const [internships, matches] = await Promise.all([repository('internships').getAll(), repository('matches').getAll({ userId: req.userId })]);
  for (const internship of internships) {
    if (String(internship.applyLink || '').includes('example.com')) {
      const canonical = seedInternships.find((item) => item.title === internship.title && item.company === internship.company);
      if (canonical) { internship.applyLink = canonical.applyLink; await repository('internships').updateById(internship._id, { applyLink: canonical.applyLink }); }
    }
  }
  const enriched = internships.map((item) => ({ ...item, match: matches.find((match) => String(match.internshipId) === String(item._id)) || null })).sort((a, b) => new Date(b.postedDate || b.createdAt) - new Date(a.postedDate || a.createdAt));
  res.json({ internships: enriched });
});

export const syncInternships = asyncHandler(async (req, res) => {
  const profile = await repository('profiles').getOne({ userId: req.userId });
  const internships = await syncInternshipsForProfile(profile);
  res.json({ count: internships.length, internships });
});
