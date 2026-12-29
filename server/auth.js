import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import { db, PRIMARY_ADMIN_EMAIL } from './db.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const secretFile = path.resolve(__dirname, '../data/.jwt_secret');

function getJwtSecret() {
  if (process.env.JWT_SECRET) return process.env.JWT_SECRET;
  if (fs.existsSync(secretFile)) {
    return fs.readFileSync(secretFile, 'utf8').trim();
  }
  const secret = crypto.randomBytes(48).toString('hex');
  fs.writeFileSync(secretFile, secret, { mode: 0o600 });
  return secret;
}

const JWT_SECRET = getJwtSecret();
export const COOKIE_NAME = 'ch_admin_token';

export function signAdminToken(admin) {
  return jwt.sign(
    { id: admin.id, email: admin.email, role: admin.role },
    JWT_SECRET,
    { expiresIn: '7d' }
  );
}

export function verifyToken(token) {
  try {
    return jwt.verify(token, JWT_SECRET);
  } catch {
    return null;
  }
}

export function getAdminFromRequest(req) {
  const cookieToken = req.cookies?.[COOKIE_NAME];
  const authHeader = req.headers.authorization;
  const bearerToken =
    authHeader && authHeader.startsWith('Bearer ')
      ? authHeader.slice(7).trim()
      : null;

  const token = cookieToken || bearerToken;
  if (!token) return null;

  const payload = verifyToken(token);
  if (!payload?.email) return null;

  const admin = db
    .prepare('SELECT id, email, role FROM admins WHERE LOWER(email) = LOWER(?)')
    .get(payload.email);

  if (!admin || admin.email.toLowerCase() !== PRIMARY_ADMIN_EMAIL.toLowerCase()) {
    return null;
  }
  return admin;
}

export function requireAdmin(req, res, next) {
  const admin = getAdminFromRequest(req);
  if (!admin) {
    return res.status(401).json({ error: 'Unauthorized: Admin authentication required' });
  }
  req.admin = admin;
  next();
}

export async function hashPassword(password) {
  return bcrypt.hash(password, 12);
}

export async function comparePassword(password, hash) {
  return bcrypt.compare(password, hash);
}
