import bcrypt from 'bcryptjs';
import { repository } from './repository.js';
import { seedInternships } from '../data/seedInternships.js';
import { dbState } from '../config/db.js';
import { env } from '../config/env.js';

export async function seedMemoryDemo() {
  for (const internship of seedInternships.slice(0, 5)) {
    await repository('internships').upsert({ title: internship.title, company: internship.company, applyLink: internship.applyLink }, internship, internship);
  }
  if (await repository('users').getOne({ email: 'demo@careerpilot.ai' })) return;
  const user = await repository('users').create({ name: 'CareerPilot Demo', email: 'demo@careerpilot.ai', password: await bcrypt.hash('Password@123', 12) });
  await repository('profiles').create({
    userId: user._id,
    skills: ['javascript', 'react', 'node.js', 'mongodb', 'git', 'html', 'communication', 'problem solving'],
    projects: [], experience: [], education: [],
    preferences: { roles: ['frontend', 'mern', 'ai product'], location: 'Remote', workMode: 'Remote', stipendRange: '' },
    resumeText: 'CareerPilot Demo\nSkills: JavaScript, React, Node.js, MongoDB, Git, HTML, communication, problem solving.\nExperience: Built full stack internship projects.\nEducation: Computer Science degree.',
    embedding: [],
  });
}

export async function seedInitialData() {
  if (dbState.mode === 'mongo') {
    if (env.seedSampleData) {
      for (const internship of seedInternships) await repository('internships').upsert({ title: internship.title, company: internship.company, applyLink: internship.applyLink }, internship, internship);
    }
    return;
  }
  await seedMemoryDemo();
}
