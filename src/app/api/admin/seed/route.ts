import { NextRequest, NextResponse } from 'next/server';
import { verifyToken } from '@/lib/auth';
import { seedProblems } from '@/lib/seed';

export async function POST(req: NextRequest) {
  const token = req.cookies.get('token')?.value;
  const payload = verifyToken(token || '');
  if (!payload || payload.role !== 'admin') return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  seedProblems();
  return NextResponse.json({ message: 'Seeded' });
}
