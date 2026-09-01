import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db/prisma';
import { verifyAuthRequest } from '@/lib/auth/session';
import { logAuditAction } from '@/lib/audit/logger';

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

  try {
    const where: any = {};
    if (seasonId) where.seasonId = seasonId;

    const todayStr = new Date().toISOString().split('T')[0];

    // Refresh statuses dynamically based on date
    const allGw = await prisma.gameweek.findMany({ where });

    for (const gw of allGw) {
      const gwDateStr = new Date(gw.date).toISOString().split('T')[0];
      let newStatus = gw.status;

      if (gwDateStr < todayStr && gw.status !== 'COMPLETED') {
        newStatus = 'COMPLETED';
      } else if (gwDateStr === todayStr && gw.status !== 'ACTIVE') {
        newStatus = 'ACTIVE';
      }

      if (newStatus !== gw.status) {
        await prisma.gameweek.update({
          where: { id: gw.id },
          data: { status: newStatus },
        });
      }
    }

    const gameweeks = await prisma.gameweek.findMany({
      where,
      orderBy: { date: 'asc' },
      include: {
        season: {
          include: {
            teams: true,
          },
        },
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
    const { seasonId, name, date, description, status, totalTeams } = await req.json();

    if (!seasonId || !name || !date) {
      return NextResponse.json({ error: 'Season, Nama Gameweek, dan Tanggal Pertandingan wajib diisi.' }, { status: 400 });
    }

    const season = await prisma.season.findUnique({ where: { id: seasonId } });
    if (!season) {
      return NextResponse.json({ error: 'Season Aktif tidak ditemukan.' }, { status: 400 });
    }

    const gwDate = new Date(date);
    const seasonStart = new Date(new Date(season.startDate).setHours(0, 0, 0, 0));
    const seasonEnd = new Date(new Date(season.endDate).setHours(23, 59, 59, 999));

    // Validate Gameweek date is within Season date range
    if (gwDate < seasonStart || gwDate > seasonEnd) {
      const startStr = seasonStart.toLocaleDateString('id-ID');
      const endStr = seasonEnd.toLocaleDateString('id-ID');
      return NextResponse.json(
        { error: `Tanggal Gameweek harus berada di antara Tanggal Mulai (${startStr}) dan Tanggal Selesai (${endStr}) Season yang aktif.` },
        { status: 400 }
      );
    }

    const startOfDay = new Date(new Date(date).setHours(0, 0, 0, 0));
    const endOfDay = new Date(new Date(date).setHours(23, 59, 59, 999));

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

    const todayStr = new Date().toISOString().split('T')[0];
    const inputDateStr = gwDate.toISOString().split('T')[0];

    let calculatedStatus = status || 'UPCOMING';
    if (inputDateStr < todayStr) {
      calculatedStatus = 'COMPLETED';
    } else if (inputDateStr === todayStr) {
      calculatedStatus = 'ACTIVE';
    }

    // Safely calculate unique max week number
    const maxGw = await prisma.gameweek.findFirst({
      where: { seasonId },
      orderBy: { number: 'desc' },
    });
    const number = (maxGw?.number || 0) + 1;

    // Only 1 ACTIVE gameweek allowed per season
    if (calculatedStatus === 'ACTIVE') {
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
        date: gwDate,
        description,
        status: calculatedStatus,
      },
    });

    // Auto-generate teams if totalTeams is provided
    if (totalTeams && Number(totalTeams) > 0) {
      const numTeams = Number(totalTeams);
      const existingTeams = await prisma.team.findMany({ where: { seasonId }, orderBy: { createdAt: 'asc' } });

      if (existingTeams.length < numTeams) {
        for (let i = existingTeams.length; i < numTeams; i++) {
          const preset = DEFAULT_TEAM_PRESETS[i % DEFAULT_TEAM_PRESETS.length];
          const teamName = i < DEFAULT_TEAM_PRESETS.length ? preset.name : `Team ${i + 1}`;
          const shortName = i < DEFAULT_TEAM_PRESETS.length ? preset.shortName : `T${i + 1}`;

          const exists = await prisma.team.findFirst({ where: { seasonId, name: teamName } });
          if (!exists) {
            await prisma.team.create({
              data: {
                seasonId,
                name: teamName,
                shortName,
                color: preset.color,
              },
            });
          }
        }
      }
    }

    await logAuditAction({
      userId: session.userId,
      action: 'CREATE',
      entity: 'Gameweek',
      entityId: newGameweek.id,
      description: `Membuat Gameweek baru: ${newGameweek.name} pada tanggal ${date}`,
    });

    return NextResponse.json(newGameweek, { status: 201 });
  } catch (error: any) {
    console.error('Create gameweek error:', error);
    return NextResponse.json({ error: error?.message || 'Gagal membuat gameweek.' }, { status: 500 });
  }
}

