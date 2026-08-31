import { prisma } from '@/lib/db/prisma';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { User, Award, Zap, Shield, ArrowLeft } from 'lucide-react';

export const dynamic = 'force-dynamic';

export default async function PlayerProfilePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const player = await prisma.player.findUnique({
    where: { id },
    include: {
      memberships: {
        include: { team: true },
      },
      matchPlayers: {
        include: {
          match: {
            include: {
              homeTeam: true,
              awayTeam: true,
              gameweek: true,
            },
          },
          team: true,
        },
        orderBy: { createdAt: 'desc' },
      },
      goals: {
        include: {
          match: true,
          scoringTeam: true,
        },
      },
      assists: {
        include: {
          match: true,
          scoringTeam: true,
        },
      },
    },
  });

  if (!player) notFound();

  const mainTeam = player.memberships[0]?.team;
  const totalMatches = player.matchPlayers.length;
  const totalGoals = player.goals.filter((g) => !g.isOwnGoal).length;
  const totalAssists = player.assists.length;
  const goalsPerMatch = totalMatches > 0 ? (totalGoals / totalMatches).toFixed(2) : '0.00';
  const assistsPerMatch = totalMatches > 0 ? (totalAssists / totalMatches).toFixed(2) : '0.00';

  return (
    <div className="space-y-6">
      <Link href="/players" className="inline-flex items-center gap-1.5 text-xs text-kolbak-yellow hover:underline font-bold">
        <ArrowLeft className="w-4 h-4" />
        <span>Kembali ke Direktori Pemain</span>
      </Link>

      {/* Header Banner */}
      <div className="bg-zinc-900 border border-zinc-800 rounded-3xl p-6 sm:p-8 flex flex-col sm:flex-row items-center gap-6 shadow-xl">
        <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-full bg-black border-4 border-kolbak-yellow flex items-center justify-center text-kolbak-yellow font-black text-4xl shadow-inner shrink-0">
          {player.jerseyNumber || '#'}
        </div>

        <div className="space-y-2 text-center sm:text-left flex-1">
          <div className="inline-flex items-center gap-2 bg-zinc-950 px-3 py-1 rounded-full border border-zinc-800 text-xs font-bold text-kolbak-yellow">
            <span>{player.position}</span>
          </div>
          <h1 className="text-2xl sm:text-4xl font-black text-white">{player.name}</h1>
          {player.nickname && <p className="text-zinc-400 text-sm font-semibold">Nickname: &quot;{player.nickname}&quot;</p>}

          {mainTeam && (
            <div className="flex items-center justify-center sm:justify-start gap-2 mt-2">
              <span className="text-xs text-zinc-400 font-semibold">Tim Utama:</span>
              <div className="flex items-center gap-1.5 bg-black px-3 py-1 rounded-lg border border-zinc-800 text-xs font-bold text-white">
                <div className="w-3 h-3 rounded-full" style={{ backgroundColor: mainTeam.color }} />
                <span>{mainTeam.name}</span>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Statistics Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-4 text-center">
          <span className="text-xs text-zinc-400 font-bold block mb-1">TOTAL MAIN</span>
          <span className="text-3xl font-black text-white">{totalMatches}</span>
        </div>

        <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-4 text-center">
          <span className="text-xs text-zinc-400 font-bold block mb-1">TOTAL GOL</span>
          <span className="text-3xl font-black text-kolbak-yellow">{totalGoals}</span>
          <span className="text-[10px] text-zinc-500 block mt-0.5">{goalsPerMatch} Gol/Match</span>
        </div>

        <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-4 text-center">
          <span className="text-xs text-zinc-400 font-bold block mb-1">TOTAL ASSIST</span>
          <span className="text-3xl font-black text-kolbak-yellow">{totalAssists}</span>
          <span className="text-[10px] text-zinc-500 block mt-0.5">{assistsPerMatch} Assist/Match</span>
        </div>

        <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-4 text-center">
          <span className="text-xs text-zinc-400 font-bold block mb-1">STATUS PEMAIN</span>
          <span className="text-sm font-extrabold text-emerald-400 bg-emerald-950/60 px-3 py-1 rounded-full border border-emerald-800/80 inline-block mt-1">
            {player.status}
          </span>
        </div>
      </div>

      {/* Match & Loan History Table */}
      <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-5 shadow-lg space-y-4">
        <h3 className="font-extrabold text-white text-lg flex items-center gap-2">
          <Shield className="w-5 h-5 text-kolbak-yellow" />
          <span>RIWAYAT PERTANDINGAN & PINJAMAN PEMAIN (LOAN)</span>
        </h3>

        {player.matchPlayers.length === 0 ? (
          <p className="text-zinc-500 text-xs py-4 text-center">Belum ada riwayat pertandingan.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-zinc-300">
              <thead className="bg-zinc-950 text-zinc-400 uppercase tracking-wider border-b border-zinc-800">
                <tr>
                  <th className="py-2.5 px-3">PERTANDINGAN</th>
                  <th className="py-2.5 px-3">DIBELA SEBAGAI</th>
                  <th className="py-2.5 px-3 text-center">STATUS LOAN</th>
                  <th className="py-2.5 px-3 text-center">GOL</th>
                  <th className="py-2.5 px-3 text-center">ASSIST</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-800">
                {player.matchPlayers.map((mp) => {
                  const matchGoals = player.goals.filter((g) => g.matchId === mp.matchId).length;
                  const matchAssists = player.assists.filter((g) => g.matchId === mp.matchId).length;

                  return (
                    <tr key={mp.id} className="hover:bg-zinc-800/40">
                      <td className="py-3 px-3 font-semibold text-white">
                        {mp.match.homeTeam.name} {mp.match.homeScore} - {mp.match.awayScore} {mp.match.awayTeam.name}
                        <span className="block text-[10px] text-zinc-400 font-mono">
                          {mp.match.gameweek?.name || 'Match'}
                        </span>
                      </td>
                      <td className="py-3 px-3">
                        <div className="flex items-center gap-1.5">
                          <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: mp.team.color }} />
                          <span className="font-bold text-white">{mp.team.name}</span>
                        </div>
                      </td>
                      <td className="py-3 px-3 text-center">
                        {mp.isLoanPlayer ? (
                          <span className="bg-amber-500/20 text-amber-300 font-bold px-2 py-0.5 rounded text-[10px] border border-amber-500/40">
                            LOAN PLAYER
                          </span>
                        ) : (
                          <span className="text-zinc-500 text-[10px]">REGULER</span>
                        )}
                      </td>
                      <td className="py-3 px-3 text-center font-bold text-kolbak-yellow">{matchGoals}</td>
                      <td className="py-3 px-3 text-center font-bold text-kolbak-yellow">{matchAssists}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
