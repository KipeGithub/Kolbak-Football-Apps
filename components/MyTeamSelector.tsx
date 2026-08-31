'use client';

import React, { useState, useEffect } from 'react';
import { Star, Shield } from 'lucide-react';

interface Team {
  id: string;
  name: string;
  color: string;
}

export function MyTeamSelector({ teams }: { teams: Team[] }) {
  const [selectedTeamId, setSelectedTeamId] = useState<string | null>(null);

  useEffect(() => {
    const saved = localStorage.getItem('kolbak_my_team');
    if (saved) setSelectedTeamId(saved);
  }, []);

  const handleSelect = (teamId: string) => {
    if (selectedTeamId === teamId) {
      setSelectedTeamId(null);
      localStorage.removeItem('kolbak_my_team');
    } else {
      setSelectedTeamId(teamId);
      localStorage.setItem('kolbak_my_team', teamId);
    }
  };

  return (
    <div className="bg-zinc-900/90 border border-zinc-800 rounded-xl p-4 mb-6 shadow-sm">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <Star className="w-5 h-5 text-kolbak-yellow fill-kolbak-yellow" />
          <span className="font-bold text-sm text-white">MY TEAM MONITORING</span>
        </div>
        <span className="text-xs text-zinc-400">Pilih tim favorit Anda untuk disimpan di browser</span>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
        {teams.map((t) => {
          const isSelected = selectedTeamId === t.id;
          return (
            <button
              key={t.id}
              onClick={() => handleSelect(t.id)}
              className={`flex items-center justify-center gap-2 p-2.5 rounded-lg font-bold text-xs border transition-all ${
                isSelected
                  ? 'bg-kolbak-yellow text-black border-kolbak-yellow shadow-md scale-[1.02]'
                  : 'bg-zinc-800/80 text-zinc-300 border-zinc-700 hover:border-zinc-500'
              }`}
            >
              <div
                className="w-3.5 h-3.5 rounded-full border border-white/20"
                style={{ backgroundColor: t.color }}
              />
              <span>{t.name}</span>
              {isSelected && <Star className="w-3.5 h-3.5 fill-black text-black ml-auto" />}
            </button>
          );
        })}
      </div>
    </div>
  );
}
