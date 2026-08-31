import { NextResponse } from 'next/server';
import { destroySession, getSession } from '@/lib/auth/session';
import { logAuditAction } from '@/lib/audit/logger';

export async function POST() {
  const session = await getSession();
  if (session) {
    await logAuditAction({
      userId: session.userId,
      action: 'LOGOUT',
      entity: 'User',
      entityId: session.userId,
      description: `Administrator ${session.username} logout.`,
    });
  }
  await destroySession();
  return NextResponse.json({ success: true });
}
