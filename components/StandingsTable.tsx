'use client';

import React from 'react';
import { TeamStanding } from '@/lib/statistics/calculator';
import { Trophy, Shield } from 'lucide-react';

export function StandingsTable({ standings }: { standings: TeamStanding[] }) {
  if (!standings || standings.length === 0) {
    return (
      <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-8 text-center text-zinc-400">
        <Trophy className="w-8 h-8 text-zinc-600 mx-auto mb-2" />
        <p className="font-semibold text-sm">Belum ada data klasemen untuk Gameweek/Season ini.</p>
      </div>
    );
  }

  return (
    <div className="bg-zinc-900 border border-zinc-800 rounded-2xl overflow-hidden shadow-lg">
      <div className="p-4 border-b border-zinc-800 bg-zinc-950/80 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Trophy className="w-5 h-5 text-kolbak-yellow" />
          <h3 className="font-extrabold text-white text-base tracking-wide">KLASEMEN TIM</h3>
        </div>
        <span className="text-xs text-zinc-400 font-mono">Win: 3pts | Draw: 1pt | Loss: 0pt</span>
      </div>

      {/* Desktop Table */}
      <div className="hidden md:block overflow-x-auto">
        <table className="w-full text-left text-sm text-zinc-300">
          <thead className="bg-zinc-950 text-xs uppercase tracking-wider text-zinc-400 border-b border-zinc-800">
            <tr>
              <th className="py-3 px-4 text-center">POS</th>
              <th className="py-3 px-4">TIM</th>
              <th className="py-3 px-4 text-center">MAIN</th>
              <th className="py-3 px-4 text-center">MENANG</th>
              <th className="py-3 px-4 text-center">SERI</th>
              <th className="py-3 px-4 text-center">KALAH</th>
              <th className="py-3 px-4 text-center">GM</th>
              <th className="py-3 px-4 text-center">GK</th>
              <th className="py-3 px-4 text-center">SG</th>
              <th className="py-3 px-4 text-center font-bold text-kolbak-yellow">POIN</th>
              <th className="py-3 px-4 text-center">PERFORMA</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-800/60">
            {standings.map((team, idx) => (
              <tr key={team.teamId} className="hover:bg-zinc-800/40 transition-colors">
                <td className="py-3.5 px-4 text-center font-extrabold text-zinc-400">
                  {idx + 1 === 1 ? (
                    <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-kolbak-yellow text-black font-bold text-xs">
                      1
                    </span>
                  ) : (
                    idx + 1
                  )}
                </td>
                <td className="py-3.5 px-4 font-bold text-white flex items-center gap-3">
                  <div
                    className="w-4 h-4 rounded-full border border-white/20 shrink-0"
                    style={{ backgroundColor: team.color }}
                  />
                  <span>{team.teamName}</span>
                </td>
                <td className="py-3.5 px-4 text-center font-semibold">{team.played}</td>
                <td className="py-3.5 px-4 text-center text-emerald-400 font-semibold">{team.won}</td>
                <td className="py-3.5 px-4 text-center text-amber-400 font-semibold">{team.draw}</td>
                <td className="py-3.5 px-4 text-center text-rose-400 font-semibold">{team.lost}</td>
                <td className="py-3.5 px-4 text-center">{team.goalsFor}</td>
                <td className="py-3.5 px-4 text-center">{team.goalsAgainst}</td>
                <td className={`py-3.5 px-4 text-center font-bold ${team.goalDifference > 0 ? 'text-emerald-400' : team.goalDifference < 0 ? 'text-rose-400' : 'text-zinc-400'}`}>
                  {team.goalDifference > 0 ? `+${team.goalDifference}` : team.goalDifference}
                </td>
                <td className="py-3.5 px-4 text-center text-base font-black text-kolbak-yellow bg-zinc-950/40">
                  {team.points}
                </td>
                <td className="py-3.5 px-4 text-center">
                  <div className="flex items-center justify-center gap-1">
                    {team.form.map((f, fIdx) => (
                      <span
                        key={fIdx}
                        className={`w-5 h-5 rounded-full text-[10px] font-extrabold flex items-center justify-center text-white ${
                          f === 'W' ? 'bg-emerald-600' : f === 'D' ? 'bg-amber-600' : 'bg-rose-600'
                        }`}
                      >
                        {f}
                      </span>
                    ))}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Mobile Card List */}
      <div className="md:hidden divide-y divide-zinc-800">
        {standings.map((team, idx) => (
          <div key={team.teamId} className="p-4 space-y-2 hover:bg-zinc-800/30">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <span className={`w-6 h-6 rounded-full text-xs font-bold flex items-center justify-center ${idx === 0 ? 'bg-kolbak-yellow text-black' : 'bg-zinc-800 text-zinc-300'}`}>
                  {idx + 1}
                </span>
                <div className="w-3.5 h-3.5 rounded-full" style={{ backgroundColor: team.color }} />
                <span className="font-bold text-white text-sm">{team.teamName}</span>
              </div>

              <div className="flex items-center gap-1.5 bg-zinc-950 px-3 py-1 rounded-lg border border-zinc-800">
                <span className="text-xs text-zinc-400 font-semibold">POIN:</span>
                <span className="text-base font-black text-kolbak-yellow">{team.points}</span>
              </div>
            </div>

            <div className="grid grid-cols-6 gap-1 text-center text-xs bg-zinc-950/60 p-2 rounded-lg text-zinc-300 font-mono">
              <div>
                <span className="text-[10px] text-zinc-500 block">P</span>
                <span>{team.played}</span>
              </div>
              <div>
                <span className="text-[10px] text-emerald-500 block">W</span>
                <span className="text-emerald-400 font-bold">{team.won}</span>
              </div>
              <div>
                <span className="text-[10px] text-amber-500 block">D</span>
                <span className="text-amber-400 font-bold">{team.draw}</span>
              </div>
              <div>
                <span className="text-[10px] text-rose-500 block">L</span>
                <span className="text-rose-400 font-bold">{team.lost}</span>
              </div>
              <div>
                <span className="text-[10px] text-zinc-500 block">GM-GK</span>
                <span>{team.goalsFor}-{team.goalsAgainst}</span>
              </div>
              <div>
                <span className="text-[10px] text-zinc-500 block">SG</span>
                <span className={team.goalDifference > 0 ? 'text-emerald-400' : 'text-zinc-400'}>
                  {team.goalDifference > 0 ? `+${team.goalDifference}` : team.goalDifference}
                </span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
