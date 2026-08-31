import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db/prisma';
import { verifyAuthRequest } from '@/lib/auth/session';
import { generateRoundRobinFixtures } from '@/lib/fixture/round-robin';
import { logAuditAction } from '@/lib/audit/logger';

export async function POST(req: NextRequest) {
  const session = await verifyAuthRequest(req);
  if (!session) {
    return NextResponse.json({ error: 'Akses ditolak.' }, { status: 401 });
  }

  try {
    const { seasonId, gameweekId, venueId, teamIds, scheduledStartDate } = await req.json();

    if (!seasonId || !gameweekId || !teamIds || !Array.isArray(teamIds) || teamIds.length < 2) {
      return NextResponse.json(
        { error: 'Season, Gameweek, dan minimal 2 Tim terdaftar wajib dipilih.' },
        { status: 400 }
      );
    }

    const pairings = generateRoundRobinFixtures(teamIds);

    const gameweek = await prisma.gameweek.findUnique({ where: { id: gameweekId } });
    const baseDate = scheduledStartDate ? new Date(scheduledStartDate) : (gameweek?.date || new Date());

    const createdMatches = [];
    let matchTime = new Date(baseDate);

    for (let i = 0; i < pairings.length; i++) {
      const pairing = pairings[i];

      // Add 45 minutes between consecutive matches
      const scheduledAt = new Date(matchTime.getTime() + i * 45 * 60 * 1000);

      const match = await prisma.match.create({
        data: {
          seasonId,
          gameweekId,
          homeTeamId: pairing.homeTeamId,
          awayTeamId: pairing.awayTeamId,
          venueId: venueId || null,
          scheduledAt,
          status: 'SCHEDULED',
        },
      });
      createdMatches.push(match);
    }

    await logAuditAction({
      userId: session.userId,
      action: 'GENERATE_FIXTURES',
      entity: 'Gameweek',
      entityId: gameweekId,
      description: `Otomatis generate ${createdMatches.length} pertandingan round-robin untuk Gameweek ${gameweek?.name}`,
    });

    return NextResponse.json({ success: true, count: createdMatches.length, matches: createdMatches });
  } catch (error: any) {
    console.error('Fixture generation error:', error);
    return NextResponse.json({ error: 'Gagal membuat jadwal otomatis.' }, { status: 500 });
  }
}
