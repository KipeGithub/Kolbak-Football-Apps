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
    const body = await req.json();
    const { playerId, name, teamId } = body;

    if (!teamId) {
      return NextResponse.json({ error: 'Tim tujuan wajib diisi.' }, { status: 400 });
    }

    // Case 1: Assigning existing player from database
    if (playerId) {
      const existingMembership = await prisma.teamMembership.findUnique({
        where: {
          teamId_playerId: {
            teamId,
            playerId,
          },
        },
      });

      if (existingMembership) {
        return NextResponse.json(
          { error: 'Pemain ini sudah terdaftar di tim ini.' },
          { status: 400 }
        );
      }

      const membership = await prisma.teamMembership.create({
        data: {
          teamId,
          playerId,
        },
      });

      return NextResponse.json(membership, { status: 201 });
    }

    // Case 2: Creating new player
    if (!name || !name.trim()) {
      return NextResponse.json({ error: 'Nama Pemain wajib diisi.' }, { status: 400 });
    }

    const player = await prisma.player.create({
      data: {
        name: name.trim(),
        nickname: name.trim().split(' ')[0],
      },
    });

    await prisma.teamMembership.create({
      data: {
        teamId,
        playerId: player.id,
      },
    });

    return NextResponse.json(player, { status: 201 });
  } catch (error: any) {
    console.error('Create player error:', error);
    return NextResponse.json({ error: error?.message || 'Gagal menambahkan pemain.' }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  const session = await verifyAuthRequest(req);
  if (!session) {
    return NextResponse.json({ error: 'Akses ditolak.' }, { status: 401 });
  }

  const { searchParams } = new URL(req.url);
  const membershipId = searchParams.get('membershipId');
  const teamId = searchParams.get('teamId');
  const playerId = searchParams.get('playerId');

  try {
    if (membershipId) {
      await prisma.teamMembership.delete({
        where: { id: membershipId },
      });
      return NextResponse.json({ success: true });
    }

    if (teamId && playerId) {
      await prisma.teamMembership.deleteMany({
        where: { teamId, playerId },
      });
      return NextResponse.json({ success: true });
    }

    return NextResponse.json({ error: 'ID keanggotaan pemain wajib diisi.' }, { status: 400 });
  } catch (error) {
    return NextResponse.json({ error: 'Gagal menghapus pemain dari tim.' }, { status: 500 });
  }
}
