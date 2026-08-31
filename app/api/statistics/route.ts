import { NextRequest, NextResponse } from 'next/server';
import { calculateTeamStandings, calculatePlayerLeaderboards } from '@/lib/statistics/calculator';

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const seasonId = searchParams.get('seasonId') || undefined;
  const gameweekId = searchParams.get('gameweekId') || undefined;

  try {
    const standings = seasonId ? await calculateTeamStandings(seasonId, gameweekId) : [];
    const leaderboards = await calculatePlayerLeaderboards(seasonId, gameweekId);

    return NextResponse.json({
      standings,
      topScorers: leaderboards.topScorers,
      topAssists: leaderboards.topAssists,
    });
  } catch (error: any) {
    console.error('Get statistics error:', error);
    return NextResponse.json({ error: 'Gagal menghitung statistik.' }, { status: 500 });
  }
}
