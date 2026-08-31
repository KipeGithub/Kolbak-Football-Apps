'use client';

import React, { useState, useEffect } from 'react';
import { Users, Plus, Shield } from 'lucide-react';

export default function AdminPlayersPage() {
  const [teams, setTeams] = useState<any[]>([]);
  const [players, setPlayers] = useState<any[]>([]);

  const [name, setName] = useState('');
  const [nickname, setNickname] = useState('');
  const [jerseyNumber, setJerseyNumber] = useState('');
  const [selectedTeamId, setSelectedTeamId] = useState('');

  const [message, setMessage] = useState('');

  const fetchPlayers = () => {
    fetch('/api/players')
      .then((res) => res.json())
      .then((data) => setPlayers(data));
  };

  useEffect(() => {
    fetch('/api/teams')
      .then((res) => res.json())
      .then((data) => setTeams(data));
    fetchPlayers();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage('');

    const res = await fetch('/api/players', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name,
        nickname,
        jerseyNumber,
        teamId: selectedTeamId || null,
      }),
    });

    if (res.ok) {
      setMessage('Pemain berhasil ditambahkan!');
      setName('');
      setNickname('');
      setJerseyNumber('');
      fetchPlayers();
    }
  };

  return (
    <div className="space-y-8">
      <div className="border-b border-zinc-800 pb-4">
        <h1 className="text-2xl font-black text-white flex items-center gap-2">
          <Users className="w-6 h-6 text-kolbak-yellow" />
          <span>MANAJEMEN PEMAIN</span>
        </h1>
        <p className="text-zinc-400 text-xs mt-1">
          Input nama pemain dan daftarkan ke Tim pada Gameweek yang sedang berjalan.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Create Player Form */}
        <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6 space-y-4 shadow-lg h-fit">
          <h2 className="text-base font-extrabold text-white flex items-center gap-2">
            <Plus className="w-4 h-4 text-kolbak-yellow" />
            <span>TAMBAH PEMAIN BARU</span>
          </h2>

          {message && <p className="text-xs text-emerald-400 bg-emerald-950/80 p-2.5 rounded-lg">{message}</p>}

          <form onSubmit={handleSubmit} className="space-y-4 text-xs">
            <div>
              <label className="font-bold text-zinc-300 block mb-1">Nama Lengkap Pemain</label>
              <input
                type="text"
                required
                placeholder="Budi Santoso"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="bg-black border border-zinc-700 text-white rounded-xl p-2.5 w-full focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="font-bold text-zinc-300 block mb-1">Panggilan (Nickname)</label>
                <input
                  type="text"
                  placeholder="Budi"
                  value={nickname}
                  onChange={(e) => setNickname(e.target.value)}
                  className="bg-black border border-zinc-700 text-white rounded-xl p-2.5 w-full focus:outline-none"
                />
              </div>

              <div>
                <label className="font-bold text-zinc-300 block mb-1">No. Punggung</label>
                <input
                  type="number"
                  placeholder="10"
                  value={jerseyNumber}
                  onChange={(e) => setJerseyNumber(e.target.value)}
                  className="bg-black border border-zinc-700 text-white rounded-xl p-2.5 w-full focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="font-bold text-zinc-300 block mb-1">Daftarkan ke Tim (Gameweek Ini)</label>
              <select
                value={selectedTeamId}
                onChange={(e) => setSelectedTeamId(e.target.value)}
                className="bg-black border border-zinc-700 text-white rounded-xl p-2.5 w-full focus:outline-none"
              >
                <option value="">-- PILIH TIM --</option>
                {teams.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.name}
                  </option>
                ))}
              </select>
            </div>

            <button
              type="submit"
              className="w-full bg-kolbak-yellow hover:bg-kolbak-yellowHover text-black font-extrabold py-3 rounded-xl shadow-lg transition-all"
            >
              SIMPAN PEMAIN
            </button>
          </form>
        </div>

        {/* Players List */}
        <div className="lg:col-span-2 bg-zinc-900 border border-zinc-800 rounded-2xl p-6 shadow-lg space-y-4">
          <h2 className="text-base font-extrabold text-white">DAFTAR PEMAIN TERDAFTAR</h2>
          <div className="divide-y divide-zinc-800">
            {players.map((p) => {
              const team = p.memberships[0]?.team;
              return (
                <div key={p.id} className="py-3 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <span className="w-8 h-8 rounded-full bg-zinc-800 font-extrabold text-kolbak-yellow text-xs flex items-center justify-center border border-zinc-700">
                      {p.jerseyNumber || '#'}
                    </span>
                    <div>
                      <span className="font-bold text-white text-sm block">{p.name}</span>
                      {p.nickname && <span className="text-[11px] text-zinc-400">&quot;{p.nickname}&quot;</span>}
                    </div>
                  </div>

                  {team ? (
                    <div className="flex items-center gap-1.5 bg-black px-3 py-1 rounded-full border border-zinc-800 text-xs font-bold text-white">
                      <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: team.color }} />
                      <span>{team.name}</span>
                    </div>
                  ) : (
                    <span className="text-[11px] text-zinc-500 font-mono">Belum Ada Tim</span>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
