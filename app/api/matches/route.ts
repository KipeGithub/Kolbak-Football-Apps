import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db/prisma';
import { verifyAuthRequest } from '@/lib/auth/session';
import { validateManualFixture } from '@/lib/fixture/round-robin';
import { logAuditAction } from '@/lib/audit/logger';

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const seasonId = searchParams.get('seasonId');
  const gameweekId = searchParams.get('gameweekId');
  const status = searchParams.get('status');

  try {
    const where: any = {};
    if (seasonId) where.seasonId = seasonId;
    if (gameweekId) where.gameweekId = gameweekId;
    if (status) where.status = status;

    const matches = await prisma.match.findMany({
      where,
      orderBy: { scheduledAt: 'asc' },
      include: {
        season: true,
        gameweek: true,
        homeTeam: true,
        awayTeam: true,
        venue: true,
        goals: {
          include: {
            scorer: true,
            assist: true,
            scoringTeam: true,
          },
          orderBy: { minute: 'asc' },
        },
        matchPlayers: {
          include: {
            player: true,
            team: true,
          },
        },
      },
    });
    return NextResponse.json(matches);
  } catch (error) {
    return NextResponse.json({ error: 'Gagal mengambil jadwal pertandingan.' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  const session = await verifyAuthRequest(req);
  if (!session) {
    return NextResponse.json({ error: 'Akses ditolak.' }, { status: 401 });
  }

  try {
    const { seasonId, gameweekId, homeTeamId, awayTeamId, venueId, scheduledAt } = await req.json();

    if (!seasonId || !gameweekId || !homeTeamId || !awayTeamId || !scheduledAt) {
      return NextResponse.json(
        { error: 'Season, Gameweek, Home Team, Away Team, dan Waktu Pertandingan wajib diisi.' },
        { status: 400 }
      );
    }

    // Get existing matches in gameweek for conflict check
    const existingMatches = await prisma.match.findMany({
      where: { gameweekId },
      select: { homeTeamId: true, awayTeamId: true, scheduledAt: true },
    });

    const validation = validateManualFixture(
      homeTeamId,
      awayTeamId,
      new Date(scheduledAt),
      existingMatches
    );

    if (!validation.valid) {
      return NextResponse.json({ error: validation.message }, { status: 400 });
    }

    const match = await prisma.match.create({
      data: {
        seasonId,
        gameweekId,
        homeTeamId,
        awayTeamId,
        venueId: venueId || null,
        scheduledAt: new Date(scheduledAt),
        status: 'SCHEDULED',
      },
    });

    await logAuditAction({
      userId: session.userId,
      action: 'CREATE_MATCH',
      entity: 'Match',
      entityId: match.id,
      description: `Membuat pertandingan manual: ${match.id}`,
    });

    return NextResponse.json(match, { status: 201 });
  } catch (error: any) {
    console.error('Create match error:', error);
    return NextResponse.json({ error: error?.message || 'Gagal membuat pertandingan.' }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  const session = await verifyAuthRequest(req);
  if (!session) {
    return NextResponse.json({ error: 'Akses ditolak.' }, { status: 401 });
  }

  const { searchParams } = new URL(req.url);
  const gameweekId = searchParams.get('gameweekId');
  const matchId = searchParams.get('id');

  try {
    if (gameweekId) {
      const matchesToClean = await prisma.match.findMany({
        where: { gameweekId },
        select: { id: true },
      });
      const matchIds = matchesToClean.map((m) => m.id);

      if (matchIds.length > 0) {
        await prisma.goal.deleteMany({ where: { matchId: { in: matchIds } } });
        await prisma.matchPlayer.deleteMany({ where: { matchId: { in: matchIds } } });
        await prisma.match.deleteMany({ where: { gameweekId } });
      }

      await logAuditAction({
        userId: session.userId,
        action: 'CLEAN_MATCHES',
        entity: 'Gameweek',
        entityId: gameweekId,
        description: `Membersihkan ${matchIds.length} pertandingan pada Gameweek ${gameweekId}`,
      });

      return NextResponse.json({ success: true, count: matchIds.length });
    }

    if (matchId) {
      await prisma.goal.deleteMany({ where: { matchId } });
      await prisma.matchPlayer.deleteMany({ where: { matchId } });
      await prisma.match.delete({ where: { id: matchId } });
      return NextResponse.json({ success: true });
    }

    return NextResponse.json({ error: 'ID Match atau Gameweek wajib diisi.' }, { status: 400 });
  } catch (error: any) {
    console.error('Delete match error:', error);
    return NextResponse.json({ error: 'Gagal membersihkan pertandingan.' }, { status: 500 });
  }
}
