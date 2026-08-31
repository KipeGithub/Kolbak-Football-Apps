import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('Starting seed process...');

  // Clean old data
  await prisma.auditLog.deleteMany();
  await prisma.goal.deleteMany();
  await prisma.matchPlayer.deleteMany();
  await prisma.match.deleteMany();
  await prisma.teamMembership.deleteMany();
  await prisma.player.deleteMany();
  await prisma.team.deleteMany();
  await prisma.venue.deleteMany();
  await prisma.gameweek.deleteMany();
  await prisma.season.deleteMany();
  await prisma.user.deleteMany();
  await prisma.attendanceSetting.deleteMany();

  // 1. Create Admin User
  const passwordHash = await bcrypt.hash('admin123', 10);
  const admin = await prisma.user.create({
    data: {
      username: 'admin',
      email: 'admin@kolbakapps.com',
      passwordHash: passwordHash,
      name: 'Super Administrator',
      role: 'SUPER_ADMIN',
    },
  });
  console.log('Admin user created:', admin.username);

  // 2. Create Attendance Setting
  await prisma.attendanceSetting.create({
    data: {
      googleFormUrl: 'https://forms.gle/sampleKolbakAbsensi2026',
      description: 'Formulir Absensi Pertandingan KOLBAK Season 2026',
      isActive: true,
    },
  });
  console.log('Attendance setting created');

  // 3. Create Season
  const season = await prisma.season.create({
    data: {
      name: 'KOLBAK Season 2026',
      description: 'Kompetisi Mini Soccer Rutin Komunitas KOLBAK Sports Club 2026',
      startDate: new Date('2026-08-01T00:00:00Z'),
      endDate: new Date('2026-12-31T23:59:59Z'),
      status: 'ACTIVE',
    },
  });
  console.log('Season created:', season.name);

  // 4. Create Venue
  const venue = await prisma.venue.create({
    data: {
      name: 'KOLBAK Arena Mini Soccer',
      address: 'Jl. Sukabirus No. 88, Dayeuhkolot, Bandung, Jawa Barat',
      latitude: -6.9745,
      longitude: 107.6322,
      googleMapsUrl: 'https://maps.google.com/?q=-6.9745,107.6322',
    },
  });
  console.log('Venue created:', venue.name);

  // 5. Create Teams
  const teamMerah = await prisma.team.create({
    data: {
      seasonId: season.id,
      name: 'Team Merah',
      shortName: 'MRH',
      color: '#EF4444',
    },
  });

  const teamHitam = await prisma.team.create({
    data: {
      seasonId: season.id,
      name: 'Team Hitam',
      shortName: 'HTM',
      color: '#27272A',
    },
  });

  const teamBiru = await prisma.team.create({
    data: {
      seasonId: season.id,
      name: 'Team Biru',
      shortName: 'BRU',
      color: '#3B82F6',
    },
  });

  const teamPutih = await prisma.team.create({
    data: {
      seasonId: season.id,
      name: 'Team Putih',
      shortName: 'PTH',
      color: '#F4F4F5',
    },
  });

  console.log('4 Teams created');

  // 6. Create Players
  const playersData = [
    { name: 'Budi Santoso', nickname: 'Budi', jerseyNumber: 10, position: 'FORWARD' },
    { name: 'Andi Wijaya', nickname: 'Andi', jerseyNumber: 7, position: 'MIDFIELDER' },
    { name: 'Candra Pratama', nickname: 'Candra', jerseyNumber: 8, position: 'MIDFIELDER' },
    { name: 'Deni Kurniawan', nickname: 'Deni', jerseyNumber: 11, position: 'FORWARD' },
    { name: 'Eko Prasetyo', nickname: 'Eko', jerseyNumber: 1, position: 'GOALKEEPER' },
    { name: 'Fajar Nugraha', nickname: 'Fajar', jerseyNumber: 4, position: 'DEFENDER' },
    { name: 'Gilang Ramadhan', nickname: 'Gilang', jerseyNumber: 5, position: 'DEFENDER' },
    { name: 'Hendi Suherman', nickname: 'Hendi', jerseyNumber: 12, position: 'GOALKEEPER' },
    { name: 'Iwan Setiawan', nickname: 'Iwan', jerseyNumber: 9, position: 'FORWARD' },
    { name: 'Joko Widodo', nickname: 'Joko', jerseyNumber: 2, position: 'DEFENDER' },
    { name: 'Kevin Sanjaya', nickname: 'Kevin', jerseyNumber: 6, position: 'MIDFIELDER' },
    { name: 'Lukman Hakim', nickname: 'Lukman', jerseyNumber: 3, position: 'DEFENDER' },
  ];

  const players: Record<string, any> = {};
  for (const p of playersData) {
    const created = await prisma.player.create({ data: p });
    players[p.nickname] = created;
  }
  console.log('12 Players created');

  // 7. Team Memberships
  // Merah: Andi (Cap), Eko (GK), Fajar
  await prisma.teamMembership.createMany({
    data: [
      { teamId: teamMerah.id, playerId: players['Andi'].id, role: 'CAPTAIN', isGoalkeeper: false },
      { teamId: teamMerah.id, playerId: players['Eko'].id, role: 'PLAYER', isGoalkeeper: true },
      { teamId: teamMerah.id, playerId: players['Fajar'].id, role: 'PLAYER', isGoalkeeper: false },
    ],
  });

  // Hitam: Budi (Cap), Hendi (GK), Gilang
  await prisma.teamMembership.createMany({
    data: [
      { teamId: teamHitam.id, playerId: players['Budi'].id, role: 'CAPTAIN', isGoalkeeper: false },
      { teamId: teamHitam.id, playerId: players['Hendi'].id, role: 'PLAYER', isGoalkeeper: true },
      { teamId: teamHitam.id, playerId: players['Gilang'].id, role: 'PLAYER', isGoalkeeper: false },
    ],
  });

  // Biru: Candra (Cap), Iwan, Joko
  await prisma.teamMembership.createMany({
    data: [
      { teamId: teamBiru.id, playerId: players['Candra'].id, role: 'CAPTAIN', isGoalkeeper: false },
      { teamId: teamBiru.id, playerId: players['Iwan'].id, role: 'PLAYER', isGoalkeeper: false },
      { teamId: teamBiru.id, playerId: players['Joko'].id, role: 'PLAYER', isGoalkeeper: false },
    ],
  });

  // Putih: Deni (Cap), Kevin, Lukman
  await prisma.teamMembership.createMany({
    data: [
      { teamId: teamPutih.id, playerId: players['Deni'].id, role: 'CAPTAIN', isGoalkeeper: false },
      { teamId: teamPutih.id, playerId: players['Kevin'].id, role: 'PLAYER', isGoalkeeper: false },
      { teamId: teamPutih.id, playerId: players['Lukman'].id, role: 'PLAYER', isGoalkeeper: false },
    ],
  });

  // 8. Gameweek 1 (COMPLETED)
  const gw1 = await prisma.gameweek.create({
    data: {
      seasonId: season.id,
      name: 'Gameweek 1',
      number: 1,
      date: new Date('2026-08-15T19:00:00Z'),
      status: 'COMPLETED',
      description: 'Pekan Pertama Season 2026',
    },
  });

  // GW1 Match 1: Merah 3 - 1 Hitam
  const match1 = await prisma.match.create({
    data: {
      seasonId: season.id,
      gameweekId: gw1.id,
      homeTeamId: teamMerah.id,
      awayTeamId: teamHitam.id,
      venueId: venue.id,
      scheduledAt: new Date('2026-08-15T19:00:00Z'),
      status: 'FINISHED',
      homeScore: 3,
      awayScore: 1,
      startedAt: new Date('2026-08-15T19:05:00Z'),
      finishedAt: new Date('2026-08-15T20:10:00Z'),
    },
  });

  // Register lineup for Match 1 (Notice Budi is loaned to Team Merah!)
  await prisma.matchPlayer.createMany({
    data: [
      // Team Merah Lineup
      { matchId: match1.id, playerId: players['Andi'].id, teamId: teamMerah.id, originalTeamId: teamMerah.id, isLoanPlayer: false, position: 'MIDFIELDER' },
      { matchId: match1.id, playerId: players['Eko'].id, teamId: teamMerah.id, originalTeamId: teamMerah.id, isLoanPlayer: false, position: 'GOALKEEPER', isGoalkeeper: true },
      { matchId: match1.id, playerId: players['Budi'].id, teamId: teamMerah.id, originalTeamId: teamHitam.id, isLoanPlayer: true, position: 'FORWARD' }, // LOAN!
      
      // Team Hitam Lineup
      { matchId: match1.id, playerId: players['Candra'].id, teamId: teamHitam.id, originalTeamId: teamBiru.id, isLoanPlayer: true, position: 'MIDFIELDER' },
      { matchId: match1.id, playerId: players['Hendi'].id, teamId: teamHitam.id, originalTeamId: teamHitam.id, isLoanPlayer: false, position: 'GOALKEEPER', isGoalkeeper: true },
      { matchId: match1.id, playerId: players['Gilang'].id, teamId: teamHitam.id, originalTeamId: teamHitam.id, isLoanPlayer: false, position: 'DEFENDER' },
    ],
  });

  // Goals for Match 1:
  // 12' Goal Merah: Budi (Loan from Hitam!), Assist: Andi
  await prisma.goal.create({
    data: {
      matchId: match1.id,
      scoringTeamId: teamMerah.id,
      scorerPlayerId: players['Budi'].id,
      assistPlayerId: players['Andi'].id,
      minute: 12,
    },
  });

  // 27' Goal Merah: Andi, Assist: Budi
  await prisma.goal.create({
    data: {
      matchId: match1.id,
      scoringTeamId: teamMerah.id,
      scorerPlayerId: players['Andi'].id,
      assistPlayerId: players['Budi'].id,
      minute: 27,
    },
  });

  // 35' Goal Hitam: Candra, Assist: Gilang
  await prisma.goal.create({
    data: {
      matchId: match1.id,
      scoringTeamId: teamHitam.id,
      scorerPlayerId: players['Candra'].id,
      assistPlayerId: players['Gilang'].id,
      minute: 35,
    },
  });

  // 48' Goal Merah: Budi, No Assist
  await prisma.goal.create({
    data: {
      matchId: match1.id,
      scoringTeamId: teamMerah.id,
      scorerPlayerId: players['Budi'].id,
      assistPlayerId: null,
      minute: 48,
    },
  });

  // GW1 Match 2: Biru 2 - 2 Putih
  const match2 = await prisma.match.create({
    data: {
      seasonId: season.id,
      gameweekId: gw1.id,
      homeTeamId: teamBiru.id,
      awayTeamId: teamPutih.id,
      venueId: venue.id,
      scheduledAt: new Date('2026-08-15T20:15:00Z'),
      status: 'FINISHED',
      homeScore: 2,
      awayScore: 2,
      startedAt: new Date('2026-08-15T20:20:00Z'),
      finishedAt: new Date('2026-08-15T21:25:00Z'),
    },
  });

  await prisma.goal.create({
    data: {
      matchId: match2.id,
      scoringTeamId: teamBiru.id,
      scorerPlayerId: players['Iwan'].id,
      assistPlayerId: players['Candra'].id,
      minute: 10,
    },
  });

  await prisma.goal.create({
    data: {
      matchId: match2.id,
      scoringTeamId: teamPutih.id,
      scorerPlayerId: players['Deni'].id,
      assistPlayerId: players['Kevin'].id,
      minute: 18,
    },
  });

  await prisma.goal.create({
    data: {
      matchId: match2.id,
      scoringTeamId: teamBiru.id,
      scorerPlayerId: players['Iwan'].id,
      assistPlayerId: null,
      minute: 32,
    },
  });

  await prisma.goal.create({
    data: {
      matchId: match2.id,
      scoringTeamId: teamPutih.id,
      scorerPlayerId: players['Kevin'].id,
      assistPlayerId: players['Deni'].id,
      minute: 45,
    },
  });

  // 9. Gameweek 2 (ACTIVE)
  const gw2 = await prisma.gameweek.create({
    data: {
      seasonId: season.id,
      name: 'Gameweek 2',
      number: 2,
      date: new Date('2026-08-29T19:00:00Z'),
      status: 'ACTIVE',
      description: 'Pekan Kedua Season 2026 - Realtime Match',
    },
  });

  // GW2 Match 1: Merah 2 - 1 Hitam (LIVE)
  const liveMatch = await prisma.match.create({
    data: {
      seasonId: season.id,
      gameweekId: gw2.id,
      homeTeamId: teamMerah.id,
      awayTeamId: teamHitam.id,
      venueId: venue.id,
      scheduledAt: new Date('2026-08-29T19:00:00Z'),
      status: 'LIVE',
      homeScore: 2,
      awayScore: 1,
      startedAt: new Date('2026-08-29T19:05:00Z'),
    },
  });

  await prisma.matchPlayer.createMany({
    data: [
      { matchId: liveMatch.id, playerId: players['Budi'].id, teamId: teamMerah.id, originalTeamId: teamHitam.id, isLoanPlayer: true, position: 'FORWARD' },
      { matchId: liveMatch.id, playerId: players['Andi'].id, teamId: teamMerah.id, originalTeamId: teamMerah.id, isLoanPlayer: false, position: 'MIDFIELDER' },
      { matchId: liveMatch.id, playerId: players['Candra'].id, teamId: teamHitam.id, originalTeamId: teamBiru.id, isLoanPlayer: true, position: 'FORWARD' },
      { matchId: liveMatch.id, playerId: players['Deni'].id, teamId: teamHitam.id, originalTeamId: teamPutih.id, isLoanPlayer: true, position: 'MIDFIELDER' },
    ],
  });

  await prisma.goal.create({
    data: {
      matchId: liveMatch.id,
      scoringTeamId: teamMerah.id,
      scorerPlayerId: players['Budi'].id,
      assistPlayerId: players['Andi'].id,
      minute: 14,
    },
  });

  await prisma.goal.create({
    data: {
      matchId: liveMatch.id,
      scoringTeamId: teamHitam.id,
      scorerPlayerId: players['Candra'].id,
      assistPlayerId: players['Deni'].id,
      minute: 28,
    },
  });

  await prisma.goal.create({
    data: {
      matchId: liveMatch.id,
      scoringTeamId: teamMerah.id,
      scorerPlayerId: players['Andi'].id,
      assistPlayerId: null,
      minute: 38,
    },
  });

  // GW2 Match 2: Biru vs Putih (SCHEDULED)
  await prisma.match.create({
    data: {
      seasonId: season.id,
      gameweekId: gw2.id,
      homeTeamId: teamBiru.id,
      awayTeamId: teamPutih.id,
      venueId: venue.id,
      scheduledAt: new Date('2026-08-29T20:15:00Z'),
      status: 'SCHEDULED',
      homeScore: 0,
      awayScore: 0,
    },
  });

  console.log('Seed process completed successfully!');
}

main()
  .catch((e) => {
    console.error('Seed error:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
