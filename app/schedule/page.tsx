'use client';

import React, { useState, useEffect } from 'react';
import { ScoreBoard } from '@/components/ScoreBoard';
import { Calendar, Filter } from 'lucide-react';

export default function SchedulePage() {
  const [seasons, setSeasons] = useState<any[]>([]);
  const [selectedSeasonId, setSelectedSeasonId] = useState<string>('');
  const [gameweeks, setGameweeks] = useState<any[]>([]);
  const [selectedGameweekId, setSelectedGameweekId] = useState<string>('');
  const [matches, setMatches] = useState<any[]>([]);

  useEffect(() => {
    fetch('/api/seasons')
      .then((res) => res.json())
      .then((data) => {
        setSeasons(data);
        const active = data.find((s: any) => s.status === 'ACTIVE') || data[0];
        if (active) setSelectedSeasonId(active.id);
      });
  }, []);

  useEffect(() => {
    if (!selectedSeasonId) return;
    fetch(`/api/gameweeks?seasonId=${selectedSeasonId}`)
      .then((res) => res.json())
      .then((gwData) => {
        setGameweeks(gwData);
        // Default select active gameweek
        const activeGw = gwData.find((g: any) => g.status === 'ACTIVE') || gwData[0];
        if (activeGw) setSelectedGameweekId(activeGw.id);
      });
  }, [selectedSeasonId]);

  useEffect(() => {
    if (!selectedSeasonId) return;
    let url = `/api/matches?seasonId=${selectedSeasonId}`;
    if (selectedGameweekId) url += `&gameweekId=${selectedGameweekId}`;

    fetch(url)
      .then((res) => res.json())
      .then((data) => setMatches(data));
  }, [selectedSeasonId, selectedGameweekId]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-zinc-800 pb-4">
        <div>
          <h1 className="text-2xl font-black text-white flex items-center gap-2">
            <Calendar className="w-6 h-6 text-kolbak-yellow" />
            <span>JADWAL PERTANDINGAN</span>
          </h1>
          <p className="text-zinc-400 text-xs italic mt-1">
            &quot;Jadwal bola santai, ikuti iramanya dan nikmati ngesangnya!&quot;
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2 bg-zinc-900 px-3 py-1.5 rounded-xl border border-zinc-800">
            <Filter className="w-4 h-4 text-kolbak-yellow" />
            <span className="text-xs font-bold text-zinc-300">Season:</span>
            <select
              value={selectedSeasonId}
              onChange={(e) => setSelectedSeasonId(e.target.value)}
              className="bg-black text-white text-xs font-bold rounded px-2 py-1 focus:outline-none"
            >
              {seasons.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-center gap-2 bg-zinc-900 px-3 py-1.5 rounded-xl border border-zinc-800">
            <span className="text-xs font-bold text-zinc-300">Gameweek:</span>
            <select
              value={selectedGameweekId}
              onChange={(e) => setSelectedGameweekId(e.target.value)}
              className="bg-black text-white text-xs font-bold rounded px-2 py-1 focus:outline-none"
            >
              {gameweeks.map((g) => (
                <option key={g.id} value={g.id}>
                  {g.name} {g.status === 'ACTIVE' ? '(AKTIF)' : ''}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {matches.length === 0 ? (
        <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-12 text-center text-zinc-500">
          Belum ada jadwal pertandingan pada Gameweek ini.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {matches.map((m) => (
            <ScoreBoard key={m.id} match={m} />
          ))}
        </div>
      )}
    </div>
  );
}
