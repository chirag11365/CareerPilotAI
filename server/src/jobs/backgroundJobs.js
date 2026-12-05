import cron from 'node-cron';
import { repository } from '../services/repository.js';
import { syncInternshipsForProfile, regenerateMatches } from '../services/pipelineService.js';

async function createOnce(userId, title, message) {
  const repo = repository('notifications');
  const existing = await repo.getAll({ userId, title });
  if (!existing.some((item) => item.message === message)) await repo.create({ userId, title, message, read: false });
}

export function startBackgroundJobs() {
  cron.schedule('0 */6 * * *', async () => {
    try {
      const profiles = await repository('profiles').getAll();
      if (!profiles.length) await syncInternshipsForProfile(null);
      for (const profile of profiles) await syncInternshipsForProfile(profile);
    } catch (error) { console.error('Scheduled discovery sync failed:', error); }
  });
  cron.schedule('0 2 * * *', async () => {
    try {
      const profiles = await repository('profiles').getAll();
      for (const profile of profiles) if (profile.resumeText) await regenerateMatches(profile.userId, profile);
    } catch (error) { console.error('Scheduled match recalculation failed:', error); }
  });
  cron.schedule('0 * * * *', async () => {
    try {
      const now = new Date(); const deadlineLimit = new Date(now); deadlineLimit.setDate(deadlineLimit.getDate() + 3);
      const [internships, profiles, matches, applications] = await Promise.all([repository('internships').getAll(), repository('profiles').getAll(), repository('matches').getAll(), repository('applications').getAll()]);
      for (const profile of profiles) {
        for (const internship of internships) {
          if (internship.deadline && new Date(internship.deadline) >= now && new Date(internship.deadline) <= deadlineLimit) await createOnce(profile.userId, 'Deadline approaching', `${internship.title} at ${internship.company} closes soon.`);
        }
        for (const match of matches.filter((row) => String(row.userId) === String(profile.userId) && row.score >= 80)) {
          const internship = internships.find((item) => String(item._id) === String(match.internshipId));
          if (internship) await createOnce(profile.userId, 'High-match opportunity', `${internship.title} at ${internship.company} matches your profile at ${match.score}%.`);
        }
      }
      for (const application of applications) {
        if (application.status !== 'APPLIED' || !application.appliedAt || (now - new Date(application.appliedAt)) / 86400000 < 7) continue;
        const internship = internships.find((item) => String(item._id) === String(application.internshipId));
        if (internship) await createOnce(application.userId, 'Application follow-up reminder', `Consider following up on ${internship.title} at ${internship.company}.`);
      }
    } catch (error) { console.error('Scheduled notification job failed:', error); }
  });
}
