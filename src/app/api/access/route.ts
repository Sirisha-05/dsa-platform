import { NextRequest, NextResponse } from 'next/server';
import { verifyToken } from '@/lib/auth';
import { db, AccessRequest } from '@/lib/db';
import { sendAccessRequestToAdmin } from '@/lib/email';
import { randomUUID } from 'crypto';

export async function POST(req: NextRequest) {
  const token = req.cookies.get('token')?.value;
  const payload = verifyToken(token || '');
  if (!payload || payload.role !== 'user') return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  const { message } = await req.json();
  const user = db.getUserById(payload.id);
  if (!user) return NextResponse.json({ error: 'User not found' }, { status: 404 });

  // Check if already has pending request
  const existing = db.getRequests().find(r => r.userId === user.id && r.status === 'pending');
  if (existing) return NextResponse.json({ error: 'You already have a pending request' }, { status: 400 });

  const req2: AccessRequest = {
    id: randomUUID(),
    userId: user.id,
    userEmail: user.email,
    userName: user.name,
    message: message || '',
    status: 'pending',
    requestedAt: new Date().toISOString(),
  };
  db.addRequest(req2);

  try { await sendAccessRequestToAdmin(user.name, user.email, message || ''); } catch(e) { console.error(e); }

  return NextResponse.json({ message: 'Request sent to admin' });
}
