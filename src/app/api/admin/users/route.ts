import { NextRequest, NextResponse } from 'next/server';
import { verifyToken } from '@/lib/auth';
import { db } from '@/lib/db';

export async function GET(req: NextRequest) {
  const token = req.cookies.get('token')?.value;
  const payload = verifyToken(token || '');
  if (!payload || payload.role !== 'admin') return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  const users = db.getUsers().map(u => ({ id: u.id, name: u.name, email: u.email, status: u.status, joinedDate: u.joinedDate, approvedDate: u.approvedDate }));
  return NextResponse.json({ users });
}
