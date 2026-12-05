import { repository } from './repository.js';
import { discoverInternships } from '../agents/discoveryAgent.js';
import { scoreInternship } from '../agents/matchingAgent.js';
import { generateEmbedding } from './ollamaService.js';

export async function syncInternshipsForProfile(profile) {
  const candidates = await discoverInternships(profile || { skills: [], preferences: {} });
  const repo = repository('internships');
  const saved = [];
  const normalizedCandidates = await Promise.all(candidates.map(async (item) => {
    const now = new Date();
    const embedding = item.embedding?.length ? item.embedding : await generateEmbedding(`${item.title}\n${item.description || ''}`);
    return { ...item, skillsRequired: item.skillsRequired || [], source: item.source || 'CareerPilot Catalog', postedDate: item.postedDate || now, deadline: item.deadline || new Date(now.getTime() + 21 * 86400000), embedding };
  }));
  for (const normalized of normalizedCandidates) {
    const filter = { title: normalized.title, company: normalized.company, applyLink: normalized.applyLink };
    saved.push(await repo.upsert(filter, normalized, normalized));
  }
  return saved;
}

export async function regenerateMatches(userId, profile) {
  if (!profile) throw Object.assign(new Error('Upload a resume before generating matches'), { status: 400 });
  if (!profile.resumeText) throw Object.assign(new Error('Upload a resume before generating matches'), { status: 400 });
  const internships = await repository('internships').getAll();
  const matches = repository('matches');
  await matches.deleteWhere({ userId });
  const generated = [];
  for (const internship of internships) {
    const result = scoreInternship(profile, internship);
    generated.push(await matches.create({ userId, internshipId: internship._id, ...result }));
  }
  return generated.sort((a, b) => b.score - a.score);
}
