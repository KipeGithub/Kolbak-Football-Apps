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
  const teamsWhere: any = { seasonId };
  if (gameweekId) {
    teamsWhere.gameweekId = gameweekId;
  }

  const teams = await prisma.team.findMany({
    where: teamsWhere,
  });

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

  const standingsList = Array.from(standingsMap.values());

  standingsList.forEach((t) => {
    t.goalDifference = t.goalsFor - t.goalsAgainst;
  });

  standingsList.sort((a, b) => {
    if (b.points !== a.points) return b.points - a.points;
    if (b.goalDifference !== a.goalDifference) return b.goalDifference - a.goalDifference;
    if (b.goalsFor !== a.goalsFor) return b.goalsFor - a.goalsFor;
    return a.teamName.localeCompare(b.teamName);
  });

  return standingsList;
}

export async function calculatePlayerLeaderboards(
  seasonId?: string,
  gameweekId?: string
): Promise<{ topScorers: PlayerStat[]; topAssists: PlayerStat[] }> {
  const goalWhere: any = {};
  if (seasonId || gameweekId) {
    goalWhere.match = {};
    if (seasonId) goalWhere.match.seasonId = seasonId;
    if (gameweekId) goalWhere.match.gameweekId = gameweekId;
  }

  const goals = await prisma.goal.findMany({
    where: goalWhere,
    include: {
      scorer: {
        include: {
          memberships: {
            include: { team: true },
          },
        },
      },
      assist: {
        include: {
          memberships: {
            include: { team: true },
          },
        },
      },
    },
  });

  const playerStatsMap: Map<string, PlayerStat> = new Map();

  const getOrCreatePlayerStat = (player: any): PlayerStat => {
    if (!playerStatsMap.has(player.id)) {
      const primaryMembership = player.memberships && player.memberships.length > 0 ? player.memberships[0] : null;
      playerStatsMap.set(player.id, {
        playerId: player.id,
        name: player.name,
        nickname: player.nickname,
        jerseyNumber: player.jerseyNumber,
        position: player.position,
        photo: player.photo,
        mainTeamName: primaryMembership?.team?.name || null,
        mainTeamColor: primaryMembership?.team?.color || null,
        matchesPlayed: 0,
        goals: 0,
        assists: 0,
        goalsPerMatch: 0,
        assistsPerMatch: 0,
      });
    }
    return playerStatsMap.get(player.id)!;
  };

  goals.forEach((g) => {
    if (g.scorer) {
      const stat = getOrCreatePlayerStat(g.scorer);
      stat.goals += 1;
    }

    if (g.assist) {
      const stat = getOrCreatePlayerStat(g.assist);
      stat.assists += 1;
    }
  });

  const allStats = Array.from(playerStatsMap.values());

  const topScorers = [...allStats]
    .filter((p) => p.goals > 0)
    .sort((a, b) => b.goals - a.goals || a.name.localeCompare(b.name));

  const topAssists = [...allStats]
    .filter((p) => p.assists > 0)
    .sort((a, b) => b.assists - a.assists || a.name.localeCompare(b.name));

  return { topScorers, topAssists };
}
