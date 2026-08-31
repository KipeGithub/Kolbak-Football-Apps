import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db/prisma';
import { verifyAuthRequest } from '@/lib/auth/session';

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const seasonId = searchParams.get('seasonId');

  try {
    const where: any = {};
    if (seasonId) where.seasonId = seasonId;

    const teams = await prisma.team.findMany({
      where,
      orderBy: { name: 'asc' },
      include: {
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
    return NextResponse.json({ error: 'Akses ditolak.' }, { status: 401 });
  }

  try {
    const { seasonId, name, shortName, color, logo } = await req.json();

    if (!seasonId || !name || !shortName) {
      return NextResponse.json({ error: 'Season, Nama Tim, dan Nama Singkat wajib diisi.' }, { status: 400 });
    }

    const existing = await prisma.team.findFirst({
      where: { seasonId, name },
    });

    if (existing) {
      return NextResponse.json({ error: `Tim ${name} sudah terdaftar pada Season ini.` }, { status: 400 });
    }

    const team = await prisma.team.create({
      data: {
        seasonId,
        name,
        shortName,
        color: color || '#E2F100',
        logo,
      },
    });

    return NextResponse.json(team, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: 'Gagal membuat tim.' }, { status: 500 });
  }
}