export async function PUT(req: NextRequest) {
  const session = await verifyAuthRequest(req);
  if (!session) {
    return NextResponse.json({ error: 'Akses ditolak.' }, { status: 401 });
  }

  try {
    const { id, name, date, description, status, seasonId, totalTeams } = await req.json();

    if (!id || !name) {
      return NextResponse.json({ error: 'ID dan Nama Gameweek wajib diisi.' }, { status: 400 });
    }

    const currentGw = await prisma.gameweek.findUnique({ where: { id } });
    if (!currentGw) {
      return NextResponse.json({ error: 'Gameweek tidak ditemukan.' }, { status: 404 });
    }

    const targetSeasonId = seasonId || currentGw.seasonId;

    if (date && targetSeasonId) {
      const season = await prisma.season.findUnique({ where: { id: targetSeasonId } });
      if (season) {
        const gwDate = new Date(date);
        const seasonStart = new Date(new Date(season.startDate).setHours(0, 0, 0, 0));
        const seasonEnd = new Date(new Date(season.endDate).setHours(23, 59, 59, 999));

        if (gwDate < seasonStart || gwDate > seasonEnd) {
          const startStr = seasonStart.toLocaleDateString('id-ID');
          const endStr = seasonEnd.toLocaleDateString('id-ID');
          return NextResponse.json(
            { error: `Tanggal Gameweek harus berada di antara Tanggal Mulai (${startStr}) dan Tanggal Selesai (${endStr}) Season yang aktif.` },
            { status: 400 }
          );
        }
      }

      const startOfDay = new Date(new Date(date).setHours(0, 0, 0, 0));
      const endOfDay = new Date(new Date(date).setHours(23, 59, 59, 999));

      const existingDate = await prisma.gameweek.findFirst({
        where: {
          id: { not: id },
          seasonId: targetSeasonId,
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

    // Adjust team count safely if totalTeams is modified
    if (targetSeasonId && totalTeams && Number(totalTeams) > 0) {
      const targetCount = Number(totalTeams);
      const existingTeams = await prisma.team.findMany({ where: { seasonId: targetSeasonId }, orderBy: { createdAt: 'asc' } });

      if (existingTeams.length > targetCount) {
        const teamsToRemove = existingTeams.slice(targetCount);
        for (const t of teamsToRemove) {
          try {
            await prisma.team.delete({ where: { id: t.id } });
          } catch (e) {
            console.warn(`Could not delete team ${t.name} due to active match bindings:`, e);
          }
        }
      } else if (existingTeams.length < targetCount) {
        for (let i = existingTeams.length; i < targetCount; i++) {
          const preset = DEFAULT_TEAM_PRESETS[i % DEFAULT_TEAM_PRESETS.length];
          const teamName = i < DEFAULT_TEAM_PRESETS.length ? preset.name : `Team ${i + 1}`;
          const shortName = i < DEFAULT_TEAM_PRESETS.length ? preset.shortName : `T${i + 1}`;

          const exists = await prisma.team.findFirst({ where: { seasonId: targetSeasonId, name: teamName } });
          if (!exists) {
            await prisma.team.create({
              data: {
                seasonId: targetSeasonId,
                name: teamName,
                shortName,
                color: preset.color,
              },
            });
          }
        }
      }
    }

    // Only 1 ACTIVE gameweek allowed
    if (status === 'ACTIVE') {
      await prisma.gameweek.updateMany({
        where: { id: { not: id }, seasonId: targetSeasonId, status: 'ACTIVE' },
        data: { status: 'COMPLETED' },
      });
    }

    const updatedGameweek = await prisma.gameweek.update({
      where: { id },
      data: {
        name,
        date: date ? new Date(date) : undefined,
        description,
        status: status || currentGw.status,
      },
    });

    await logAuditAction({
      userId: session.userId,
      action: 'UPDATE',
      entity: 'Gameweek',
      entityId: id,
      description: `Mengedit Gameweek: ${updatedGameweek.name} (Status: ${updatedGameweek.status})`,
    });

    return NextResponse.json(updatedGameweek);
  } catch (error: any) {
    console.error('Update gameweek error:', error);
    return NextResponse.json({ error: error?.message || 'Gagal memperbarui gameweek.' }, { status: 500 });
  }
}
