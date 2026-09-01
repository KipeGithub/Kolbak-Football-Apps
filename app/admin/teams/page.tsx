'use client';

import React, { useState, useEffect } from 'react';
import { Shield, Plus, Edit2, X, AlertCircle, ShieldAlert, CheckCircle } from 'lucide-react';

export default function AdminTeamsPage() {
  const [seasons, setSeasons] = useState<any[]>([]);
  const [activeSeason, setActiveSeason] = useState<any>(null);
  const [selectedSeasonId, setSelectedSeasonId] = useState('');

  const [gameweeks, setGameweeks] = useState<any[]>([]);
  const [activeGameweek, setActiveGameweek] = useState<any>(null);

  const [teams, setTeams] = useState<any[]>([]);
  const [editingTeam, setEditingTeam] = useState<any>(null);

  const [name, setName] = useState('');
  const [shortName, setShortName] = useState('');
  const [color, setColor] = useState('#E2F100');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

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
  }, []);

  const fetchTeamsForGameweek = (seasonId: string, gwId?: string) => {
    if (!seasonId) return;
    const url = gwId
      ? `/api/teams?seasonId=${seasonId}&gameweekId=${gwId}`
      : `/api/teams?seasonId=${seasonId}`;
    fetch(url)
      .then((res) => res.json())
      .then((data) => setTeams(data));
  };

  useEffect(() => {
    if (!selectedSeasonId) return;

    fetch(`/api/gameweeks?seasonId=${selectedSeasonId}`)
      .then((res) => res.json())
      .then((data) => {
        setGameweeks(data);
        const activeGw = data.find((g: any) => g.status === 'ACTIVE');
        if (activeGw) {
          setActiveGameweek(activeGw);
          fetchTeamsForGameweek(selectedSeasonId, activeGw.id);
        } else {
          setActiveGameweek(null);
          setTeams([]);
        }
      });
  }, [selectedSeasonId]);

  const handleEditClick = (team: any) => {
    setEditingTeam(team);
    setName(team.name);
    setShortName(team.shortName);
    setColor(team.color || '#E2F100');
  };

  const handleCancelEdit = () => {
    setEditingTeam(null);
    setName('');
    setShortName('');
    setColor('#E2F100');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!activeSeason || !activeGameweek) {
      setError('Tim tidak dapat ditambahkan/diubah karena Season atau Gameweek belum ada yang berstatus AKTIF.');
      return;
    }

    const isEdit = !!editingTeam;
    const url = '/api/teams';
    const method = isEdit ? 'PUT' : 'POST';
    const body: any = { seasonId: selectedSeasonId, gameweekId: activeGameweek.id, name, shortName, color };
    if (isEdit) body.id = editingTeam.id;

    try {
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Gagal menyimpan tim.');
      } else {
        setSuccess(isEdit ? 'Tim berhasil diperbarui!' : 'Tim baru berhasil didaftarkan!');
        handleCancelEdit();
        fetchTeamsForGameweek(selectedSeasonId, activeGameweek.id);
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
            <Shield className="w-6 h-6 text-kolbak-yellow" />
            <span>MANAJEMEN TIM (GAMEWEEK AKTIF)</span>
          </h1>
          <p className="text-zinc-400 text-xs mt-1">Daftarkan tim peserta dan tentukan warna jersey identitas tim untuk Gameweek Aktif.</p>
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
                {s.name} {s.status === 'ACTIVE' ? '(AKTIF)' : ''}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Lock Banner / Info Banner */}
      {isUnlocked ? (
        <div className="bg-zinc-900 border border-emerald-500/40 p-4 rounded-2xl flex items-center gap-3 shadow-md">
          <CheckCircle className="w-5 h-5 text-emerald-400 shrink-0" />
          <div className="text-xs text-zinc-300">
            <span>Pembagian Tim ini dikhususkan & otomatis tersinkronisasi untuk </span>
            <strong className="text-white font-black">{activeSeason.name}</strong> &rarr;{' '}
            <strong className="text-kolbak-yellow font-black">{activeGameweek.name} (AKTIF)</strong>
            <span className="text-zinc-400 text-[11px] block mt-0.5 font-mono">
              Total Pembagian Tim Aktif saat ini: {teams.length} Tim
            </span>
          </div>
        </div>
      ) : (
        <div className="bg-rose-950/80 border border-rose-800 p-4 rounded-2xl flex items-center gap-3 shadow-md">
          <ShieldAlert className="w-5 h-5 text-rose-400 shrink-0" />
          <div className="text-xs text-rose-200">
            <strong className="font-extrabold block text-sm">BELUM ADA SEASON ATAU GAMEWEEK AKTIF!</strong>
            <span>Saat ini belum ada Season atau Gameweek yang berstatus AKTIF. Tampilan tim masih kosong.</span>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Create / Edit Team Form */}
        <div
          className={`bg-zinc-900 border rounded-2xl p-6 space-y-4 shadow-lg h-fit transition-all ${
            !isUnlocked ? 'opacity-50 pointer-events-none border-zinc-800' : 'border-zinc-800'
          }`}
        >
          <div className="flex items-center justify-between border-b border-zinc-800 pb-3">
            <h2 className="text-base font-extrabold text-white flex items-center gap-2">
              {editingTeam ? <Edit2 className="w-4 h-4 text-kolbak-yellow" /> : <Plus className="w-4 h-4 text-kolbak-yellow" />}
              <span>{editingTeam ? 'EDIT TIM' : 'TAMBAH TIM BARU'}</span>
            </h2>
            {editingTeam && (
              <button onClick={handleCancelEdit} className="text-xs text-zinc-400 hover:text-white flex items-center gap-1">
                <X className="w-3.5 h-3.5" /> Batal
              </button>
            )}
          </div>

          {error && (
            <div className="bg-rose-950/80 border border-rose-800 text-rose-300 text-xs p-3 rounded-xl flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {success && <p className="text-xs text-emerald-400 bg-emerald-950/80 p-3 rounded-xl">{success}</p>}

          <form onSubmit={handleSubmit} className="space-y-4 text-xs">
            <div>
              <label className="font-bold text-zinc-300 block mb-1">Nama Tim</label>
              <input
                type="text"
                required
                placeholder="Contoh: Team Merah"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="bg-black border border-zinc-700 text-white rounded-xl p-2.5 w-full focus:outline-none focus:border-kolbak-yellow"
              />
            </div>

            <div>
              <label className="font-bold text-zinc-300 block mb-1">Nama Singkat (3-4 Huruf)</label>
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
              disabled={!isUnlocked}
              className="w-full bg-kolbak-yellow hover:bg-kolbak-yellowHover text-black font-extrabold py-3 rounded-xl shadow-lg transition-all disabled:opacity-50"
            >
              {editingTeam ? 'UPDATE TIM' : 'SIMPAN TIM'}
            </button>
          </form>
        </div>

        {/* Teams List (Strictly for Active Gameweek) */}
        <div className="lg:col-span-2 bg-zinc-900 border border-zinc-800 rounded-2xl p-6 shadow-lg space-y-4">
          <h2 className="text-base font-extrabold text-white">
            DAFTAR TIM GAMEWEEK AKTIF ({activeGameweek ? activeGameweek.name : 'None'})
          </h2>
          {!isUnlocked ? (
            <p className="text-zinc-500 text-xs text-center py-6">
              Saat ini belum ada Season atau Gameweek yang berstatus AKTIF. Tampilan tim masih kosong.
            </p>
          ) : teams.length === 0 ? (
            <p className="text-zinc-500 text-xs text-center py-6">
              Belum ada tim yang didaftarkan pada Gameweek Aktif ini.
            </p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {teams.map((t) => (
                <div
                  key={t.id}
                  className="bg-zinc-950 border border-zinc-800 rounded-xl p-4 flex items-center justify-between shadow-sm"
                >
                  <div className="flex items-center gap-3">
                    <div
                      className="w-10 h-10 rounded-full border-2 border-white/20 flex items-center justify-center font-extrabold text-white text-xs shrink-0"
                      style={{ backgroundColor: t.color }}
                    >
                      {t.shortName}
                    </div>
                    <div>
                      <span className="font-bold text-white text-sm block">{t.name}</span>
                    </div>
                  </div>

                  <button
                    onClick={() => handleEditClick(t)}
                    className="p-2 bg-zinc-800 hover:bg-zinc-700 text-zinc-300 rounded-lg"
                    title="Edit Tim"
                  >
                    <Edit2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
