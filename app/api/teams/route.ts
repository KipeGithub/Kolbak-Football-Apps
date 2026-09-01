import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db/prisma';
import { verifyAuthRequest } from '@/lib/auth/session';

const DEFAULT_TEAM_PRESETS = [
  { name: 'Team Merah', shortName: 'MRH', color: '#EF4444' },
  { name: 'Team Hitam', shortName: 'HTM', color: '#18181B' },
  { name: 'Team Biru', shortName: 'BRU', color: '#3B82F6' },
  { name: 'Team Putih', shortName: 'PTH', color: '#F4F4F5' },
  { name: 'Team Hijau', shortName: 'HJU', color: '#10B981' },
  { name: 'Team Kuning', shortName: 'KNG', color: '#E2F100' },
  { name: 'Team Oranye', shortName: 'ONY', color: '#F97316' },
  { name: 'Team Ungu', shortName: 'UNG', color: '#8B5CF6' },
  { name: 'Team Pink', shortName: 'PNK', color: '#EC4899' },
  { name: 'Team Abu', shortName: 'ABU', color: '#6B7280' },
];

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const seasonId = searchParams.get('seasonId');
  const gameweekId = searchParams.get('gameweekId');

  try {
    const where: any = {};
    if (gameweekId) {
      where.gameweekId = gameweekId;
    } else if (seasonId) {
      where.seasonId = seasonId;
    }

    let teams = await prisma.team.findMany({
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

    // Auto-generate initial 4 teams for active gameweek if gameweekId has no teams yet
    if (gameweekId && teams.length === 0 && seasonId) {
      for (let i = 0; i < 4; i++) {
        const preset = DEFAULT_TEAM_PRESETS[i];
        await prisma.team.create({
          data: {
            seasonId,
            gameweekId,
            name: preset.name,
            shortName: preset.shortName,
            color: preset.color,
          },
        });
      }

      teams = await prisma.team.findMany({
        where: { gameweekId },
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
    }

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
