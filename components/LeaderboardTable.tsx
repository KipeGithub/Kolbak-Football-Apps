'use client';

import React from 'react';
import Link from 'next/link';
import { PlayerStat } from '@/lib/statistics/calculator';
import { Award, Zap } from 'lucide-react';

interface LeaderboardProps {
  topScorers: PlayerStat[];
  topAssists: PlayerStat[];
}

export function LeaderboardTable({ topScorers, topAssists }: LeaderboardProps) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
      {/* Top Scorer Card */}
      <div className="bg-zinc-900 border border-zinc-800 rounded-2xl overflow-hidden shadow-lg">
        <div className="p-4 bg-zinc-950/90 border-b border-zinc-800 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Award className="w-5 h-5 text-kolbak-yellow" />
            <h3 className="font-extrabold text-white text-base tracking-wide">TOP SCORER</h3>
          </div>
          <span className="text-xs text-kolbak-yellow font-bold uppercase tracking-wider">PENCETAK GOL</span>
        </div>

        {topScorers.length === 0 ? (
          <p className="p-6 text-center text-zinc-500 text-xs">Belum ada pencetak gol pada season ini.</p>
        ) : (
          <div className="divide-y divide-zinc-800/80">
            {topScorers.slice(0, 5).map((player, idx) => (
              <Link
                key={player.playerId}
                href={`/players/${player.playerId}`}
                className="p-3.5 flex items-center justify-between hover:bg-zinc-800/50 transition-colors group"
              >
                <div className="flex items-center gap-3">
                  <span
                    className={`w-6 h-6 rounded-full text-xs font-black flex items-center justify-center ${
                      idx === 0 ? 'bg-kolbak-yellow text-black' : 'bg-zinc-800 text-zinc-300'
                    }`}
                  >
                    {idx + 1}
                  </span>
                  <div>
                    <span className="font-bold text-sm text-white group-hover:text-kolbak-yellow transition-colors block">
                      {player.nickname || player.name}
                    </span>
                    <div className="flex items-center gap-2 text-[11px] text-zinc-400">
                      <span>{player.matchesPlayed} Main</span>
                      <span>• {player.goalsPerMatch} Gol/Match</span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-1.5 bg-black px-3 py-1.5 rounded-lg border border-zinc-800">
                  <span className="text-lg font-black text-kolbak-yellow">{player.goals}</span>
                  <span className="text-[10px] text-zinc-400 font-bold uppercase">GOL</span>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>

      {/* Top Assist Card */}
      <div className="bg-zinc-900 border border-zinc-800 rounded-2xl overflow-hidden shadow-lg">
        <div className="p-4 bg-zinc-950/90 border-b border-zinc-800 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Zap className="w-5 h-5 text-kolbak-yellow" />
            <h3 className="font-extrabold text-white text-base tracking-wide">TOP ASSIST</h3>
          </div>
          <span className="text-xs text-kolbak-yellow font-bold uppercase tracking-wider">PEMBUAT ASSIST</span>
        </div>

        {topAssists.length === 0 ? (
          <p className="p-6 text-center text-zinc-500 text-xs">Belum ada pembuat assist pada season ini.</p>
        ) : (
          <div className="divide-y divide-zinc-800/80">
            {topAssists.slice(0, 5).map((player, idx) => (
              <Link
                key={player.playerId}
                href={`/players/${player.playerId}`}
                className="p-3.5 flex items-center justify-between hover:bg-zinc-800/50 transition-colors group"
              >
                <div className="flex items-center gap-3">
                  <span
                    className={`w-6 h-6 rounded-full text-xs font-black flex items-center justify-center ${
                      idx === 0 ? 'bg-kolbak-yellow text-black' : 'bg-zinc-800 text-zinc-300'
                    }`}
                  >
                    {idx + 1}
                  </span>
                  <div>
                    <span className="font-bold text-sm text-white group-hover:text-kolbak-yellow transition-colors block">
                      {player.nickname || player.name}
                    </span>
                    <div className="flex items-center gap-2 text-[11px] text-zinc-400">
                      <span>{player.matchesPlayed} Main</span>
                      <span>• {player.assistsPerMatch} Assist/Match</span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-1.5 bg-black px-3 py-1.5 rounded-lg border border-zinc-800">
                  <span className="text-lg font-black text-kolbak-yellow">{player.assists}</span>
                  <span className="text-[10px] text-zinc-400 font-bold uppercase">ASSIST</span>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
