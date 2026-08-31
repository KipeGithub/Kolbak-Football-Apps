'use client';

import React, { useState, useEffect } from 'react';
import { ScoreBoard } from '@/components/ScoreBoard';
import { History, Search } from 'lucide-react';

export default function HistoryPage() {
  const [matches, setMatches] = useState<any[]>([]);
  const [search, setSearch] = useState<string>('');

  useEffect(() => {
    fetch('/api/matches?status=FINISHED')
      .then((res) => res.json())
      .then((data) => setMatches(data));
  }, []);

  const filteredMatches = matches.filter(
    (m) =>
      m.homeTeam.name.toLowerCase().includes(search.toLowerCase()) ||
      m.awayTeam.name.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-zinc-800 pb-4">
        <div>
          <h1 className="text-2xl font-black text-white flex items-center gap-2">
            <History className="w-6 h-6 text-kolbak-yellow" />
            <span>RIWAYAT PERTANDINGAN</span>
          </h1>
          <p className="text-zinc-400 text-xs mt-1">Arsip dan hasil lengkap seluruh pertandingan yang telah selesai.</p>
        </div>

        <div className="relative">
          <Search className="w-4 h-4 text-zinc-500 absolute left-3 top-3" />
          <input
            type="text"
            placeholder="Cari nama tim..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="bg-zinc-900 border border-zinc-700 text-white text-xs rounded-xl pl-9 pr-4 py-2.5 w-full sm:w-64 focus:outline-none focus:border-kolbak-yellow"
          />
        </div>
      </div>

      {filteredMatches.length === 0 ? (
        <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-12 text-center text-zinc-500">
          Belum ada riwayat pertandingan selesai.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredMatches.map((m) => (
            <ScoreBoard key={m.id} match={m} />
          ))}
        </div>
      )}
    </div>
  );
}
