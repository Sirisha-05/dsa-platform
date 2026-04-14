import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { comparePassword, signToken, hashPassword } from '@/lib/auth';

const ADMIN_EMAIL = process.env.ADMIN_EMAIL || 'kancherlasirisha555@gmail.com';
const ADMIN_PASS = process.env.ADMIN_PASSWORD || 'siri';

export async function POST(req: NextRequest) {
  try {
    const { email, password, isAdmin } = await req.json();
    if (!email || !password) return NextResponse.json({ error: 'Email and password required' }, { status: 400 });

    if (isAdmin) {
      if (email.toLowerCase() !== ADMIN_EMAIL.toLowerCase()) {
        return NextResponse.json({ error: 'Invalid admin credentials' }, { status: 401 });
      }
      if (password !== ADMIN_PASS) {
        return NextResponse.json({ error: 'Invalid admin credentials' }, { status: 401 });
      }
      const token = signToken({ email: ADMIN_EMAIL, role: 'admin' });
      const res = NextResponse.json({ message: 'Admin login successful', role: 'admin' });
      res.cookies.set('token', token, { httpOnly: true, sameSite: 'lax', maxAge: 60 * 60 * 24 });
      return res;
    }

    // User login
    const user = db.getUser(email);
    if (!user) return NextResponse.json({ error: 'Invalid email or password' }, { status: 401 });
    if (!comparePassword(password, user.passwordHash)) return NextResponse.json({ error: 'Invalid email or password' }, { status: 401 });

    const token = signToken({ id: user.id, email: user.email, role: 'user' });
    const res = NextResponse.json({ message: 'Login successful', user: { id: user.id, name: user.name, email: user.email, status: user.status } });
    res.cookies.set('token', token, { httpOnly: true, sameSite: 'lax', maxAge: 60 * 60 * 24 * 7 });
    return res;
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}
