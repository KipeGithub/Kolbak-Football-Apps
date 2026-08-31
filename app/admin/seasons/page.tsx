'use client';

import React, { useState, useEffect } from 'react';
import { Trophy, Plus, Edit2, X, CheckCircle } from 'lucide-react';

export default function AdminSeasonsPage() {
  const [seasons, setSeasons] = useState<any[]>([]);
  const [editingSeason, setEditingSeason] = useState<any>(null);

  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [status, setStatus] = useState('ACTIVE');

  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const fetchSeasons = async () => {
    const res = await fetch('/api/seasons');
    setSeasons(await res.json());
  };

  useEffect(() => {
    fetchSeasons();
  }, []);

  const handleEditClick = (season: any) => {
    setEditingSeason(season);
    setName(season.name);
    setDescription(season.description || '');
    setStartDate(new Date(season.startDate).toISOString().split('T')[0]);
    setEndDate(new Date(season.endDate).toISOString().split('T')[0]);
    setStatus(season.status);
  };

  const handleCancelEdit = () => {
    setEditingSeason(null);
    setName('');
    setDescription('');
    setStartDate('');
    setEndDate('');
    setStatus('ACTIVE');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    const isEdit = !!editingSeason;
    const url = '/api/seasons';
    const method = isEdit ? 'PUT' : 'POST';
    const body: any = { name, description, startDate, endDate, status };
    if (isEdit) body.id = editingSeason.id;

    try {
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Gagal menyimpan season.');
      } else {
        setSuccess(isEdit ? 'Season berhasil diperbarui!' : 'Season baru berhasil dibuat!');
        handleCancelEdit();
        fetchSeasons();
      }
    } catch (err) {
      setError('Terjadi kesalahan jaringan.');
    }
  };

  const handleActivateSeason = async (season: any) => {
    const res = await fetch('/api/seasons', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...season, status: 'ACTIVE' }),
    });
    if (res.ok) fetchSeasons();
  };

  return (
    <div className="space-y-8">
      <div className="border-b border-zinc-800 pb-4">
        <h1 className="text-2xl font-black text-white flex items-center gap-2">
          <Trophy className="w-6 h-6 text-kolbak-yellow" />
          <span>MANAJEMEN SEASON</span>
        </h1>
        <p className="text-zinc-400 text-xs mt-1">
          Kelola season kompetisi. Catatan: Hanya 1 Season yang dapat berstatus <strong>ACTIVE</strong> secara bersamaan.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Form Create/Edit Season */}
        <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6 space-y-4 shadow-lg h-fit">
          <div className="flex items-center justify-between border-b border-zinc-800 pb-3">
            <h2 className="text-base font-extrabold text-white flex items-center gap-2">
              {editingSeason ? <Edit2 className="w-4 h-4 text-kolbak-yellow" /> : <Plus className="w-4 h-4 text-kolbak-yellow" />}
              <span>{editingSeason ? 'EDIT SEASON' : 'TAMBAH SEASON BARU'}</span>
            </h2>
            {editingSeason && (
              <button onClick={handleCancelEdit} className="text-xs text-zinc-400 hover:text-white flex items-center gap-1">
                <X className="w-3.5 h-3.5" /> Batal
              </button>
            )}
          </div>

          {error && <p className="text-xs text-rose-400 bg-rose-950/80 p-3 rounded-lg">{error}</p>}
          {success && <p className="text-xs text-emerald-400 bg-emerald-950/80 p-3 rounded-lg">{success}</p>}

          <form onSubmit={handleSubmit} className="space-y-4 text-xs">
            <div>
              <label className="font-bold text-zinc-300 block mb-1">Nama Season</label>
              <input
                type="text"
                required
                placeholder="Contoh: Season 2026"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="bg-black border border-zinc-700 text-white rounded-xl p-2.5 w-full focus:outline-none focus:border-kolbak-yellow"
              />
            </div>

            <div>
              <label className="font-bold text-zinc-300 block mb-1">Deskripsi</label>
              <textarea
                placeholder="Deskripsi singkat kompetisi..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="bg-black border border-zinc-700 text-white rounded-xl p-2.5 w-full focus:outline-none focus:border-kolbak-yellow"
              />
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="font-bold text-zinc-300 block mb-1">Tanggal Mulai</label>
                <input
                  type="date"
                  required
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  className="bg-black border border-zinc-700 text-white rounded-xl p-2.5 w-full focus:outline-none"
                />
              </div>

              <div>
                <label className="font-bold text-zinc-300 block mb-1">Tanggal Selesai</label>
                <input
                  type="date"
                  required
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                  className="bg-black border border-zinc-700 text-white rounded-xl p-2.5 w-full focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="font-bold text-zinc-300 block mb-1">Status Season</label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value)}
                className="bg-black border border-zinc-700 text-white rounded-xl p-2.5 w-full focus:outline-none font-bold"
              >
                <option value="ACTIVE">ACTIVE (Season Utama Aktif)</option>
                <option value="DRAFT">DRAFT</option>
                <option value="ARCHIVED">ARCHIVED</option>
              </select>
            </div>

            <button
              type="submit"
              className="w-full bg-kolbak-yellow hover:bg-kolbak-yellowHover text-black font-extrabold py-3 rounded-xl shadow-lg transition-all"
            >
              {editingSeason ? 'UPDATE SEASON' : 'SIMPAN SEASON'}
            </button>
          </form>
        </div>

        {/* List Seasons Table */}
        <div className="lg:col-span-2 bg-zinc-900 border border-zinc-800 rounded-2xl p-6 shadow-lg space-y-4">
          <h2 className="text-base font-extrabold text-white">DAFTAR SEASON</h2>
          <div className="space-y-3">
            {seasons.map((s) => (
              <div
                key={s.id}
                className={`bg-zinc-950 border rounded-xl p-4 flex items-center justify-between transition-all ${
                  s.status === 'ACTIVE' ? 'border-kolbak-yellow/80 shadow-md' : 'border-zinc-800'
                }`}
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-white text-base">{s.name}</span>
                    <span
                      className={`text-[10px] font-extrabold px-2.5 py-0.5 rounded-full ${
                        s.status === 'ACTIVE'
                          ? 'bg-kolbak-yellow text-black'
                          : 'bg-zinc-800 text-zinc-400'
                      }`}
                    >
                      {s.status}
                    </span>
                  </div>
                  <p className="text-xs text-zinc-400 mt-1">{s.description || 'Tidak ada deskripsi.'}</p>
                </div>

                <div className="flex items-center gap-3">
                  {s.status !== 'ACTIVE' && (
                    <button
                      onClick={() => handleActivateSeason(s)}
                      className="text-xs bg-zinc-800 hover:bg-zinc-700 text-kolbak-yellow font-bold px-3 py-1.5 rounded-lg border border-zinc-700"
                    >
                      AKTIFKAN
                    </button>
                  )}
                  <button
                    onClick={() => handleEditClick(s)}
                    className="p-2 bg-zinc-800 hover:bg-zinc-700 text-zinc-200 rounded-lg"
                    title="Edit Season"
                  >
                    <Edit2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
