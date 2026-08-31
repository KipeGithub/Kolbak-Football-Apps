import { prisma } from '@/lib/db/prisma';

export interface TeamStanding {
  teamId: string;
  teamName: string;
  shortName: string;
  color: string;
  logo: string | null;
  played: number;
  won: number;
  draw: number;
  lost: number;
  goalsFor: number;
  goalsAgainst: number;
  goalDifference: number;
  points: number;
  form: Array<'W' | 'D' | 'L'>;
}

export interface PlayerStat {
  playerId: string;
  name: string;
  nickname: string | null;
  jerseyNumber: number | null;
  position: string;
  photo: string | null;
  mainTeamName: string | null;
  mainTeamColor: string | null;
  matchesPlayed: number;
  goals: number;
  assists: number;
  goalsPerMatch: number;
  assistsPerMatch: number;
}

export async function calculateTeamStandings(
  seasonId: string,
  gameweekId?: string
): Promise<TeamStanding[]> {
  // Fetch teams for the season
  const teams = await prisma.team.findMany({
    where: { seasonId },
  });

  // Fetch finished matches for the season (optionally filtered by gameweek)
  const matchesWhere: any = {
    seasonId,
    status: 'FINISHED',
  };
  if (gameweekId) {
    matchesWhere.gameweekId = gameweekId;
  }

  const finishedMatches = await prisma.match.findMany({
    where: matchesWhere,
    orderBy: { scheduledAt: 'asc' },
  });

  const standingsMap: Map<string, TeamStanding> = new Map();

  teams.forEach((t) => {
    standingsMap.set(t.id, {
      teamId: t.id,
      teamName: t.name,
      shortName: t.shortName,
      color: t.color,
      logo: t.logo,
      played: 0,
      won: 0,
      draw: 0,
      lost: 0,
      goalsFor: 0,
      goalsAgainst: 0,
      goalDifference: 0,
      points: 0,
      form: [],
    });
  });

  finishedMatches.forEach((m) => {
    const home = standingsMap.get(m.homeTeamId);
    const away = standingsMap.get(m.awayTeamId);

    if (home) {
      home.played += 1;
      home.goalsFor += m.homeScore;
      home.goalsAgainst += m.awayScore;
    }

    if (away) {
      away.played += 1;
      away.goalsFor += m.awayScore;
      away.goalsAgainst += m.homeScore;
    }

    if (m.homeScore > m.awayScore) {
      if (home) {
        home.won += 1;
        home.points += 3;
        home.form.push('W');
      }
      if (away) {
        away.lost += 1;
        away.form.push('L');
      }
    } else if (m.homeScore < m.awayScore) {
      if (away) {
        away.won += 1;
        away.points += 3;
        away.form.push('W');
      }
      if (home) {
        home.lost += 1;
        home.form.push('L');
      }
    } else {
      if (home) {
        home.draw += 1;
        home.points += 1;
        home.form.push('D');
      }
      if (away) {
        away.draw += 1;
        away.points += 1;
        away.form.push('D');
      }
    }
  });

  const standings = Array.from(standingsMap.values()).map((s) => ({
    ...s,
    goalDifference: s.goalsFor - s.goalsAgainst,
    form: s.form.slice(-5), // Last 5 matches
  }));

  // Sort standings: Points desc -> GD desc -> GF desc -> Name asc
  standings.sort((a, b) => {
    if (b.points !== a.points) return b.points - a.points;
    if (b.goalDifference !== a.goalDifference) return b.goalDifference - a.goalDifference;
    if (b.goalsFor !== a.goalsFor) return b.goalsFor - a.goalsFor;
    return a.teamName.localeCompare(b.teamName);
  });

  return standings;
}

export async function calculatePlayerLeaderboards(
  seasonId?: string,
  gameweekId?: string
): Promise<{ topScorers: PlayerStat[]; topAssists: PlayerStat[] }> {
  // Build match query filter if season/gameweek provided
  const matchFilter: any = {};
  if (seasonId) matchFilter.seasonId = seasonId;
  if (gameweekId) matchFilter.gameweekId = gameweekId;

  // Get all players with primary membership info
  const players = await prisma.player.findMany({
    include: {
      memberships: {
        include: { team: true },
        take: 1,
      },
      matchPlayers: {
        where: Object.keys(matchFilter).length > 0 ? { match: matchFilter } : undefined,
      },
      goals: {
        where: Object.keys(matchFilter).length > 0 ? { match: matchFilter } : undefined,
      },
      assists: {
        where: Object.keys(matchFilter).length > 0 ? { match: matchFilter } : undefined,
      },
    },
  });

  const stats: PlayerStat[] = players.map((p) => {
    const mainMembership = p.memberships[0];
    const matchesPlayed = p.matchPlayers.length;
    const goalsCount = p.goals.filter((g) => !g.isOwnGoal).length;
    const assistsCount = p.assists.length;

    return {
      playerId: p.id,
      name: p.name,
      nickname: p.nickname,
      jerseyNumber: p.jerseyNumber,
      position: p.position,
      photo: p.photo,
      mainTeamName: mainMembership?.team?.name || null,
      mainTeamColor: mainMembership?.team?.color || null,
      matchesPlayed,
      goals: goalsCount,
      assists: assistsCount,
      goalsPerMatch: matchesPlayed > 0 ? Number((goalsCount / matchesPlayed).toFixed(2)) : 0,
      assistsPerMatch: matchesPlayed > 0 ? Number((assistsCount / matchesPlayed).toFixed(2)) : 0,
    };
  });

  const topScorers = [...stats]
    .filter((s) => s.goals > 0)
    .sort((a, b) => b.goals - a.goals || a.matchesPlayed - b.matchesPlayed);

  const topAssists = [...stats]
    .filter((s) => s.assists > 0)
    .sort((a, b) => b.assists - a.assists || a.matchesPlayed - b.matchesPlayed);

  return { topScorers, topAssists };
}
