'use client';

import React, { useState, useEffect } from 'react';
import { ScoreBoard } from '@/components/ScoreBoard';
import { Radio, Activity } from 'lucide-react';

export default function LiveMatchesPage() {
  const [matches, setMatches] = useState<any[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    fetch('/api/matches?status=LIVE')
      .then((res) => res.json())
      .then((data) => {
        setMatches(data);
        setLoading(false);
      });

    // Realtime stream listener
    const eventSource = new EventSource('/api/live/stream');
    eventSource.onmessage = (event) => {
      try {
        const liveMatchesData = JSON.parse(event.data);
        if (Array.isArray(liveMatchesData)) {
          setMatches(liveMatchesData.filter((m: any) => m.status === 'LIVE' || m.status === 'FINISHED'));
        }
      } catch (err) {}
    };

    return () => {
      eventSource.close();
    };
  }, []);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between border-b border-zinc-800 pb-4">
        <div>
          <h1 className="text-2xl font-black text-white flex items-center gap-2">
            <Radio className="w-6 h-6 text-red-500 animate-pulse" />
            <span>LIVE MONITORING CENTER</span>
          </h1>
          <p className="text-zinc-400 text-xs mt-1">
            Pantau pergerakan skor, pencetak gol, dan assist secara langsung tanpa refresh halaman.
          </p>
        </div>
      </div>

      {loading ? (
        <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-12 text-center text-zinc-400">
          <Activity className="w-8 h-8 text-kolbak-yellow animate-spin mx-auto mb-2" />
          <span>Menghubungkan ke server realtime...</span>
        </div>
      ) : matches.length === 0 ? (
        <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-12 text-center text-zinc-500">
          <p className="font-bold text-base text-zinc-300">Tidak Ada Pertandingan Yang Sedang Live</p>
          <p className="text-xs mt-1">Jadwal pertandingan mendatang dapat dilihat di menu Jadwal.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6">
          {matches.map((m) => (
            <ScoreBoard key={m.id} match={m} />
          ))}
        </div>
      )}
    </div>
  );
}
