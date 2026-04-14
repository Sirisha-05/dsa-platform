import { NextRequest, NextResponse } from 'next/server';
import { verifyToken } from '@/lib/auth';
import { db } from '@/lib/db';

export async function POST(req: NextRequest) {
  const token = req.cookies.get('token')?.value;
  const payload = verifyToken(token || '');
  if (!payload || payload.role !== 'user') return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  const { problemId, note } = await req.json();
  const user = db.getUserById(payload.id);
  if (!user) return NextResponse.json({ error: 'User not found' }, { status: 404 });
  const notes = user.notes || {};
  notes[problemId] = note;
  db.updateUser(user.id, { notes });
  return NextResponse.json({ message: 'Note saved' });
}
