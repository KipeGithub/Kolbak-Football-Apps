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
    const { seasonId, gameweekId, venueId, teamIds, bookingStartTime, bookingEndTime } = await req.json();

    if (!seasonId || !gameweekId || !teamIds || !Array.isArray(teamIds) || teamIds.length < 2) {
      return NextResponse.json(
        { error: 'Season, Gameweek, dan minimal 2 Tim terdaftar wajib dipilih.' },
        { status: 400 }
      );
    }

    const gameweek = await prisma.gameweek.findUnique({ where: { id: gameweekId } });
    if (!gameweek) {
      return NextResponse.json({ error: 'Gameweek tidak ditemukan.' }, { status: 400 });
    }

    const pairings = generateRoundRobinFixtures(teamIds);
    if (pairings.length === 0) {
      return NextResponse.json({ error: 'Tidak ada pertandingan yang dapat dibuat.' }, { status: 400 });
    }

    // Combine Gameweek Date with Booking Start & End Hours
    const gwDateStr = new Date(gameweek.date).toISOString().split('T')[0];
    const startTimeStr = bookingStartTime || '19:00';
    const endTimeStr = bookingEndTime || '21:00';

    const startDateTime = new Date(`${gwDateStr}T${startTimeStr}:00`);
    const endDateTime = new Date(`${gwDateStr}T${endTimeStr}:00`);

    const totalBookingMs = Math.max(30 * 60 * 1000, endDateTime.getTime() - startDateTime.getTime());
    const matchIntervalMs = totalBookingMs / pairings.length;

    // Delete existing scheduled matches for this gameweek before re-generating
    await prisma.match.deleteMany({
      where: { gameweekId, status: 'SCHEDULED' },
    });

    const createdMatches = [];

    for (let i = 0; i < pairings.length; i++) {
      const pairing = pairings[i];
      const scheduledAt = new Date(startDateTime.getTime() + i * matchIntervalMs);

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
      description: `Otomatis generate ${createdMatches.length} pertandingan round-robin dari ${startTimeStr} s/d ${endTimeStr}`,
    });

    return NextResponse.json({ success: true, count: createdMatches.length, matches: createdMatches });
  } catch (error: any) {
    console.error('Fixture generation error:', error);
    return NextResponse.json({ error: 'Gagal membuat jadwal otomatis.' }, { status: 500 });
  }
}
