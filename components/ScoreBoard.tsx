'use client';

import React from 'react';
import Link from 'next/link';
import { Radio, MapPin, ExternalLink, Trophy, Clock } from 'lucide-react';

interface Goal {
  id: string;
  scoringTeamId: string;
  scorer: { id: string; name: string; nickname?: string | null };
  assist?: { id: string; name: string; nickname?: string | null } | null;
  minute: number;
}

interface MatchProps {
  id: string;
  status: string;
  homeScore: number;
  awayScore: number;
  scheduledAt: string;
  homeTeam: { id: string; name: string; color: string; shortName: string };
  awayTeam: { id: string; name: string; color: string; shortName: string };
  venue?: { id: string; name: string; address: string; googleMapsUrl?: string | null } | null;
  gameweek?: { id: string; name: string } | null;
  goals?: Goal[];
}

export function ScoreBoard({ match }: { match: MatchProps }) {
  const isLive = match.status === 'LIVE';
  const isFinished = match.status === 'FINISHED';

  const homeGoals = match.goals?.filter((g) => g.scoringTeamId === match.homeTeam.id) || [];
  const awayGoals = match.goals?.filter((g) => g.scoringTeamId === match.awayTeam.id) || [];

  return (
    <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-5 shadow-lg relative overflow-hidden transition-all hover:border-zinc-700">
      {/* Top Banner Status */}
      <div className="flex items-center justify-between mb-4 pb-3 border-b border-zinc-800 text-xs font-semibold">
        <div className="flex items-center gap-2">
          {isLive ? (
            <span className="flex items-center gap-1.5 bg-red-600/90 text-white px-2.5 py-0.5 rounded-full font-bold animate-pulse">
              <Radio className="w-3.5 h-3.5" /> LIVE
            </span>
          ) : isFinished ? (
            <span className="bg-zinc-800 text-zinc-300 px-2.5 py-0.5 rounded-full font-bold border border-zinc-700">
              FINISHED
            </span>
          ) : (
            <span className="bg-zinc-800 text-kolbak-yellow px-2.5 py-0.5 rounded-full font-bold border border-zinc-700">
              UPCOMING
            </span>
          )}
          {match.gameweek && <span className="text-zinc-400 font-mono">{match.gameweek.name}</span>}
        </div>

        <div className="flex items-center gap-1 text-zinc-400">
          <Clock className="w-3.5 h-3.5 text-zinc-500" />
          <span>{new Date(match.scheduledAt).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })}</span>
        </div>
      </div>

      {/* Main Score Area */}
      <div className="grid grid-cols-7 items-center gap-2 my-2 text-center">
        {/* Home Team */}
        <div className="col-span-3 flex flex-col items-center">
          <div
            className="w-12 h-12 sm:w-14 sm:h-14 rounded-full flex items-center justify-center font-extrabold text-white text-base sm:text-lg border-2 border-white/20 shadow-md mb-2"
            style={{ backgroundColor: match.homeTeam.color }}
          >
            {match.homeTeam.shortName}
          </div>
          <span className="font-bold text-sm sm:text-base text-white line-clamp-1">{match.homeTeam.name}</span>
        </div>

        {/* Score Display */}
        <div className="col-span-1 flex flex-col items-center justify-center">
          <div className="bg-black/90 px-3 py-1.5 rounded-xl border border-zinc-700 shadow-inner flex items-center justify-center gap-2">
            <span className="text-2xl sm:text-3xl font-black text-kolbak-yellow">{match.homeScore}</span>
            <span className="text-zinc-500 font-bold">-</span>
            <span className="text-2xl sm:text-3xl font-black text-kolbak-yellow">{match.awayScore}</span>
          </div>
        </div>

        {/* Away Team */}
        <div className="col-span-3 flex flex-col items-center">
          <div
            className="w-12 h-12 sm:w-14 sm:h-14 rounded-full flex items-center justify-center font-extrabold text-white text-base sm:text-lg border-2 border-white/20 shadow-md mb-2"
            style={{ backgroundColor: match.awayTeam.color }}
          >
            {match.awayTeam.shortName}
          </div>
          <span className="font-bold text-sm sm:text-base text-white line-clamp-1">{match.awayTeam.name}</span>
        </div>
      </div>

      {/* Goal Timeline Summary */}
      {(homeGoals.length > 0 || awayGoals.length > 0) && (
        <div className="mt-4 pt-3 border-t border-zinc-800/80 grid grid-cols-2 gap-4 text-xs text-zinc-300">
          {/* Home Goals */}
          <div className="space-y-1">
            {homeGoals.map((g) => (
              <div key={g.id} className="flex items-center gap-1.5">
                <span className="font-mono text-kolbak-yellow font-bold">{g.minute}&apos;</span>
                <span className="font-semibold text-white">⚽ {g.scorer.nickname || g.scorer.name}</span>
                {g.assist && <span className="text-zinc-400 text-[10px]">(Assist: {g.assist.nickname || g.assist.name})</span>}
              </div>
            ))}
          </div>

          {/* Away Goals */}
          <div className="space-y-1 text-right">
            {awayGoals.map((g) => (
              <div key={g.id} className="flex items-center justify-end gap-1.5">
                {g.assist && <span className="text-zinc-400 text-[10px]">(Assist: {g.assist.nickname || g.assist.name})</span>}
                <span className="font-semibold text-white">⚽ {g.scorer.nickname || g.scorer.name}</span>
                <span className="font-mono text-kolbak-yellow font-bold">{g.minute}&apos;</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Venue & Google Maps Link */}
      {match.venue && (
        <div className="mt-4 pt-3 border-t border-zinc-800 flex items-center justify-between text-xs text-zinc-400">
          <div className="flex items-center gap-1.5 truncate pr-2">
            <MapPin className="w-3.5 h-3.5 text-kolbak-yellow shrink-0" />
            <span className="truncate">{match.venue.name}</span>
          </div>

          {match.venue.googleMapsUrl && (
            <a
              href={match.venue.googleMapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1 bg-zinc-800 hover:bg-zinc-700 text-kolbak-yellow font-bold px-2.5 py-1 rounded border border-zinc-700 transition-colors shrink-0"
            >
              <span>OPEN GOOGLE MAPS</span>
              <ExternalLink className="w-3 h-3" />
            </a>
          )}
        </div>
      )}
    </div>
  );
}
