import { env } from '../config/env.js';
import { seedInternships } from '../data/seedInternships.js';

const cleanHtml = (value = '') => value.replace(/<[^>]*>/g, ' ').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim();
const keywords = ['javascript', 'typescript', 'react', 'node.js', 'express', 'mongodb', 'sql', 'python', 'java', 'html', 'css', 'tailwind', 'git', 'docker', 'aws', 'machine learning', 'communication', 'problem solving', 'figma', 'rest api', 'next.js'];
const skillsFrom = (text) => keywords.filter((skill) => text.toLowerCase().includes(skill));

async function fetchLiveInternships(profile) {
  if (!env.enableLiveDiscovery) return [];
  const term = profile.preferences?.roles?.[0] || profile.skills?.[0] || 'developer';
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 5000);
  try {
    const response = await fetch(`https://remotive.com/api/remote-jobs?search=${encodeURIComponent(term)}&limit=40`, { signal: controller.signal });
    if (!response.ok) return [];
    const data = await response.json();
    return (data.jobs || []).filter((job) => /intern|graduate|trainee|junior|entry-level|apprentice/i.test(job.title || '')).map((job) => ({
      title: job.title, company: job.company_name || 'Unknown company', description: cleanHtml(job.description),
      skillsRequired: skillsFrom(`${job.title} ${job.description}`), location: job.candidate_required_location || 'Remote',
      applyLink: job.url, source: 'Remotive (live)', postedDate: job.publication_date ? new Date(job.publication_date) : new Date(),
    }));
  } catch { return []; }
  finally { clearTimeout(timer); }
}

function relevanceScore(internship, profile) {
  const userSkills = new Set((profile.skills || []).map((skill) => skill.toLowerCase()));
  const overlap = (internship.skillsRequired || []).filter((skill) => userSkills.has(skill.toLowerCase())).length;
  const text = `${internship.title} ${internship.description}`.toLowerCase();
  const roleHit = (profile.preferences?.roles || []).some((role) => role && text.includes(role.toLowerCase()));
  const location = profile.preferences?.location?.toLowerCase();
  const locationHit = location && internship.location?.toLowerCase().includes(location);
  return overlap * 2 + (roleHit ? 2 : 0) + (locationHit ? 1 : 0);
}

export async function discoverInternships(profile) {
  const hasSignal = (profile.skills || []).length > 0 || (profile.preferences?.roles || []).length > 0;
  if (!hasSignal) return seedInternships.slice(0, 5);
  const live = await fetchLiveInternships(profile);
  const unique = new Map();
  for (const internship of [...seedInternships, ...live]) {
    const key = `${internship.title}::${internship.company}`.toLowerCase();
    if (!unique.has(key)) unique.set(key, internship);
  }
  const ranked = [...unique.values()].map((item) => ({ item, score: relevanceScore(item, profile) })).filter((entry) => entry.score > 0).sort((a, b) => b.score - a.score).slice(0, 10).map(({ item }) => item);
  return ranked.length ? ranked : seedInternships.slice(0, 5);
}
