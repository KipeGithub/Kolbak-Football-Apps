'use client';

import React, { useState, useEffect } from 'react';
import { StandingsTable } from '@/components/StandingsTable';
import { Trophy } from 'lucide-react';

export default function StandingsPage() {
  const [seasons, setSeasons] = useState<any[]>([]);
  const [selectedSeasonId, setSelectedSeasonId] = useState<string>('');
  const [gameweeks, setGameweeks] = useState<any[]>([]);
  const [selectedGameweekId, setSelectedGameweekId] = useState<string>('');
  const [standings, setStandings] = useState<any[]>([]);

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
    let url = `/api/statistics?seasonId=${selectedSeasonId}`;
    if (selectedGameweekId) url += `&gameweekId=${selectedGameweekId}`;

    fetch(url)
      .then((res) => res.json())
      .then((data) => setStandings(data.standings || []));
  }, [selectedSeasonId, selectedGameweekId]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-zinc-800 pb-4">
        <div>
          <h1 className="text-2xl font-black text-white flex items-center gap-2">
            <Trophy className="w-6 h-6 text-kolbak-yellow" />
            <span>KLASEMEN LIGA</span>
          </h1>
          <p className="text-zinc-400 text-xs mt-1">Peringkat dan poin klasemen berdasarkan Gameweek.</p>
        </div>

        <div className="flex items-center gap-2 bg-zinc-900 px-3 py-1.5 rounded-xl border border-zinc-800 text-xs">
          <span className="font-bold text-zinc-300">Pilih Gameweek:</span>
          <select
            value={selectedGameweekId}
            onChange={(e) => setSelectedGameweekId(e.target.value)}
            className="bg-black text-white font-bold rounded px-2.5 py-1 focus:outline-none"
          >
            {gameweeks.map((g) => (
              <option key={g.id} value={g.id}>
                {g.name} {g.status === 'ACTIVE' ? '(AKTIF BERJALAN)' : ''}
              </option>
            ))}
          </select>
        </div>
      </div>

      <StandingsTable standings={standings} />
    </div>
  );
}
