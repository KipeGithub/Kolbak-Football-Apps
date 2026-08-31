import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db/prisma';
import { verifyAuthRequest } from '@/lib/auth/session';
import { logAuditAction } from '@/lib/audit/logger';

export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await verifyAuthRequest(req);
  if (!session) {
    return NextResponse.json({ error: 'Akses ditolak.' }, { status: 401 });
  }

  try {
    const { id } = await params;
    const updatedMatch = await prisma.match.update({
      where: { id },
      data: {
        status: 'LIVE',
        finishedAt: null,
      },
    });

    await logAuditAction({
      userId: session.userId,
      action: 'REOPEN_MATCH',
      entity: 'Match',
      entityId: id,
      description: `Membuka kembali pertandingan untuk koreksi statistik.`,
    });

    return NextResponse.json(updatedMatch);
  } catch (error) {
    return NextResponse.json({ error: 'Gagal membuka kembali pertandingan.' }, { status: 500 });
  }
}
