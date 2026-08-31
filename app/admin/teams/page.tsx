'use client';

import React, { useState, useEffect } from 'react';
import { Shield, Plus } from 'lucide-react';

export default function AdminTeamsPage() {
  const [seasons, setSeasons] = useState<any[]>([]);
  const [selectedSeasonId, setSelectedSeasonId] = useState('');
  const [teams, setTeams] = useState<any[]>([]);

  const [name, setName] = useState('');
  const [shortName, setShortName] = useState('');
  const [color, setColor] = useState('#E2F100');
  const [message, setMessage] = useState('');

  useEffect(() => {
    fetch('/api/seasons')
      .then((res) => res.json())
      .then((data) => {
        setSeasons(data);
        const active = data.find((s: any) => s.status === 'ACTIVE') || data[0];
        if (active) setSelectedSeasonId(active.id);
      });
  }, []);

  const fetchTeams = () => {
    if (!selectedSeasonId) return;
    fetch(`/api/teams?seasonId=${selectedSeasonId}`)
      .then((res) => res.json())
      .then((data) => setTeams(data));
  };

  useEffect(() => {
    fetchTeams();
  }, [selectedSeasonId]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage('');

    const res = await fetch('/api/teams', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ seasonId: selectedSeasonId, name, shortName, color }),
    });

    if (res.ok) {
      setMessage('Tim berhasil didaftarkan!');
      setName('');
      setShortName('');
      fetchTeams();
    }
  };

  return (
    <div className="space-y-8">
      <div className="border-b border-zinc-800 pb-4 flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-black text-white flex items-center gap-2">
            <Shield className="w-6 h-6 text-kolbak-yellow" />
            <span>MANAJEMEN TIM</span>
          </h1>
          <p className="text-zinc-400 text-xs mt-1">Daftarkan tim peserta dan tentukan warna jersey identitas tim.</p>
        </div>

        <div className="flex items-center gap-2 bg-zinc-900 px-3 py-1.5 rounded-xl border border-zinc-800 text-xs">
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
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Create Team Form */}
        <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6 space-y-4 shadow-lg h-fit">
          <h2 className="text-base font-extrabold text-white flex items-center gap-2">
            <Plus className="w-4 h-4 text-kolbak-yellow" />
            <span>TAMBAH TIM BARU</span>
          </h2>

          {message && <p className="text-xs text-emerald-400 bg-emerald-950/80 p-2.5 rounded-lg">{message}</p>}

          <form onSubmit={handleSubmit} className="space-y-4 text-xs">
            <div>
              <label className="font-bold text-zinc-300 block mb-1">Nama Tim</label>
              <input
                type="text"
                required
                placeholder="Contoh: Team Merah"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="bg-black border border-zinc-700 text-white rounded-xl p-2.5 w-full focus:outline-none"
              />
            </div>

            <div>
              <label className="font-bold text-zinc-300 block mb-1">Nama Singkat (3 Huruf)</label>
              <input
                type="text"
                required
                maxLength={4}
                placeholder="MRH"
                value={shortName}
                onChange={(e) => setShortName(e.target.value.toUpperCase())}
                className="bg-black border border-zinc-700 text-white rounded-xl p-2.5 w-full focus:outline-none uppercase font-mono"
              />
            </div>

            <div>
              <label className="font-bold text-zinc-300 block mb-1">Warna Jersey Utama</label>
              <div className="flex items-center gap-3">
                <input
                  type="color"
                  value={color}
                  onChange={(e) => setColor(e.target.value)}
                  className="w-10 h-10 rounded-lg cursor-pointer bg-transparent border-0"
                />
                <span className="font-mono text-zinc-400 text-xs">{color}</span>
              </div>
            </div>

            <button
              type="submit"
              className="w-full bg-kolbak-yellow hover:bg-kolbak-yellowHover text-black font-extrabold py-3 rounded-xl shadow-lg transition-all"
            >
              SIMPAN TIM
            </button>
          </form>
        </div>

        {/* Teams List */}
        <div className="lg:col-span-2 bg-zinc-900 border border-zinc-800 rounded-2xl p-6 shadow-lg space-y-4">
          <h2 className="text-base font-extrabold text-white">DAFTAR TIM TERDAFTAR</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {teams.map((t) => (
              <div
                key={t.id}
                className="bg-zinc-950 border border-zinc-800 rounded-xl p-4 flex items-center justify-between shadow-sm"
              >
                <div className="flex items-center gap-3">
                  <div
                    className="w-10 h-10 rounded-full border-2 border-white/20 flex items-center justify-center font-extrabold text-white text-xs"
                    style={{ backgroundColor: t.color }}
                  >
                    {t.shortName}
                  </div>
                  <div>
                    <span className="font-bold text-white text-sm block">{t.name}</span>
                    <span className="text-[11px] text-zinc-400 font-mono">
                      {t.memberships?.length || 0} Pemain Terdaftar
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
