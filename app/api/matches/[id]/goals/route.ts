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
    const { scoringTeamId, scorerPlayerId, assistPlayerId, minute, isOwnGoal } = await req.json();

    if (!scoringTeamId || !scorerPlayerId) {
      return NextResponse.json(
        { error: 'Tim Pencetak Gol dan Pemain Pencetak Gol wajib dipilih.' },
        { status: 400 }
      );
    }

    const match = await prisma.match.findUnique({
      where: { id },
      include: { homeTeam: true, awayTeam: true },
    });

    if (!match) {
      return NextResponse.json({ error: 'Pertandingan tidak ditemukan.' }, { status: 404 });
    }

    if (match.status === 'FINISHED') {
      return NextResponse.json(
        { error: 'Pertandingan sudah selesai. Gunakan fitur Edit Result untuk mengubah data.' },
        { status: 400 }
      );
    }

    const result = await prisma.$transaction(async (tx) => {
      const newGoal = await tx.goal.create({
        data: {
          matchId: id,
          scoringTeamId,
          scorerPlayerId,
          assistPlayerId: assistPlayerId || null,
          minute: Number(minute) || 0,
          isOwnGoal: !!isOwnGoal,
        },
      });

      const isHome = match.homeTeamId === scoringTeamId;
      const newHomeScore = isHome ? match.homeScore + 1 : match.homeScore;
      const newAwayScore = !isHome ? match.awayScore + 1 : match.awayScore;

      const updatedMatch = await tx.match.update({
        where: { id },
        data: {
          homeScore: newHomeScore,
          awayScore: newAwayScore,
          status: 'LIVE',
          startedAt: match.startedAt || new Date(),
        },
      });

      return { newGoal, updatedMatch };
    });

    await logAuditAction({
      userId: session.userId,
      action: 'ADD_GOAL',
      entity: 'Goal',
      entityId: result.newGoal.id,
      description: `Mencatat gol pada menit ke-${minute} untuk pertandingan ${id}`,
    });

    return NextResponse.json(result, { status: 201 });
  } catch (error: any) {
    console.error('Record goal error:', error);
    return NextResponse.json({ error: 'Gagal mencatat gol.' }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await verifyAuthRequest(req);
  if (!session) {
    return NextResponse.json({ error: 'Akses ditolak.' }, { status: 401 });
  }

  const { id } = await params;
  const { searchParams } = new URL(req.url);
  const goalId = searchParams.get('goalId');

  if (!goalId) {
    return NextResponse.json({ error: 'ID Gol wajib diberikan.' }, { status: 400 });
  }

  try {
    const goal = await prisma.goal.findUnique({ where: { id: goalId } });
    if (!goal) {
      return NextResponse.json({ error: 'Gol tidak ditemukan.' }, { status: 404 });
    }

    const match = await prisma.match.findUnique({ where: { id } });
    if (!match) {
      return NextResponse.json({ error: 'Pertandingan tidak ditemukan.' }, { status: 404 });
    }

    await prisma.$transaction(async (tx) => {
      await tx.goal.delete({ where: { id: goalId } });

      const isHome = match.homeTeamId === goal.scoringTeamId;
      const newHomeScore = isHome ? Math.max(0, match.homeScore - 1) : match.homeScore;
      const newAwayScore = !isHome ? Math.max(0, match.awayScore - 1) : match.awayScore;

      await tx.match.update({
        where: { id },
        data: {
          homeScore: newHomeScore,
          awayScore: newAwayScore,
        },
      });
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json({ error: 'Gagal menghapus gol.' }, { status: 500 });
  }
}
