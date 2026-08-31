'use client';

import React, { useState, useEffect } from 'react';
import { Calendar, Plus, MapPin, Edit2, X } from 'lucide-react';

export default function AdminGameweeksPage() {
  const [seasons, setSeasons] = useState<any[]>([]);
  const [selectedSeasonId, setSelectedSeasonId] = useState('');
  const [gameweeks, setGameweeks] = useState<any[]>([]);
  const [venues, setVenues] = useState<any[]>([]);
  const [editingGameweek, setEditingGameweek] = useState<any>(null);

  // Form Gameweek
  const [name, setName] = useState('');
  const [number, setNumber] = useState(1);
  const [date, setDate] = useState('');
  const [status, setStatus] = useState('UPCOMING');
  const [description, setDescription] = useState('');

  // Form Venue
  const [venueName, setVenueName] = useState('');
  const [address, setAddress] = useState('');
  const [googleMapsUrl, setGoogleMapsUrl] = useState('');

  const [message, setMessage] = useState('');

  useEffect(() => {
    fetch('/api/seasons')
      .then((res) => res.json())
      .then((data) => {
        setSeasons(data);
        const active = data.find((s: any) => s.status === 'ACTIVE') || data[0];
        if (active) setSelectedSeasonId(active.id);
      });

    fetch('/api/venues')
      .then((res) => res.json())
      .then((data) => setVenues(data));
  }, []);

  const fetchGameweeks = () => {
    if (!selectedSeasonId) return;
    fetch(`/api/gameweeks?seasonId=${selectedSeasonId}`)
      .then((res) => res.json())
      .then((data) => setGameweeks(data));
  };

  useEffect(() => {
    fetchGameweeks();
  }, [selectedSeasonId]);

  const handleEditClick = (g: any) => {
    setEditingGameweek(g);
    setName(g.name);
    setNumber(g.number);
    setDate(new Date(g.date).toISOString().split('T')[0]);
    setStatus(g.status);
    setDescription(g.description || '');
  };

  const handleCancelEdit = () => {
    setEditingGameweek(null);
    setName('');
    setNumber(1);
    setDate('');
    setStatus('UPCOMING');
    setDescription('');
  };

  const handleCreateOrUpdateGameweek = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage('');
    const isEdit = !!editingGameweek;
    const url = '/api/gameweeks';
    const method = isEdit ? 'PUT' : 'POST';
    const body: any = { seasonId: selectedSeasonId, name, number, date, status, description };
    if (isEdit) body.id = editingGameweek.id;

    const res = await fetch(url, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });

    if (res.ok) {
      setMessage(isEdit ? 'Gameweek berhasil diperbarui!' : 'Gameweek berhasil dibuat!');
      handleCancelEdit();
      fetchGameweeks();
    }
  };

  const handleActivateGameweek = async (g: any) => {
    const res = await fetch('/api/gameweeks', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...g, status: 'ACTIVE' }),
    });
    if (res.ok) fetchGameweeks();
  };

  const handleCreateVenue = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch('/api/venues', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: venueName, address, googleMapsUrl }),
    });
    if (res.ok) {
      setVenueName('');
      setAddress('');
      setGoogleMapsUrl('');
      fetch('/api/venues')
        .then((r) => r.json())
        .then((d) => setVenues(d));
    }
  };

  return (
    <div className="space-y-8">
      <div className="border-b border-zinc-800 pb-4 flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-black text-white flex items-center gap-2">
            <Calendar className="w-6 h-6 text-kolbak-yellow" />
            <span>GAMEWEEK & VENUE</span>
          </h1>
          <p className="text-zinc-400 text-xs mt-1">
            Kelola pekan pertandingan. Catatan: Hanya 1 Gameweek yang dapat berstatus <strong>ACTIVE</strong> secara bersamaan.
          </p>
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

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Gameweek Section */}
        <div className="space-y-6">
          <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-zinc-800 pb-3">
              <h2 className="text-base font-extrabold text-white flex items-center gap-2">
                {editingGameweek ? <Edit2 className="w-4 h-4 text-kolbak-yellow" /> : <Plus className="w-4 h-4 text-kolbak-yellow" />}
                <span>{editingGameweek ? 'EDIT GAMEWEEK' : 'TAMBAH GAMEWEEK'}</span>
              </h2>
              {editingGameweek && (
                <button onClick={handleCancelEdit} className="text-xs text-zinc-400 hover:text-white flex items-center gap-1">
                  <X className="w-3.5 h-3.5" /> Batal
                </button>
              )}
            </div>

            {message && <p className="text-xs text-emerald-400 bg-emerald-950/80 p-2.5 rounded-lg">{message}</p>}

            <form onSubmit={handleCreateOrUpdateGameweek} className="space-y-3 text-xs">
              <div className="grid grid-cols-3 gap-2">
                <div className="col-span-2">
                  <label className="font-bold text-zinc-300 block mb-1">Nama Gameweek</label>
                  <input
                    type="text"
                    required
                    placeholder="Gameweek 1"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="bg-black border border-zinc-700 text-white rounded-xl p-2.5 w-full focus:outline-none"
                  />
                </div>
                <div>
                  <label className="font-bold text-zinc-300 block mb-1">Nomor Pekan</label>
                  <input
                    type="number"
                    required
                    value={number}
                    onChange={(e) => setNumber(Number(e.target.value))}
                    className="bg-black border border-zinc-700 text-white rounded-xl p-2.5 w-full focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="font-bold text-zinc-300 block mb-1">Tanggal Pertandingan</label>
                <input
                  type="date"
                  required
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="bg-black border border-zinc-700 text-white rounded-xl p-2.5 w-full focus:outline-none"
                />
              </div>

              <div>
                <label className="font-bold text-zinc-300 block mb-1">Status Gameweek</label>
                <select
                  value={status}
                  onChange={(e) => setStatus(e.target.value)}
                  className="bg-black border border-zinc-700 text-white rounded-xl p-2.5 w-full focus:outline-none font-bold"
                >
                  <option value="ACTIVE">ACTIVE (Gameweek Sedang Berjalan)</option>
                  <option value="UPCOMING">UPCOMING</option>
                  <option value="COMPLETED">COMPLETED</option>
                </select>
              </div>

              <button
                type="submit"
                className="w-full bg-kolbak-yellow hover:bg-kolbak-yellowHover text-black font-extrabold py-2.5 rounded-xl shadow transition-all"
              >
                {editingGameweek ? 'UPDATE GAMEWEEK' : 'SIMPAN GAMEWEEK'}
              </button>
            </form>
          </div>

          <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6 space-y-3">
            <h3 className="font-extrabold text-white text-sm">DAFTAR GAMEWEEK</h3>
            <div className="space-y-2">
              {gameweeks.map((g) => (
                <div key={g.id} className="bg-zinc-950 p-3 rounded-xl border border-zinc-800 flex items-center justify-between text-xs">
                  <div>
                    <span className="font-bold text-white block">{g.name}</span>
                    <span className="text-[11px] text-zinc-400 font-mono">
                      {new Date(g.date).toLocaleDateString('id-ID')}
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    <span
                      className={`font-extrabold px-2.5 py-0.5 rounded-full text-[10px] ${
                        g.status === 'ACTIVE' ? 'bg-kolbak-yellow text-black' : 'bg-zinc-800 text-zinc-300'
                      }`}
                    >
                      {g.status}
                    </span>
                    {g.status !== 'ACTIVE' && (
                      <button
                        onClick={() => handleActivateGameweek(g)}
                        className="bg-zinc-800 hover:bg-zinc-700 text-kolbak-yellow font-bold text-[10px] px-2 py-1 rounded"
                      >
                        AKTIFKAN
                      </button>
                    )}
                    <button onClick={() => handleEditClick(g)} className="p-1.5 bg-zinc-800 hover:bg-zinc-700 text-zinc-300 rounded">
                      <Edit2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Venue Section */}
        <div className="space-y-6">
          <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6 space-y-4">
            <h2 className="text-base font-extrabold text-white flex items-center gap-2">
              <MapPin className="w-4 h-4 text-kolbak-yellow" />
              <span>TAMBAH VENUE / LAPANGAN</span>
            </h2>

            <form onSubmit={handleCreateVenue} className="space-y-3 text-xs">
              <div>
                <label className="font-bold text-zinc-300 block mb-1">Nama Lapangan</label>
                <input
                  type="text"
                  required
                  placeholder="KOLBAK Arena Mini Soccer"
                  value={venueName}
                  onChange={(e) => setVenueName(e.target.value)}
                  className="bg-black border border-zinc-700 text-white rounded-xl p-2.5 w-full focus:outline-none"
                />
              </div>

              <div>
                <label className="font-bold text-zinc-300 block mb-1">Alamat Lengkap</label>
                <input
                  type="text"
                  required
                  placeholder="Jl. Sukabirus No. 88, Dayeuhkolot"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  className="bg-black border border-zinc-700 text-white rounded-xl p-2.5 w-full focus:outline-none"
                />
              </div>

              <div>
                <label className="font-bold text-zinc-300 block mb-1">Google Maps URL</label>
                <input
                  type="url"
                  placeholder="https://maps.google.com/?q=..."
                  value={googleMapsUrl}
                  onChange={(e) => setGoogleMapsUrl(e.target.value)}
                  className="bg-black border border-zinc-700 text-white rounded-xl p-2.5 w-full focus:outline-none"
                />
              </div>

              <button
                type="submit"
                className="w-full bg-kolbak-yellow hover:bg-kolbak-yellowHover text-black font-extrabold py-2.5 rounded-xl shadow transition-all"
              >
                SIMPAN VENUE
              </button>
            </form>
          </div>

          <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6 space-y-3">
            <h3 className="font-extrabold text-white text-sm">DAFTAR VENUE</h3>
            <div className="space-y-2">
              {venues.map((v) => (
                <div key={v.id} className="bg-zinc-950 p-3 rounded-xl border border-zinc-800 text-xs">
                  <span className="font-bold text-white block">{v.name}</span>
                  <span className="text-[11px] text-zinc-400 block">{v.address}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
