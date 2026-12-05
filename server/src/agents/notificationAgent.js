import { repository } from '../services/repository.js';

const milestone = {
  APPLIED: ['Application submitted', (label) => `${label} was marked as applied.`],
  INTERVIEW: ['Interview stage', (label) => `${label} moved to Interview. Prepare talking points.`],
  OFFER: ['Offer received', (label) => `Congratulations! ${label} resulted in an offer.`],
  REJECTED: ['Application closed', (label) => `${label} was marked rejected. Capture the learnings and keep going.`],
};

export async function notifyApplication(userId, internship, status, firstSave = false) {
  const label = `${internship.title} at ${internship.company}`;
  if (firstSave) return repository('notifications').create({ userId, title: 'Application saved', message: `${label} was added to your tracker.`, read: false });
  const config = milestone[status];
  if (!config) return null;
  return repository('notifications').create({ userId, title: config[0], message: config[1](label), read: false });
}
