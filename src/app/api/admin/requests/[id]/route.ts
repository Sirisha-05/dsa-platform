import { NextRequest, NextResponse } from 'next/server';
import { verifyToken } from '@/lib/auth';
import { db } from '@/lib/db';
import { sendAccessApprovedEmail, sendAccessRejectedEmail } from '@/lib/email';

export async function POST(req: NextRequest, { params }: { params: { id: string } }) {
  const token = req.cookies.get('token')?.value;
  const payload = verifyToken(token || '');
  if (!payload || payload.role !== 'admin') return NextResponse.json({ error: 'Forbidden' }, { status: 403 });

  const { action } = await req.json(); // 'approve' | 'reject'
  const request = db.getRequests().find(r => r.id === params.id);
  if (!request) return NextResponse.json({ error: 'Request not found' }, { status: 404 });

  db.updateRequest(params.id, { status: action === 'approve' ? 'approved' : 'rejected', respondedAt: new Date().toISOString() });

  if (action === 'approve') {
    db.updateUser(request.userId, { status: 'approved', approvedDate: new Date().toISOString() });
    try { await sendAccessApprovedEmail(request.userEmail, request.userName); } catch(e) { console.error(e); }
  } else {
    db.updateUser(request.userId, { status: 'rejected' });
    try { await sendAccessRejectedEmail(request.userEmail, request.userName); } catch(e) { console.error(e); }
  }

  return NextResponse.json({ message: `User ${action}d successfully` });
}
