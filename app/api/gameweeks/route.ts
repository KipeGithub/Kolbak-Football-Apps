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
      orderBy: { date: 'asc' },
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
    const { seasonId, name, date, description, status } = await req.json();

    if (!seasonId || !name || !date) {
      return NextResponse.json({ error: 'Season, Nama Gameweek, dan Tanggal Pertandingan wajib diisi.' }, { status: 400 });
    }

    const inputDate = new Date(date);
    const startOfDay = new Date(inputDate.setHours(0, 0, 0, 0));
    const endOfDay = new Date(inputDate.setHours(23, 59, 59, 999));

    // Duplicate Date Check
    const existingDate = await prisma.gameweek.findFirst({
      where: {
        seasonId,
        date: {
          gte: startOfDay,
          lte: endOfDay,
        },
      },
    });

    if (existingDate) {
      return NextResponse.json({ error: 'Gameweek pada tanggal ini sudah pernah didaftarkan.' }, { status: 400 });
    }

    // Auto calculate week number
    const count = await prisma.gameweek.count({ where: { seasonId } });
    const number = count + 1;

    // Only 1 ACTIVE gameweek allowed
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
        number,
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
      description: `Membuat Gameweek baru: ${newGameweek.name}`,
    });

    return NextResponse.json(newGameweek, { status: 201 });
  } catch (error: any) {
    console.error('Create gameweek error:', error);
    return NextResponse.json({ error: 'Gagal membuat gameweek.' }, { status: 500 });
  }
}

export async function PUT(req: NextRequest) {
  const session = await verifyAuthRequest(req);
  if (!session) {
    return NextResponse.json({ error: 'Akses ditolak.' }, { status: 401 });
  }

  try {
    const { id, name, date, description, status, seasonId } = await req.json();

    if (!id || !name) {
      return NextResponse.json({ error: 'ID dan Nama Gameweek wajib diisi.' }, { status: 400 });
    }

    if (date) {
      const inputDate = new Date(date);
      const startOfDay = new Date(new Date(date).setHours(0, 0, 0, 0));
      const endOfDay = new Date(new Date(date).setHours(23, 59, 59, 999));

      const existingDate = await prisma.gameweek.findFirst({
        where: {
          id: { not: id },
          seasonId,
          date: {
            gte: startOfDay,
            lte: endOfDay,
          },
        },
      });

      if (existingDate) {
        return NextResponse.json({ error: 'Gameweek pada tanggal ini sudah pernah didaftarkan.' }, { status: 400 });
      }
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
