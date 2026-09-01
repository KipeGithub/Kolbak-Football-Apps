'use client';

import React, { useState, useEffect } from 'react';
import { Users, Plus, ShieldAlert, CheckCircle, Trophy, Calendar, AlertCircle, UserPlus, Shield } from 'lucide-react';

export default function AdminPlayersPage() {
  const [seasons, setSeasons] = useState<any[]>([]);
  const [activeSeason, setActiveSeason] = useState<any>(null);
  const [selectedSeasonId, setSelectedSeasonId] = useState('');

  const [gameweeks, setGameweeks] = useState<any[]>([]);
  const [activeGameweek, setActiveGameweek] = useState<any>(null);

  const [teams, setTeams] = useState<any[]>([]);
  const [allRegisteredPlayers, setAllRegisteredPlayers] = useState<any[]>([]);

  // Form State
  const [targetTeamId, setTargetTeamId] = useState('');
  const [addMode, setAddMode] = useState<'NEW' | 'EXISTING'>('NEW');
  const [selectedExistingPlayerId, setSelectedExistingPlayerId] = useState('');
  const [newPlayerName, setNewPlayerName] = useState('');
  const [newPlayerNickname, setNewPlayerNickname] = useState('');
  const [newJerseyNumber, setNewJerseyNumber] = useState('');
  const [newPosition, setNewPosition] = useState('MIDFIELDER');

  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  // Load Seasons & All Database Players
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
      .then((data) => setAllRegisteredPlayers(data));
  }, []);

  const fetchActiveTeams = (seasonId: string, gwId?: string) => {
    if (!seasonId) return;
    const url = gwId
      ? `/api/teams?seasonId=${seasonId}&gameweekId=${gwId}`
      : `/api/teams?seasonId=${seasonId}`;
    fetch(url)
      .then((res) => res.json())
      .then((data) => {
        setTeams(data);
        if (data.length > 0) {
          setTargetTeamId(data[0].id);
        } else {
          setTargetTeamId('');
        }
      });
  };

  // Load Active Gameweek & Active Gameweek Teams
  useEffect(() => {
    if (!selectedSeasonId) return;

    fetch(`/api/gameweeks?seasonId=${selectedSeasonId}`)
      .then((res) => res.json())
      .then((data) => {
        setGameweeks(data);
        const activeGw = data.find((g: any) => g.status === 'ACTIVE');
        if (activeGw) {
          setActiveGameweek(activeGw);
          fetchActiveTeams(selectedSeasonId, activeGw.id);
        } else {
          setActiveGameweek(null);
          setTeams([]);
          setTargetTeamId('');
        }
      });
  }, [selectedSeasonId]);

  const refreshData = () => {
    fetch('/api/players')
      .then((res) => res.json())
      .then((data) => setAllRegisteredPlayers(data));

    if (selectedSeasonId && activeGameweek) {
      fetchActiveTeams(selectedSeasonId, activeGameweek.id);
    }
  };

  const handleAddPlayerToTeam = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage('');
    setError('');

    if (!activeSeason || !activeGameweek) {
      setError('Halaman ini terkunci karena Season atau Gameweek belum ada yang berstatus AKTIF.');
      return;
    }

    if (!targetTeamId) {
      setError('Silakan pilih Tim tujuan terlebih dahulu.');
      return;
    }

    try {
      if (addMode === 'NEW') {
        if (!newPlayerName.trim()) {
          setError('Nama Pemain wajib diisi.');
          return;
        }

        const res = await fetch('/api/players', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            name: newPlayerName.trim(),
            nickname: newPlayerNickname.trim() || newPlayerName.trim().split(' ')[0],
            jerseyNumber: newJerseyNumber ? Number(newJerseyNumber) : null,
            position: newPosition,
            teamId: targetTeamId,
          }),
        });

        const data = await res.json();
        if (res.ok) {
          setMessage(`Pemain ${newPlayerName} berhasil didaftarkan dan dimasukkan ke dalam tim!`);
          setNewPlayerName('');
          setNewPlayerNickname('');
          setNewJerseyNumber('');
          refreshData();
        } else {
          setError(data.error || 'Gagal menambahkan pemain.');
        }
      } else {
        if (!selectedExistingPlayerId) {
          setError('Silakan pilih pemain terdaftar dari daftar.');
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

        const data = await res.json();
        if (res.ok) {
          setMessage('Pemain terdaftar berhasil dimasukkan ke dalam tim pada Gameweek Aktif ini!');
          setSelectedExistingPlayerId('');
          refreshData();
        } else {
          setError(data.error || 'Gagal menambahkan pemain ke tim.');
        }
      }
    } catch (err) {
      setError('Terjadi kesalahan jaringan.');
    }
  };

  const isUnlocked = !!activeSeason && !!activeGameweek;

  return (
    <div className="space-y-8">
      {/* Header Bar */}
      <div className="border-b border-zinc-800 pb-4 flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-black text-white flex items-center gap-2">
            <Users className="w-6 h-6 text-kolbak-yellow" />
            <span>MANAJEMEN PEMAIN & ROSTER TIM (GAMEWEEK AKTIF)</span>
          </h1>
          <p className="text-zinc-400 text-xs mt-1">
            Input susunan pemain per-tim untuk Gameweek Aktif secara terpisah dan bersih.
          </p>
        </div>

        <div className="flex items-center gap-2 bg-zinc-900 px-3 py-1.5 rounded-xl border border-zinc-800 text-xs">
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
      </div>

      {/* Lock Banner / Active Gameweek Banner */}
      {isUnlocked ? (
        <div className="bg-zinc-900 border border-emerald-500/40 p-4 rounded-2xl flex items-center gap-3 shadow-md">
          <CheckCircle className="w-5 h-5 text-emerald-400 shrink-0" />
          <div className="text-xs text-zinc-300">
            <span>Roster Pemain dikhususkan & otomatis tersinkronisasi untuk </span>
            <strong className="text-white font-black">{activeSeason.name}</strong> &rarr;{' '}
            <strong className="text-kolbak-yellow font-black">{activeGameweek.name} (AKTIF)</strong>
            <span className="text-zinc-400 text-[11px] block mt-0.5 font-mono">
              Total {teams.length} Tim Pembagian siap diisi susunan pemain.
            </span>
          </div>
        </div>
      ) : (
        <div className="bg-rose-950/80 border border-rose-800 p-4 rounded-2xl flex items-center gap-3 shadow-md">
          <ShieldAlert className="w-5 h-5 text-rose-400 shrink-0" />
          <div className="text-xs text-rose-200">
            <strong className="font-extrabold block text-sm">BELUM ADA SEASON ATAU GAMEWEEK AKTIF!</strong>
            <span>Saat ini belum ada Season atau Gameweek yang berstatus AKTIF. Tampilan tim & pemain masih kosong.</span>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* INPUT PLAYER FORM */}
        <div
          className={`bg-zinc-900 border rounded-2xl p-6 space-y-4 shadow-lg h-fit transition-all ${
            !isUnlocked ? 'opacity-50 pointer-events-none border-zinc-800' : 'border-zinc-800'
          }`}
        >
          <div className="border-b border-zinc-800 pb-3">
            <h2 className="text-base font-extrabold text-white flex items-center gap-2">
              <UserPlus className="w-4 h-4 text-kolbak-yellow" />
              <span>INPUT PEMAIN KE TIM GAMEWEEK AKTIF</span>
            </h2>
          </div>

          {error && (
            <div className="bg-rose-950/80 border border-rose-800 text-rose-300 text-xs p-3 rounded-xl flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {message && <p className="text-xs text-emerald-400 bg-emerald-950/80 p-3 rounded-xl font-semibold">{message}</p>}

          <form onSubmit={handleAddPlayerToTeam} className="space-y-4 text-xs">
            <div>
              <label className="font-bold text-zinc-300 block mb-1">Pilih Tim Tujuan (Gameweek Aktif)</label>
              <select
                value={targetTeamId}
                onChange={(e) => setTargetTeamId(e.target.value)}
                required
                className="bg-black border border-zinc-700 text-kolbak-yellow font-extrabold rounded-xl p-2.5 w-full focus:outline-none"
              >
                {teams.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.name} ({t.shortName})
                  </option>
                ))}
              </select>
            </div>

            <div className="flex items-center gap-2 bg-black p-1 rounded-xl border border-zinc-800">
              <button
                type="button"
                onClick={() => setAddMode('NEW')}
                className={`flex-1 py-1.5 rounded-lg text-xs font-bold transition-all ${
                  addMode === 'NEW' ? 'bg-kolbak-yellow text-black' : 'text-zinc-400'
                }`}
              >
                + Input Pemain Baru
              </button>
              <button
                type="button"
                onClick={() => setAddMode('EXISTING')}
                className={`flex-1 py-1.5 rounded-lg text-xs font-bold transition-all ${
                  addMode === 'EXISTING' ? 'bg-kolbak-yellow text-black' : 'text-zinc-400'
                }`}
              >
                Pilih Dari Database
              </button>
            </div>

            {addMode === 'NEW' ? (
              <>
                <div>
                  <label className="font-bold text-zinc-300 block mb-1">Nama Lengkap Pemain</label>
                  <input
                    type="text"
                    required
                    placeholder="Contoh: Budi Santoso"
                    value={newPlayerName}
                    onChange={(e) => setNewPlayerName(e.target.value)}
                    className="bg-black border border-zinc-700 text-white rounded-xl p-2.5 w-full focus:outline-none focus:border-kolbak-yellow"
                  />
                </div>

                <div>
                  <label className="font-bold text-zinc-300 block mb-1">Panggilan / Nickname (Opsional)</label>
                  <input
                    type="text"
                    placeholder="Contoh: Budi"
                    value={newPlayerNickname}
                    onChange={(e) => setNewPlayerNickname(e.target.value)}
                    className="bg-black border border-zinc-700 text-white rounded-xl p-2.5 w-full focus:outline-none"
                  />
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="font-bold text-zinc-300 block mb-1">No. Punggung</label>
                    <input
                      type="number"
                      placeholder="10"
                      value={newJerseyNumber}
                      onChange={(e) => setNewJerseyNumber(e.target.value)}
                      className="bg-black border border-zinc-700 text-white font-mono rounded-xl p-2.5 w-full focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="font-bold text-zinc-300 block mb-1">Posisi</label>
                    <select
                      value={newPosition}
                      onChange={(e) => setNewPosition(e.target.value)}
                      className="bg-black border border-zinc-700 text-white rounded-xl p-2.5 w-full focus:outline-none"
                    >
                      <option value="GOALKEEPER">Kiper (GK)</option>
                      <option value="DEFENDER">Bek (DF)</option>
                      <option value="MIDFIELDER">Gelandang (MF)</option>
                      <option value="FORWARD">Penyerang (FW)</option>
                    </select>
                  </div>
                </div>
              </>
            ) : (
              <div>
                <label className="font-bold text-zinc-300 block mb-1">Pilih Pemain Terdaftar Di Database</label>
                <select
                  value={selectedExistingPlayerId}
                  onChange={(e) => setSelectedExistingPlayerId(e.target.value)}
                  className="bg-black border border-zinc-700 text-white rounded-xl p-2.5 w-full focus:outline-none"
                >
                  <option value="">-- Pilih Pemain --</option>
                  {allRegisteredPlayers.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name} ({p.position || 'PLAYER'})
                    </option>
                  ))}
                </select>
              </div>
            )}

            <button
              type="submit"
              disabled={!isUnlocked || !targetTeamId}
              className="w-full bg-kolbak-yellow hover:bg-kolbak-yellowHover text-black font-extrabold py-3 rounded-xl shadow-lg transition-all disabled:opacity-50"
            >
              SIMPAN PEMAIN KE TIM GAMEWEEK AKTIF
            </button>
          </form>
        </div>

        {/* ACTIVE GAMEWEEK TEAMS ROSTER LIST (EXACT 4 TEAMS SIDE-BY-SIDE) */}
        <div className="lg:col-span-2 space-y-4">
          <h2 className="text-base font-extrabold text-white">
            ROSTER PEMAIN DARI {teams.length} TIM GAMEWEEK AKTIF ({activeGameweek ? activeGameweek.name : 'None'})
          </h2>

          {!isUnlocked ? (
            <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6 text-center text-xs text-zinc-500">
              Saat ini belum ada Season atau Gameweek yang berstatus AKTIF. Tampilan tim & pemain masih kosong.
            </div>
          ) : teams.length === 0 ? (
            <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6 text-center text-xs text-zinc-500">
              Belum ada tim pada Gameweek Aktif ini.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {teams.map((t) => {
                const members = t.memberships || [];
                return (
                  <div key={t.id} className="bg-zinc-900 border border-zinc-800 rounded-2xl p-4 space-y-3 shadow-md">
                    <div className="flex items-center justify-between border-b border-zinc-800 pb-2.5">
                      <div className="flex items-center gap-2.5">
                        <div
                          className="w-8 h-8 rounded-full border border-white/20 flex items-center justify-center font-extrabold text-white text-xs shrink-0"
                          style={{ backgroundColor: t.color }}
                        >
                          {t.shortName}
                        </div>
                        <div>
                          <span className="font-extrabold text-white text-sm block">{t.name}</span>
                          <span className="text-[10px] text-zinc-400 font-mono block">
                            {members.length} Pemain Terdaftar
                          </span>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => setTargetTeamId(t.id)}
                        className={`text-[10px] font-bold px-2.5 py-1 rounded-lg transition-all ${
                          targetTeamId === t.id
                            ? 'bg-kolbak-yellow text-black'
                            : 'bg-zinc-800 text-zinc-300 hover:bg-zinc-700'
                        }`}
                      >
                        {targetTeamId === t.id ? 'TERPILIH' : '+ TAMBAH'}
                      </button>
                    </div>

                    {members.length === 0 ? (
                      <p className="text-[11px] text-zinc-500 py-4 text-center italic bg-zinc-950/50 rounded-xl border border-zinc-800/50">
                        Belum ada pemain di tim ini (Susunan masih bersih).
                      </p>
                    ) : (
                      <div className="space-y-1.5">
                        {members.map((m: any) => (
                          <div
                            key={m.id}
                            className="bg-zinc-950 p-2 rounded-xl border border-zinc-800 flex items-center justify-between text-xs"
                          >
                            <div className="flex items-center gap-2">
                              <span className="w-6 h-6 rounded-full bg-zinc-800 text-kolbak-yellow font-mono text-[10px] font-extrabold flex items-center justify-center">
                                #{m.player?.jerseyNumber || '-'}
                              </span>
                              <div>
                                <span className="font-bold text-white text-xs block">{m.player?.name}</span>
                                <span className="text-[10px] text-zinc-500 uppercase block font-mono">
                                  {m.player?.position || 'MIDFIELDER'}
                                </span>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
