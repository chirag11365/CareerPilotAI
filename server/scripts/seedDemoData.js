import bcrypt from 'bcryptjs';
import mongoose from 'mongoose';
import { env } from '../src/config/env.js';
import { User, Profile, Internship, Match, Application, ResumeVersion, Notification } from '../src/models/index.js';
import { seedInternships } from '../src/data/seedInternships.js';

if (!env.mongoUri) throw new Error('Set MONGODB_URI before running the MongoDB demo seed script.');
await mongoose.connect(env.mongoUri);
try {
  const email = 'demo@careerpilot.ai';
  const user = await User.findOneAndUpdate({ email }, { $set: { name: 'CareerPilot Demo', password: await bcrypt.hash('Demo@12345', 12) } }, { new: true, upsert: true, setDefaultsOnInsert: true });
  await Profile.findOneAndUpdate({ userId: user._id }, { $set: { skills: ['javascript', 'react', 'node.js', 'mongodb', 'git', 'html', 'communication', 'problem solving'], projects: [], experience: ['Built full stack internship projects'], education: ['Computer Science degree'], preferences: { roles: ['frontend', 'mern', 'ai product'], location: 'Remote', workMode: 'Remote', stipendRange: '' }, resumeText: 'CareerPilot Demo\nSkills: JavaScript, React, Node.js, MongoDB, Git, HTML, communication, problem solving.\nExperience: Built full stack internship projects.\nEducation: Computer Science degree.', embedding: [] } }, { new: true, upsert: true, setDefaultsOnInsert: true });
  for (const internship of seedInternships) await Internship.findOneAndUpdate({ title: internship.title, company: internship.company, applyLink: internship.applyLink }, { $set: internship }, { upsert: true, new: true, setDefaultsOnInsert: true });
  await Promise.all([Match, Application, ResumeVersion, Notification].map((Model) => Model.deleteMany({ userId: user._id })));
  console.log('Seeded demo account demo@careerpilot.ai / Demo@12345');
} finally { await mongoose.disconnect(); }
