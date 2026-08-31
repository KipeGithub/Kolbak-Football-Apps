export interface FixturePairing {
  homeTeamId: string;
  awayTeamId: string;
  roundNumber: number;
}

export function generateRoundRobinFixtures(teamIds: string[]): FixturePairing[] {
  if (teamIds.length < 2) return [];

  const teams = [...teamIds];
  const isOdd = teams.length % 2 !== 0;

  if (isOdd) {
    teams.push("BYE"); // Placeholder for odd number of teams
  }

  const totalTeams = teams.length;
  const numRounds = totalTeams - 1;
  const matchesPerRound = totalTeams / 2;
  const fixtures: FixturePairing[] = [];

  const teamList = [...teams];

  for (let round = 0; round < numRounds; round++) {
    for (let match = 0; match < matchesPerRound; match++) {
      const home = teamList[match];
      const away = teamList[totalTeams - 1 - match];

      if (home !== "BYE" && away !== "BYE") {
        // Alternate home/away for balance
        if (round % 2 === 0) {
          fixtures.push({ homeTeamId: home, awayTeamId: away, roundNumber: round + 1 });
        } else {
          fixtures.push({ homeTeamId: away, awayTeamId: home, roundNumber: round + 1 });
        }
      }
    }

    // Rotate teams keeping index 0 fixed
    const last = teamList.pop();
    if (last) {
      teamList.splice(1, 0, last);
    }
  }

  return fixtures;
}

export function validateManualFixture(
  homeTeamId: string,
  awayTeamId: string,
  scheduledAt: Date,
  existingMatches: Array<{ homeTeamId: string; awayTeamId: string; scheduledAt: Date }>
): { valid: boolean; message?: string } {
  if (homeTeamId === awayTeamId) {
    return { valid: false, message: "Tim Kandang (Home) dan Tim Tandang (Away) tidak boleh sama." };
  }

  const isDuplicateMatchup = existingMatches.some(
    (m) =>
      (m.homeTeamId === homeTeamId && m.awayTeamId === awayTeamId) ||
      (m.homeTeamId === awayTeamId && m.awayTeamId === homeTeamId)
  );

  if (isDuplicateMatchup) {
    return { valid: false, message: "Pertandingan antara kedua tim ini sudah terdaftar pada Gameweek ini." };
  }

  const timeBufferMs = 45 * 60 * 1000; // 45 minutes match buffer
  const hasTimeConflict = existingMatches.some((m) => {
    const existingTime = new Date(m.scheduledAt).getTime();
    const newTime = scheduledAt.getTime();
    const timeDiff = Math.abs(existingTime - newTime);

    if (timeDiff < timeBufferMs) {
      return (
        m.homeTeamId === homeTeamId ||
        m.awayTeamId === homeTeamId ||
        m.homeTeamId === awayTeamId ||
        m.awayTeamId === awayTeamId
      );
    }
    return false;
  });

  if (hasTimeConflict) {
    return { valid: false, message: "Salah satu tim sudah memiliki jadwal pertandingan pada slot waktu yang sama." };
  }

  return { valid: true };
}
