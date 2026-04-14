import { NextRequest, NextResponse } from 'next/server';
import { verifyToken } from '@/lib/auth';
import { db } from '@/lib/db';
import { seedProblems } from '@/lib/seed';

export async function GET(req: NextRequest) {
  seedProblems();
  const token = req.cookies.get('token')?.value;
  if (!token) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const payload = verifyToken(token);
  if (!payload) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const problems = db.getProblems();

  if (payload.role === 'admin') {
    return NextResponse.json({ problems });
  }

  // For users: only return problems up to their unlocked day
  const user = db.getUserById(payload.id);
  if (!user || user.status !== 'approved') {
    return NextResponse.json({ problems: [], lockedMessage: 'Access not yet approved' });
  }

  const approvedDate = new Date(user.approvedDate!);
  approvedDate.setHours(0, 0, 0, 0);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const daysPassed = Math.floor((today.getTime() - approvedDate.getTime()) / (1000 * 60 * 60 * 24)) + 1;

  const unlocked = problems.filter(p => p.dayNumber <= daysPassed).map(p => ({
    ...p,
    userNote: user.notes?.[p.id] || '',
  }));

  return NextResponse.json({ problems: unlocked, totalDays: problems.length, unlockedDays: daysPassed });
}
