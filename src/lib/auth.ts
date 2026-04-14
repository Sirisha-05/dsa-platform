import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
const JWT_SECRET = process.env.JWT_SECRET || 'dsa-platform-secret-2024';
export function signToken(payload: object, expiresIn = '7d') {
  return jwt.sign(payload, JWT_SECRET, { expiresIn } as jwt.SignOptions);
}
export function verifyToken(token: string) {
  try { return jwt.verify(token, JWT_SECRET) as jwt.JwtPayload; } catch { return null; }
}
export function hashPassword(p: string) { return bcrypt.hashSync(p, 10); }
export function comparePassword(p: string, h: string) { return bcrypt.compareSync(p, h); }
