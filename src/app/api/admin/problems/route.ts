import { NextRequest, NextResponse } from 'next/server';
import { verifyToken } from '@/lib/auth';
import { db, Problem } from '@/lib/db';
import { randomUUID } from 'crypto';
import { seedProblems } from '@/lib/seed';

export async function POST(req: NextRequest) {
  const token = req.cookies.get('token')?.value;
  const payload = verifyToken(token || '');
  if (!payload || payload.role !== 'admin') return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  seedProblems();
  const data = await req.json();
  const problem: Problem = { ...data, id: randomUUID(), createdAt: new Date().toISOString() };
  db.addProblem(problem);
  return NextResponse.json({ message: 'Problem added', problem });
}

export async function GET(req: NextRequest) {
  const token = req.cookies.get('token')?.value;
  const payload = verifyToken(token || '');
  if (!payload || payload.role !== 'admin') return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  seedProblems();
  return NextResponse.json({ problems: db.getProblems() });
}
