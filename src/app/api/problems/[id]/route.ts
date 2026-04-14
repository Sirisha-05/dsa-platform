import { NextRequest, NextResponse } from 'next/server';
import { verifyToken } from '@/lib/auth';
import { db } from '@/lib/db';

export async function GET(req: NextRequest, { params }: { params: { id: string } }) {
  const token = req.cookies.get('token')?.value;
  if (!token) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const payload = verifyToken(token);
  if (!payload) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const problem = db.getProblemById(params.id);
  if (!problem) return NextResponse.json({ error: 'Problem not found' }, { status: 404 });

  if (payload.role !== 'admin') {
    const user = db.getUserById(payload.id);
    if (!user || user.status !== 'approved') return NextResponse.json({ error: 'Access denied' }, { status: 403 });
    const approvedDate = new Date(user.approvedDate!);
    approvedDate.setHours(0,0,0,0);
    const today = new Date(); today.setHours(0,0,0,0);
    const daysPassed = Math.floor((today.getTime() - approvedDate.getTime()) / (1000*60*60*24)) + 1;
    if (problem.dayNumber > daysPassed) return NextResponse.json({ error: 'Problem not yet unlocked' }, { status: 403 });
    return NextResponse.json({ ...problem, userNote: user.notes?.[problem.id] || '' });
  }

  return NextResponse.json(problem);
}

export async function PUT(req: NextRequest, { params }: { params: { id: string } }) {
  const token = req.cookies.get('token')?.value;
  const payload = verifyToken(token || '');
  if (!payload || payload.role !== 'admin') return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  const updates = await req.json();
  db.updateProblem(params.id, updates);
  return NextResponse.json({ message: 'Updated' });
}

export async function DELETE(req: NextRequest, { params }: { params: { id: string } }) {
  const token = req.cookies.get('token')?.value;
  const payload = verifyToken(token || '');
  if (!payload || payload.role !== 'admin') return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  db.deleteProblem(params.id);
  return NextResponse.json({ message: 'Deleted' });
}
