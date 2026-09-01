'use client';

import React, { useState, useEffect } from 'react';
import { Users, Plus, Shield, ShieldAlert, CheckCircle, Trophy, Calendar, AlertCircle } from 'lucide-react';

export default function AdminPlayersPage() {
  const [seasons, setSeasons] = useState<any[]>([]);
  const [activeSeason, setActiveSeason] = useState<any>(null);
  const [selectedSeasonId, setSelectedSeasonId] = useState('');

  const [gameweeks, setGameweeks] = useState<any[]>([]);
  const [activeGameweek, setActiveGameweek] = useState<any>(null);
  const [selectedGameweekId, setSelectedGameweekId] = useState('');

  const [teams, setTeams] = useState<any[]>([]);
  const [allPlayers, setAllPlayers] = useState<any[]>([]);

  // Selected Team to assign players
  const [targetTeamId, setTargetTeamId] = useState('');

  // Add Mode: 'EXISTING' or 'NEW'
  const [addMode, setAddMode] = useState<'EXISTING' | 'NEW'>('EXISTING');
  const [selectedExistingPlayerId, setSelectedExistingPlayerId] = useState('');
  const [newPlayerName, setNewPlayerName] = useState('');
  const [newPlayerNickname, setNewPlayerNickname] = useState('');
  const [newJerseyNumber, setNewJerseyNumber] = useState('');

  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  // Load Seasons
  useEffect(() => {
    fetch('/api/seasons')
      .then((res) => res.json())
      .then((data) => {
        setSeasons(data);
        const active = data.find((s: any) => s.status === 'ACTIVE');
        if (active) {
          setActiveSeason(active);
          setSelectedSeasonId(active.id);
        } else if (data.length > 0) {
          setSelectedSeasonId(data[0].id);
        }
      });

    fetch('/api/players')
      .then((res) => res.json())
      .then((data) => setAllPlayers(data));
  }, []);

  // Load Gameweeks & Teams when Season changes
  useEffect(() => {
    if (!selectedSeasonId) return;

    fetch(`/api/gameweeks?seasonId=${selectedSeasonId}`)
      .then((res) => res.json())
      .then((data) => {
        setGameweeks(data);
        const activeGw = data.find((g: any) => g.status === 'ACTIVE');
        if (activeGw) {
          setActiveGameweek(activeGw);
          setSelectedGameweekId(activeGw.id);
        } else if (data.length > 0) {
          setSelectedGameweekId(data[0].id);
        }
      });

    fetch(`/api/teams?seasonId=${selectedSeasonId}`)
      .then((res) => res.json())
      .then((data) => {
        setTeams(data);
        if (data.length > 0) setTargetTeamId(data[0].id);
      });
  }, [selectedSeasonId]);

  const refreshPlayers = () => {
    fetch('/api/players')
      .then((res) => res.json())
      .then((data) => setAllPlayers(data));
    fetch(`/api/teams?seasonId=${selectedSeasonId}`)
      .then((res) => res.json())
      .then((data) => setTeams(data));
  };

  const handleAddPlayerToTeam = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage('');
    setError('');

    if (!activeSeason || !activeGameweek) {
      setError('Halaman ini terkunci karena Akar (Season) atau Batang Besar (Gameweek) belum ada yang berstatus AKTIF.');
      return;
    }

    if (!targetTeamId) {
      setError('Silakan pilih Tim tujuan terlebih dahulu.');
      return;
    }

    try {
      if (addMode === 'EXISTING') {
        if (!selectedExistingPlayerId) {
          setError('Silakan pilih pemain terdaftar dari list.');
          return;
        }

        const res = await fetch('/api/players', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            playerId: selectedExistingPlayerId,
            teamId: targetTeamId,
          }),
        });

        if (res.ok) {
          setMessage('Pemain terdaftar berhasil dimasukkan ke dalam Tim pada Gameweek ini!');
          setSelectedExistingPlayerId('');
          refreshPlayers();
        } else {
          const d = await res.json();
          setError(d.error || 'Gagal menambahkan pemain.');
        }
      } else {
        if (!newPlayerName) {
          setError('Nama Pemain Baru wajib diisi.');
          return;
        }

        const res = await fetch('/api/players', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            name: newPlayerName,
            nickname: newPlayerNickname || newPlayerName.split(' ')[0],
            jerseyNumber: newJerseyNumber,
            teamId: targetTeamId,
          }),
        });

        if (res.ok) {
          setMessage('Pemain baru berhasil dibuat dan didaftarkan ke Tim!');
          setNewPlayerName('');
          setNewPlayerNickname('');
          setNewJerseyNumber('');
          refreshPlayers();
        } else {
          const d = await res.json();
          setError(d.error || 'Gagal membuat pemain baru.');
        }
      }
    } catch (err) {
      setError('Terjadi kesalahan sistem.');
    }
  };

  const isUnlocked = !!activeSeason && !!activeGameweek;

  return (
    <div className="space-y-8">
      {/* Header Bar */}
      <div className="border-b border-zinc-800 pb-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-white flex items-center gap-2">
            <Users className="w-6 h-6 text-kolbak-yellow" />
            <span>MANAJEMEN ROSTER PEMAIN (BATANG KECIL)</span>
          </h1>
          <p className="text-zinc-400 text-xs mt-1">
            Akar: Season &rarr; Batang Besar: Gameweek &rarr; Batang Kecil: Team & Player. Roster diacak per Gameweek.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 text-xs">
          <div className="flex items-center gap-2 bg-zinc-900 px-3 py-1.5 rounded-xl border border-zinc-800">
            <Trophy className="w-4 h-4 text-kolbak-yellow" />
            <span className="font-bold text-zinc-300">Season:</span>
            <select
              value={selectedSeasonId}
              onChange={(e) => setSelectedSeasonId(e.target.value)}
              className="bg-black text-white font-bold rounded px-2.5 py-1 focus:outline-none"
            >
              {seasons.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name} {s.status === 'ACTIVE' ? '(AKTIF)' : ''}
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-center gap-2 bg-zinc-900 px-3 py-1.5 rounded-xl border border-zinc-800">
            <Calendar className="w-4 h-4 text-kolbak-yellow" />
            <span className="font-bold text-zinc-300">Gameweek:</span>
            <select
              value={selectedGameweekId}
              onChange={(e) => setSelectedGameweekId(e.target.value)}
              className="bg-black text-white font-bold rounded px-2.5 py-1 focus:outline-none"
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

      {/* Lock Banner Warning */}
      {isUnlocked ? (
        <div className="bg-zinc-900 border border-emerald-500/40 p-4 rounded-2xl flex items-center gap-3 shadow-md">
          <CheckCircle className="w-5 h-5 text-emerald-400 shrink-0" />
          <div className="text-xs text-zinc-300">
            <span>Input Roster Pemain terbuka untuk </span>
            <strong className="text-white font-black">{activeSeason.name}</strong> &rarr;{' '}
            <strong className="text-kolbak-yellow font-black">{activeGameweek.name}</strong>
          </div>
        </div>
      ) : (
        <div className="bg-rose-950/80 border border-rose-800 p-4 rounded-2xl flex items-center gap-3 shadow-md">
          <ShieldAlert className="w-5 h-5 text-rose-400 shrink-0" />
          <div className="text-xs text-rose-200">
            <strong className="font-extrabold block text-sm">BATANG KECIL TERKUNCI!</strong>
            <span>Halaman input pemain terkunci karena </span>
            {!activeSeason ? <strong>Akar (Season Aktif)</strong> : <strong>Batang Besar (Gameweek Aktif)</strong>}
            <span> belum tersedia. Harap aktifkan Season dan Gameweek terlebih dahulu.</span>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Input Player Form */}
        <div
          className={`bg-zinc-900 border rounded-2xl p-6 space-y-4 shadow-lg h-fit transition-all ${
            !isUnlocked ? 'opacity-50 pointer-events-none border-zinc-800' : 'border-zinc-800'
          }`}
        >
          <h2 className="text-base font-extrabold text-white flex items-center gap-2">
            <Plus className="w-4 h-4 text-kolbak-yellow" />
            <span>INPUT PEMAIN UNTUK GAMEWEEK</span>
          </h2>

          {error && (
            <div className="bg-rose-950/80 border border-rose-800 text-rose-300 text-xs p-2.5 rounded-xl flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {message && <p className="text-xs text-emerald-400 bg-emerald-950/80 p-2.5 rounded-xl">{message}</p>}

          <form onSubmit={handleAddPlayerToTeam} className="space-y-4 text-xs">
            <div>
              <label className="font-bold text-zinc-300 block mb-1">Pilih Tim Tujuan (Gameweek Ini)</label>
              <select
                value={targetTeamId}
                onChange={(e) => setTargetTeamId(e.target.value)}
                className="bg-black border border-zinc-700 text-white font-extrabold text-sm rounded-xl p-2.5 w-full focus:outline-none focus:border-kolbak-yellow"
              >
                {teams.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.name} ({t.shortName})
                  </option>
                ))}
              </select>
            </div>

            {/* Select Add Mode */}
            <div className="grid grid-cols-2 gap-2 bg-black p-1 rounded-xl border border-zinc-800 font-bold text-center">
              <button
                type="button"
                onClick={() => setAddMode('EXISTING')}
                className={`py-2 rounded-lg transition-all ${
                  addMode === 'EXISTING' ? 'bg-kolbak-yellow text-black shadow' : 'text-zinc-400'
                }`}
              >
                Pemain Terdaftar
              </button>
              <button
                type="button"
                onClick={() => setAddMode('NEW')}
                className={`py-2 rounded-lg transition-all ${
                  addMode === 'NEW' ? 'bg-kolbak-yellow text-black shadow' : 'text-zinc-400'
                }`}
              >
                + Pemain Baru
              </button>
            </div>

            {addMode === 'EXISTING' ? (
              <div>
                <label className="font-bold text-zinc-300 block mb-1">Pilih Dari Database Pemain</label>
                <select
                  value={selectedExistingPlayerId}
                  onChange={(e) => setSelectedExistingPlayerId(e.target.value)}
                  className="bg-black border border-zinc-700 text-white text-sm rounded-xl p-2.5 w-full focus:outline-none"
                >
                  <option value="">-- PILIH PEMAIN TERDAFTAR --</option>
                  {allPlayers.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name} {p.nickname ? `("${p.nickname}")` : ''} {p.jerseyNumber ? `#${p.jerseyNumber}` : ''}
                    </option>
                  ))}
                </select>
                <span className="text-[10px] text-zinc-500 block mt-1">
                  Mencegah duplikasi nama agar akumulasi statistik per season tetap akurat.
                </span>
              </div>
            ) : (
              <div className="space-y-3">
                <div>
                  <label className="font-bold text-zinc-300 block mb-1">Nama Pemain Baru</label>
                  <input
                    type="text"
                    placeholder="Budi Santoso"
                    value={newPlayerName}
                    onChange={(e) => setNewPlayerName(e.target.value)}
                    className="bg-black border border-zinc-700 text-white rounded-xl p-2.5 w-full focus:outline-none"
                  />
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="font-bold text-zinc-300 block mb-1">Nickname</label>
                    <input
                      type="text"
                      placeholder="Budi"
                      value={newPlayerNickname}
                      onChange={(e) => setNewPlayerNickname(e.target.value)}
                      className="bg-black border border-zinc-700 text-white rounded-xl p-2.5 w-full focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="font-bold text-zinc-300 block mb-1">No. Punggung</label>
                    <input
                      type="number"
                      placeholder="10"
                      value={newJerseyNumber}
                      onChange={(e) => setNewJerseyNumber(e.target.value)}
                      className="bg-black border border-zinc-700 text-white rounded-xl p-2.5 w-full focus:outline-none"
                    />
                  </div>
                </div>
              </div>
            )}

            <button
              type="submit"
              disabled={!isUnlocked}
              className="w-full bg-kolbak-yellow hover:bg-kolbak-yellowHover text-black font-extrabold py-3 rounded-xl shadow-lg transition-all disabled:opacity-50"
            >
              DAFTARKAN KE TIM GAMEWEEK INI
            </button>
          </form>
        </div>

        {/* Current Gameweek Roster Per Team */}
        <div className="lg:col-span-2 space-y-6">
          <h2 className="text-base font-extrabold text-white">ROSTER PEMAIN TIM (PER GAMEWEEK)</h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {teams.map((t) => (
              <div key={t.id} className="bg-zinc-900 border border-zinc-800 rounded-2xl p-5 shadow-lg space-y-3">
                <div className="flex items-center justify-between border-b border-zinc-800 pb-3">
                  <div className="flex items-center gap-2">
                    <div className="w-3.5 h-3.5 rounded-full" style={{ backgroundColor: t.color }} />
                    <span className="font-extrabold text-white text-sm">{t.name}</span>
                  </div>
                  <span className="text-xs text-zinc-400 font-mono">
                    {t.memberships?.length || 0} Pemain
                  </span>
                </div>

                {t.memberships?.length === 0 ? (
                  <p className="text-xs text-zinc-500 py-3 text-center">Belum ada pemain diinputkan untuk tim ini.</p>
                ) : (
                  <div className="divide-y divide-zinc-800">
                    {t.memberships?.map((m: any) => (
                      <div key={m.id} className="py-2 flex items-center justify-between text-xs">
                        <div className="flex items-center gap-2">
                          <span className="w-6 h-6 rounded-full bg-black text-kolbak-yellow font-extrabold flex items-center justify-center text-[10px]">
                            {m.player?.jerseyNumber || '#'}
                          </span>
                          <span className="font-bold text-white">{m.player?.name}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
