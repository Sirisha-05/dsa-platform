import { NextRequest, NextResponse } from 'next/server';
import { db, User } from '@/lib/db';
import { hashPassword, signToken } from '@/lib/auth';
import { sendWelcomeEmail } from '@/lib/email';
import { randomUUID } from 'crypto';

export async function POST(req: NextRequest) {
  try {
    const { name, email, password } = await req.json();
    if (!name || !email || !password) return NextResponse.json({ error: 'All fields required' }, { status: 400 });
    
    // Prevent admin email from registering as user
    if (email.toLowerCase() === process.env.ADMIN_EMAIL?.toLowerCase()) {
      return NextResponse.json({ error: 'Use admin login instead' }, { status: 400 });
    }
    
    if (db.getUser(email)) return NextResponse.json({ error: 'Email already registered' }, { status: 400 });

    const user: User = {
      id: randomUUID(),
      name,
      email: email.toLowerCase(),
      passwordHash: hashPassword(password),
      status: 'pending',
      joinedDate: new Date().toISOString(),
      role: 'user',
      notes: {},
    };
    db.addUser(user);

    try { await sendWelcomeEmail(email, name); } catch (e) { console.error('Email error:', e); }

    const token = signToken({ id: user.id, email: user.email, role: 'user' });
    const res = NextResponse.json({ message: 'Registered successfully', user: { id: user.id, name, email, status: user.status } });
    res.cookies.set('token', token, { httpOnly: true, sameSite: 'lax', maxAge: 60 * 60 * 24 * 7 });
    return res;
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}
