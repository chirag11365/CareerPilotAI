import bcrypt from 'bcryptjs';
import { repository } from '../services/repository.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { httpError } from '../utils/httpError.js';
import { signToken } from '../utils/jwt.js';

const publicUser = ({ _id, name, email }) => ({ _id, name, email });
export const register = asyncHandler(async (req, res) => {
  const name = String(req.body.name || '').trim();
  const email = String(req.body.email || '').trim().toLowerCase();
  const password = String(req.body.password || '');
  if (!name || !email || password.length < 8) throw httpError(400, 'Name, email, and a password of at least 8 characters are required');
  const users = repository('users');
  if (await users.getOne({ email })) throw httpError(409, 'An account with this email already exists');
  const user = await users.create({ name, email, password: await bcrypt.hash(password, 12) });
  const profile = await repository('profiles').create({ userId: user._id, skills: [], projects: [], experience: [], education: [], preferences: { roles: [], location: '', workMode: '', stipendRange: '' }, resumeText: '', embedding: [] });
  res.status(201).json({ user: publicUser(user), profile, token: signToken(user) });
});

export const login = asyncHandler(async (req, res) => {
  const email = String(req.body.email || '').trim().toLowerCase();
  const user = await repository('users').getOne({ email });
  if (!user || !(await bcrypt.compare(String(req.body.password || ''), user.password))) throw httpError(401, 'Invalid email or password');
  res.json({ user: publicUser(user), token: signToken(user) });
});

export const me = asyncHandler(async (req, res) => {
  const user = await repository('users').getById(req.userId);
  if (!user) throw httpError(401, 'User no longer exists');
  res.json({ user: publicUser(user) });
});
