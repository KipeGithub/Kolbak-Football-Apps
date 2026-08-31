'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { Users, Award, Zap, Search, Filter } from 'lucide-react';

export default function PlayersPage() {
  const [seasons, setSeasons] = useState<any[]>([]);
  const [selectedSeasonId, setSelectedSeasonId] = useState<string>('');
  const [gameweeks, setGameweeks] = useState<any[]>([]);
  const [selectedGameweekId, setSelectedGameweekId] = useState<string>('');

  const [players, setPlayers] = useState<any[]>([]);
  const [topScorers, setTopScorers] = useState<any[]>([]);
  const [topAssists, setTopAssists] = useState<any[]>([]);
  const [search, setSearch] = useState<string>('');

  useEffect(() => {
    fetch('/api/seasons')
      .then((res) => res.json())
      .then((data) => {
        setSeasons(data);
        const active = data.find((s: any) => s.status === 'ACTIVE') || data[0];
        if (active) setSelectedSeasonId(active.id);
      });

    fetch('/api/players')
      .then((res) => res.json())
      .then((data) => setPlayers(data));
  }, []);

  useEffect(() => {
    if (!selectedSeasonId) return;
    fetch(`/api/gameweeks?seasonId=${selectedSeasonId}`)
      .then((res) => res.json())
      .then((data) => setGameweeks(data));
  }, [selectedSeasonId]);

  useEffect(() => {
    let url = `/api/statistics?`;
    if (selectedSeasonId) url += `seasonId=${selectedSeasonId}`;
    if (selectedGameweekId) url += `&gameweekId=${selectedGameweekId}`;

    fetch(url)
      .then((res) => res.json())
      .then((data) => {
        setTopScorers(data.topScorers || []);
        setTopAssists(data.topAssists || []);
      });
  }, [selectedSeasonId, selectedGameweekId]);

  const filteredPlayers = players.filter(
    (p) =>
      p.name.toLowerCase().includes(search.toLowerCase()) ||
      (p.nickname && p.nickname.toLowerCase().includes(search.toLowerCase()))
  );

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-zinc-800 pb-4">
        <div>
          <h1 className="text-2xl font-black text-white flex items-center gap-2">
            <Users className="w-6 h-6 text-kolbak-yellow" />
            <span>DIREKTORI PEMAIN</span>
          </h1>
          <p className="text-zinc-400 text-xs mt-1">
            Daftar seluruh pemain, profil, serta statistik individu pencetak gol & assist.
          </p>
        </div>

        {/* Filters Bar: Season & Gameweek Filter */}
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <div className="flex items-center gap-2 bg-zinc-900 px-3 py-1.5 rounded-xl border border-zinc-800">
            <Filter className="w-4 h-4 text-kolbak-yellow" />
            <span className="font-bold text-zinc-300">Season:</span>
            <select
              value={selectedSeasonId}
              onChange={(e) => setSelectedSeasonId(e.target.value)}
              className="bg-black text-white font-bold rounded px-2 py-1 focus:outline-none"
            >
              {seasons.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-center gap-2 bg-zinc-900 px-3 py-1.5 rounded-xl border border-zinc-800">
            <span className="font-bold text-zinc-300">Gameweek:</span>
            <select
              value={selectedGameweekId}
              onChange={(e) => setSelectedGameweekId(e.target.value)}
              className="bg-black text-white font-bold rounded px-2 py-1 focus:outline-none"
            >
              <option value="">Semua Pekan</option>
              {gameweeks.map((g) => (
                <option key={g.id} value={g.id}>
                  {g.name}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Search Input */}
      <div className="relative max-w-md">
        <Search className="w-4 h-4 text-zinc-500 absolute left-3 top-3" />
        <input
          type="text"
          placeholder="Cari nama pemain..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="bg-zinc-900 border border-zinc-700 text-white text-xs rounded-xl pl-9 pr-4 py-2.5 w-full focus:outline-none focus:border-kolbak-yellow"
        />
      </div>

      {/* Leaderboards Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-5 shadow-md">
          <div className="flex items-center gap-2 mb-4">
            <Award className="w-5 h-5 text-kolbak-yellow" />
            <h3 className="font-extrabold text-white text-base">TOP SCORERS</h3>
          </div>
          {topScorers.length === 0 ? (
            <p className="text-xs text-zinc-500">Belum ada pencetak gol untuk filter ini.</p>
          ) : (
            <div className="space-y-2">
              {topScorers.slice(0, 5).map((p, idx) => (
                <Link
                  key={p.playerId}
                  href={`/players/${p.playerId}`}
                  className="flex items-center justify-between p-2.5 bg-zinc-950 rounded-xl text-xs hover:bg-zinc-800/60 transition-colors"
                >
                  <span className="font-bold text-white">
                    {idx + 1}. {p.nickname || p.name}
                  </span>
                  <span className="font-black text-kolbak-yellow">{p.goals} Gol</span>
                </Link>
              ))}
            </div>
          )}
        </div>

        <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-5 shadow-md">
          <div className="flex items-center gap-2 mb-4">
            <Zap className="w-5 h-5 text-kolbak-yellow" />
            <h3 className="font-extrabold text-white text-base">TOP ASSISTS</h3>
          </div>
          {topAssists.length === 0 ? (
            <p className="text-xs text-zinc-500">Belum ada pembuat assist untuk filter ini.</p>
          ) : (
            <div className="space-y-2">
              {topAssists.slice(0, 5).map((p, idx) => (
                <Link
                  key={p.playerId}
                  href={`/players/${p.playerId}`}
                  className="flex items-center justify-between p-2.5 bg-zinc-950 rounded-xl text-xs hover:bg-zinc-800/60 transition-colors"
                >
                  <span className="font-bold text-white">
                    {idx + 1}. {p.nickname || p.name}
                  </span>
                  <span className="font-black text-kolbak-yellow">{p.assists} Assist</span>
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Players Cards Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
        {filteredPlayers.map((player) => (
          <Link
            key={player.id}
            href={`/players/${player.id}`}
            className="bg-zinc-900 border border-zinc-800 hover:border-kolbak-yellow rounded-2xl p-5 flex flex-col items-center text-center transition-all hover:scale-[1.02] shadow-md group"
          >
            <div className="w-16 h-16 rounded-full bg-zinc-800 border-2 border-zinc-700 group-hover:border-kolbak-yellow flex items-center justify-center font-extrabold text-xl text-kolbak-yellow mb-3 shadow-inner">
              {player.jerseyNumber || '#'}
            </div>
            <span className="font-bold text-white text-sm group-hover:text-kolbak-yellow transition-colors">
              {player.name}
            </span>
            {player.nickname && (
              <span className="text-[11px] text-zinc-400 font-semibold italic mt-0.5">
                &quot;{player.nickname}&quot;
              </span>
            )}
          </Link>
        ))}
      </div>
    </div>
  );
}
