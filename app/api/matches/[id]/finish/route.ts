import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db/prisma';
import { verifyAuthRequest } from '@/lib/auth/session';
import { logAuditAction } from '@/lib/audit/logger';

export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await verifyAuthRequest(req);
  if (!session) {
    return NextResponse.json({ error: 'Akses ditolak. Silakan login sebagai administrator.' }, { status: 401 });
  }

  try {
    const { id } = await params;
    const match = await prisma.match.findUnique({ where: { id } });
    if (!match) {
      return NextResponse.json({ error: 'Pertandingan tidak ditemukan.' }, { status: 404 });
    }

    const updatedMatch = await prisma.match.update({
      where: { id },
      data: {
        status: 'FINISHED',
        finishedAt: new Date(),
      },
    });

    await logAuditAction({
      userId: session.userId,
      action: 'FINISH_MATCH',
      entity: 'Match',
      entityId: id,
      description: `Mengakhiri pertandingan: Skor Akhir ${updatedMatch.homeScore} - ${updatedMatch.awayScore}`,
    });

    return NextResponse.json(updatedMatch);
  } catch (error: any) {
    return NextResponse.json({ error: 'Gagal mengakhiri pertandingan.' }, { status: 500 });
  }
}
