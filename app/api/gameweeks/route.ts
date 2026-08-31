import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db/prisma';
import { verifyAuthRequest } from '@/lib/auth/session';
import { logAuditAction } from '@/lib/audit/logger';

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const seasonId = searchParams.get('seasonId');

  try {
    const where: any = {};
    if (seasonId) where.seasonId = seasonId;

    const gameweeks = await prisma.gameweek.findMany({
      where,
      orderBy: { number: 'asc' },
      include: {
        season: true,
        matches: {
          include: {
            homeTeam: true,
            awayTeam: true,
            venue: true,
          },
        },
      },
    });
    return NextResponse.json(gameweeks);
  } catch (error) {
    return NextResponse.json({ error: 'Gagal mengambil data gameweek.' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  const session = await verifyAuthRequest(req);
  if (!session) {
    return NextResponse.json({ error: 'Akses ditolak.' }, { status: 401 });
  }

  try {
    const { seasonId, name, number, date, description, status } = await req.json();

    if (!seasonId || !name || !number || !date) {
      return NextResponse.json({ error: 'Season, Nama, Nomor Pekan, dan Tanggal wajib diisi.' }, { status: 400 });
    }

    // Only 1 ACTIVE gameweek allowed per season
    if (status === 'ACTIVE') {
      await prisma.gameweek.updateMany({
        where: { seasonId, status: 'ACTIVE' },
        data: { status: 'COMPLETED' },
      });
    }

    const newGameweek = await prisma.gameweek.create({
      data: {
        seasonId,
        name,
        number: Number(number),
        date: new Date(date),
        description,
        status: status || 'UPCOMING',
      },
    });

    await logAuditAction({
      userId: session.userId,
      action: 'CREATE',
      entity: 'Gameweek',
      entityId: newGameweek.id,
      description: `Membuat Gameweek baru: ${newGameweek.name} (${newGameweek.number})`,
    });

    return NextResponse.json(newGameweek, { status: 201 });
  } catch (error: any) {
    return NextResponse.json({ error: 'Gagal membuat gameweek.' }, { status: 500 });
  }
}

export async function PUT(req: NextRequest) {
  const session = await verifyAuthRequest(req);
  if (!session) {
    return NextResponse.json({ error: 'Akses ditolak.' }, { status: 401 });
  }

  try {
    const { id, name, number, date, description, status, seasonId } = await req.json();

    if (!id || !name) {
      return NextResponse.json({ error: 'ID dan Nama Gameweek wajib diisi.' }, { status: 400 });
    }

    // Only 1 ACTIVE gameweek allowed
    if (status === 'ACTIVE') {
      await prisma.gameweek.updateMany({
        where: { id: { not: id }, status: 'ACTIVE' },
        data: { status: 'COMPLETED' },
      });
    }

    const updatedGameweek = await prisma.gameweek.update({
      where: { id },
      data: {
        name,
        number: number ? Number(number) : undefined,
        date: date ? new Date(date) : undefined,
        description,
        status,
      },
    });

    await logAuditAction({
      userId: session.userId,
      action: 'UPDATE',
      entity: 'Gameweek',
      entityId: id,
      description: `Mengedit Gameweek: ${updatedGameweek.name}`,
    });

    return NextResponse.json(updatedGameweek);
  } catch (error) {
    return NextResponse.json({ error: 'Gagal memperbarui gameweek.' }, { status: 500 });
  }
}
