import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db/prisma';
import { verifyAuthRequest } from '@/lib/auth/session';

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const seasonId = searchParams.get('seasonId');
  const gameweekId = searchParams.get('gameweekId');

  try {
    const where: any = {};
    if (seasonId) where.seasonId = seasonId;

    if (gameweekId) {
      where.gameweekId = gameweekId;
    } else if (seasonId) {
      // Find active gameweek for season if gameweekId not explicitly provided
      const activeGw = await prisma.gameweek.findFirst({
        where: { seasonId, status: 'ACTIVE' },
      });
      if (activeGw) {
        where.gameweekId = activeGw.id;
      }
    }

    const teams = await prisma.team.findMany({
      where,
      orderBy: { createdAt: 'asc' },
      include: {
        gameweek: true,
        memberships: {
          include: {
            player: true,
          },
        },
      },
    });
    return NextResponse.json(teams);
  } catch (error) {
    return NextResponse.json({ error: 'Gagal mengambil data tim.' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  const session = await verifyAuthRequest(req);
  if (!session) {
    return NextResponse.json({ error: 'Akses ditolak. Silakan login sebagai administrator.' }, { status: 401 });
  }

  try {
    const { seasonId, gameweekId, name, shortName, color, logo } = await req.json();

    if (!seasonId || !name || !shortName) {
      return NextResponse.json({ error: 'Season, Nama Tim, dan Nama Singkat wajib diisi.' }, { status: 400 });
    }

    let targetGwId = gameweekId;
    if (!targetGwId) {
      const activeGw = await prisma.gameweek.findFirst({
        where: { seasonId, status: 'ACTIVE' },
      });
      if (activeGw) targetGwId = activeGw.id;
    }

    const existing = await prisma.team.findFirst({
      where: { seasonId, gameweekId: targetGwId, name: { equals: name } },
    });

    if (existing) {
      return NextResponse.json({ error: `Tim ${name} sudah terdaftar pada Gameweek ini.` }, { status: 400 });
    }

    const team = await prisma.team.create({
      data: {
        seasonId,
        gameweekId: targetGwId,
        name,
        shortName: shortName.toUpperCase(),
        color: color || '#E2F100',
        logo,
      },
    });

    return NextResponse.json(team, { status: 201 });
  } catch (error: any) {
    console.error('Create team error:', error);
    return NextResponse.json({ error: 'Gagal membuat tim.' }, { status: 500 });
  }
}

export async function PUT(req: NextRequest) {
  const session = await verifyAuthRequest(req);
  if (!session) {
    return NextResponse.json({ error: 'Akses ditolak.' }, { status: 401 });
  }

  try {
    const { id, name, shortName, color } = await req.json();

    if (!id || !name || !shortName) {
      return NextResponse.json({ error: 'ID, Nama Tim, dan Nama Singkat wajib diisi.' }, { status: 400 });
    }

    const updatedTeam = await prisma.team.update({
      where: { id },
      data: {
        name,
        shortName: shortName.toUpperCase(),
        color,
      },
    });

    return NextResponse.json(updatedTeam);
  } catch (error) {
    return NextResponse.json({ error: 'Gagal memperbarui data tim.' }, { status: 500 });
  }
}
