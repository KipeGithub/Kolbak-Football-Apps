import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db/prisma';
import { verifyAuthRequest } from '@/lib/auth/session';
import { logAuditAction } from '@/lib/audit/logger';

export async function GET() {
  try {
    const seasons = await prisma.season.findMany({
      orderBy: { createdAt: 'desc' },
      include: {
        gameweeks: true,
        teams: true,
      },
    });
    return NextResponse.json(seasons);
  } catch (error) {
    return NextResponse.json({ error: 'Gagal mengambil data season.' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  const session = await verifyAuthRequest(req);
  if (!session) {
    return NextResponse.json({ error: 'Akses ditolak.' }, { status: 401 });
  }

  try {
    const { name, description, startDate, endDate, status } = await req.json();

    if (!name || !startDate || !endDate) {
      return NextResponse.json({ error: 'Nama, Tanggal Mulai, dan Tanggal Selesai wajib diisi.' }, { status: 400 });
    }

    // Only 1 ACTIVE season allowed
    if (status === 'ACTIVE') {
      await prisma.season.updateMany({
        where: { status: 'ACTIVE' },
        data: { status: 'ARCHIVED' },
      });
    }

    const newSeason = await prisma.season.create({
      data: {
        name,
        description,
        startDate: new Date(startDate),
        endDate: new Date(endDate),
        status: status || 'DRAFT',
      },
    });

    await logAuditAction({
      userId: session.userId,
      action: 'CREATE',
      entity: 'Season',
      entityId: newSeason.id,
      description: `Membuat Season baru: ${newSeason.name}`,
    });

    return NextResponse.json(newSeason, { status: 201 });
  } catch (error: any) {
    return NextResponse.json({ error: 'Gagal membuat season.' }, { status: 500 });
  }
}

export async function PUT(req: NextRequest) {
  const session = await verifyAuthRequest(req);
  if (!session) {
    return NextResponse.json({ error: 'Akses ditolak.' }, { status: 401 });
  }

  try {
    const { id, name, description, startDate, endDate, status } = await req.json();

    if (!id || !name) {
      return NextResponse.json({ error: 'ID dan Nama Season wajib diisi.' }, { status: 400 });
    }

    // Only 1 ACTIVE season allowed
    if (status === 'ACTIVE') {
      await prisma.season.updateMany({
        where: { id: { not: id }, status: 'ACTIVE' },
        data: { status: 'ARCHIVED' },
      });
    }

    const updatedSeason = await prisma.season.update({
      where: { id },
      data: {
        name,
        description,
        startDate: startDate ? new Date(startDate) : undefined,
        endDate: endDate ? new Date(endDate) : undefined,
        status,
      },
    });

    await logAuditAction({
      userId: session.userId,
      action: 'UPDATE',
      entity: 'Season',
      entityId: id,
      description: `Mengedit Season: ${updatedSeason.name}`,
    });

    return NextResponse.json(updatedSeason);
  } catch (error) {
    return NextResponse.json({ error: 'Gagal memperbarui season.' }, { status: 500 });
  }
}
