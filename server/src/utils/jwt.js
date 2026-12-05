import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';

export const signToken = (user) => jwt.sign({ sub: String(user._id) }, env.jwtSecret, { expiresIn: env.jwtExpiresIn });
