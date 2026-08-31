import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db/prisma';
import { verifyAuthRequest } from '@/lib/auth/session';

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const teamId = searchParams.get('teamId');

  try {
    const where: any = {};
    if (teamId) {
      where.memberships = {
        some: { teamId },
      };
    }

    const players = await prisma.player.findMany({
      where,
      orderBy: { name: 'asc' },
      include: {
        memberships: {
          include: { team: true },
        },
      },
    });
    return NextResponse.json(players);
  } catch (error) {
    return NextResponse.json({ error: 'Gagal mengambil data pemain.' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  const session = await verifyAuthRequest(req);
  if (!session) {
    return NextResponse.json({ error: 'Akses ditolak.' }, { status: 401 });
  }

  try {
    const { name, nickname, jerseyNumber, position, teamId, isGoalkeeper, photo } = await req.json();

    if (!name) {
      return NextResponse.json({ error: 'Nama Pemain wajib diisi.' }, { status: 400 });
    }

    const player = await prisma.player.create({
      data: {
        name,
        nickname: nickname || name.split(' ')[0],
        jerseyNumber: jerseyNumber ? Number(jerseyNumber) : null,
        position: position || 'MIDFIELDER',
        photo,
      },
    });

    if (teamId) {
      await prisma.teamMembership.create({
        data: {
          teamId,
          playerId: player.id,
          isGoalkeeper: !!isGoalkeeper,
        },
      });
    }

    return NextResponse.json(player, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: 'Gagal membuat pemain.' }, { status: 500 });
  }
}
