import dns from 'node:dns';
dns.setServers(['8.8.8.8', '8.8.4.4']);

import app from './app.js';
import { env } from './config/env.js';
import { connectDatabase } from './config/db.js';
import { seedInitialData } from './services/seedService.js';
import { startBackgroundJobs } from './jobs/backgroundJobs.js';

const connected = await connectDatabase();
await seedInitialData();
startBackgroundJobs();
app.listen(env.port, '0.0.0.0', () => console.log(`CareerPilot API listening on http://localhost:${env.port}`));
