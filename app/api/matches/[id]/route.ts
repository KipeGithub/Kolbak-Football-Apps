import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db/prisma';
import { verifyAuthRequest } from '@/lib/auth/session';

export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const match = await prisma.match.findUnique({
      where: { id },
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

    if (!match) {
      return NextResponse.json({ error: 'Pertandingan tidak ditemukan.' }, { status: 404 });
    }

    return NextResponse.json(match);
  } catch (error) {
    return NextResponse.json({ error: 'Gagal mengambil detail pertandingan.' }, { status: 500 });
  }
}

export async function PUT(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await verifyAuthRequest(req);
  if (!session) {
    return NextResponse.json({ error: 'Akses ditolak.' }, { status: 401 });
  }

  try {
    const { id } = await params;
    const body = await req.json();
    const { status, lineup } = body;

    const match = await prisma.match.findUnique({ where: { id } });
    if (!match) {
      return NextResponse.json({ error: 'Pertandingan tidak ditemukan.' }, { status: 404 });
    }

    const updateData: any = {};
    if (status) {
      updateData.status = status;
      if (status === 'LIVE' && !match.startedAt) {
        updateData.startedAt = new Date();
      }
    }

    const updatedMatch = await prisma.match.update({
      where: { id },
      data: updateData,
    });

    // Save Lineup if provided
    if (lineup && Array.isArray(lineup)) {
      await prisma.matchPlayer.deleteMany({ where: { matchId: id } });

      for (const item of lineup) {
        await prisma.matchPlayer.create({
          data: {
            matchId: id,
            playerId: item.playerId,
            teamId: item.teamId,
            originalTeamId: item.originalTeamId || item.teamId,
            isLoanPlayer: !!item.isLoanPlayer,
            position: item.position || 'MIDFIELDER',
          },
        });
      }
    }

    return NextResponse.json(updatedMatch);
  } catch (error: any) {
    return NextResponse.json({ error: 'Gagal memperbarui pertandingan.' }, { status: 500 });
  }
}
