'use client';

import React, { useState, useEffect } from 'react';
import { Calendar, Plus, MapPin, Edit2, X, Search, Navigation, AlertCircle } from 'lucide-react';

export default function AdminGameweeksPage() {
  const [seasons, setSeasons] = useState<any[]>([]);
  const [selectedSeasonId, setSelectedSeasonId] = useState('');
  const [gameweeks, setGameweeks] = useState<any[]>([]);
  const [venues, setVenues] = useState<any[]>([]);
  const [editingGameweek, setEditingGameweek] = useState<any>(null);

  // Form Gameweek (Nomor Pekan Removed)
  const [name, setName] = useState('');
  const [date, setDate] = useState('');
  const [status, setStatus] = useState('UPCOMING');
  const [description, setDescription] = useState('');
  const [gwError, setGwError] = useState('');

  // Form Venue (Alamat Removed, Map/URL Interactive Picker added)
  const [venueName, setVenueName] = useState('');
  const [googleMapsUrl, setGoogleMapsUrl] = useState('');
  const [lat, setLat] = useState<number | ''>(-6.9745);
  const [lng, setLng] = useState<number | ''>(107.6322);
  const [mapSearch, setMapSearch] = useState('');
  const [venueMessage, setVenueMessage] = useState('');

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
    setDate(new Date(g.date).toISOString().split('T')[0]);
    setStatus(g.status);
    setDescription(g.description || '');
  };

  const handleCancelEdit = () => {
    setEditingGameweek(null);
    setName('');
    setDate('');
    setStatus('UPCOMING');
    setDescription('');
    setGwError('');
  };

  const handleCreateOrUpdateGameweek = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage('');
    setGwError('');
    const isEdit = !!editingGameweek;
    const url = '/api/gameweeks';
    const method = isEdit ? 'PUT' : 'POST';
    const body: any = { seasonId: selectedSeasonId, name, date, status, description };
    if (isEdit) body.id = editingGameweek.id;

    try {
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });

      const data = await res.json();
      if (res.ok) {
        setMessage(isEdit ? 'Gameweek berhasil diperbarui!' : 'Gameweek berhasil dibuat!');
        handleCancelEdit();
        fetchGameweeks();
      } else {
        setGwError(data.error || 'Gagal menyimpan Gameweek.');
      }
    } catch (err) {
      setGwError('Terjadi kesalahan jaringan.');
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

  const handleSearchPlaceOnMap = () => {
    if (!mapSearch) return;
    fetch(`https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(mapSearch)}`)
      .then((res) => res.json())
      .then((data) => {
        if (data && data.length > 0) {
          const item = data[0];
          const newLat = parseFloat(item.lat);
          const newLng = parseFloat(item.lon);
          setLat(newLat);
          setLng(newLng);
          setGoogleMapsUrl(`https://maps.google.com/?q=${newLat},${newLng}`);
          setVenueMessage(`Lokasi ditemukan: ${item.display_name.split(',')[0]}`);
        } else {
          setVenueMessage('Lokasi tidak ditemukan. Coba ketik nama tempat yang lebih rinci.');
        }
      })
      .catch(() => setVenueMessage('Gagal mencari lokasi.'));
  };

  const handleCreateVenue = async (e: React.FormEvent) => {
    e.preventDefault();
    setVenueMessage('');
    const finalUrl = googleMapsUrl || (lat && lng ? `https://maps.google.com/?q=${lat},${lng}` : '');

    const res = await fetch('/api/venues', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: venueName, latitude: lat, longitude: lng, googleMapsUrl: finalUrl }),
    });

    if (res.ok) {
      setVenueName('');
      setGoogleMapsUrl('');
      setVenueMessage('Venue berhasil disimpan!');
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
            Kelola pekan pertandingan liga dan lokasi lapangan mini soccer dengan Google Maps.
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
          <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6 space-y-4 shadow-lg">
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

            {gwError && (
              <div className="bg-rose-950/80 border border-rose-800 text-rose-300 text-xs p-2.5 rounded-xl flex items-center gap-2">
                <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
                <span>{gwError}</span>
              </div>
            )}

            {message && <p className="text-xs text-emerald-400 bg-emerald-950/80 p-2.5 rounded-lg">{message}</p>}

            <form onSubmit={handleCreateOrUpdateGameweek} className="space-y-3 text-xs">
              <div>
                <label className="font-bold text-zinc-300 block mb-1">Nama Gameweek</label>
                <input
                  type="text"
                  required
                  placeholder="Gameweek 1"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="bg-black border border-zinc-700 text-white rounded-xl p-2.5 w-full focus:outline-none focus:border-kolbak-yellow"
                />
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
                <span className="text-[10px] text-zinc-500 block mt-1">
                  Satu tanggal pertandingan hanya dapat digunakan untuk 1 Gameweek.
                </span>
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

          <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6 space-y-3 shadow-lg">
            <h3 className="font-extrabold text-white text-sm">DAFTAR GAMEWEEK</h3>
            <div className="space-y-2">
              {gameweeks.map((g) => (
                <div key={g.id} className="bg-zinc-950 p-3 rounded-xl border border-zinc-800 flex items-center justify-between text-xs">
                  <div>
                    <span className="font-bold text-white block">{g.name}</span>
                    <span className="text-[11px] text-zinc-400 font-mono">
                      📅 {new Date(g.date).toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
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

        {/* Venue Section (Interactive Google Maps Search & URL) */}
        <div className="space-y-6">
          <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6 space-y-4 shadow-lg">
            <h2 className="text-base font-extrabold text-white flex items-center gap-2">
              <MapPin className="w-4 h-4 text-kolbak-yellow" />
              <span>TAMBAH VENUE & GOOGLE MAPS</span>
            </h2>

            {venueMessage && <p className="text-xs text-kolbak-yellow bg-zinc-950 p-2.5 rounded-lg border border-zinc-800">{venueMessage}</p>}

            <form onSubmit={handleCreateVenue} className="space-y-4 text-xs">
              <div>
                <label className="font-bold text-zinc-300 block mb-1">Nama Lapangan / Venue</label>
                <input
                  type="text"
                  required
                  placeholder="Contoh: KOLBAK Arena Mini Soccer"
                  value={venueName}
                  onChange={(e) => setVenueName(e.target.value)}
                  className="bg-black border border-zinc-700 text-white rounded-xl p-2.5 w-full focus:outline-none focus:border-kolbak-yellow"
                />
              </div>

              {/* Interactive Search Location */}
              <div className="space-y-2 bg-zinc-950 p-3 rounded-xl border border-zinc-800">
                <label className="font-bold text-zinc-300 block">Cari Tempat Di Peta (OpenStreetMap / Google Maps Search)</label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    placeholder="Contoh: Sukabirus Bandung"
                    value={mapSearch}
                    onChange={(e) => setMapSearch(e.target.value)}
                    className="bg-black border border-zinc-700 text-white rounded-lg p-2 w-full focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={handleSearchPlaceOnMap}
                    className="bg-zinc-800 hover:bg-zinc-700 text-kolbak-yellow font-bold px-3 py-2 rounded-lg flex items-center gap-1 shrink-0"
                  >
                    <Search className="w-3.5 h-3.5" />
                    <span>CARI</span>
                  </button>
                </div>

                <div className="grid grid-cols-2 gap-2 pt-1 font-mono text-[11px] text-zinc-400">
                  <div>Lat: <span className="text-white">{lat || '-'}</span></div>
                  <div>Lng: <span className="text-white">{lng || '-'}</span></div>
                </div>
              </div>

              <div>
                <label className="font-bold text-zinc-300 block mb-1">Google Maps URL</label>
                <input
                  type="url"
                  placeholder="https://maps.google.com/?q=..."
                  value={googleMapsUrl || (lat && lng ? `https://maps.google.com/?q=${lat},${lng}` : '')}
                  onChange={(e) => setGoogleMapsUrl(e.target.value)}
                  className="bg-black border border-zinc-700 text-white rounded-xl p-2.5 w-full focus:outline-none"
                />
              </div>

              <button
                type="submit"
                className="w-full bg-kolbak-yellow hover:bg-kolbak-yellowHover text-black font-extrabold py-2.5 rounded-xl shadow transition-all flex items-center justify-center gap-2"
              >
                <Navigation className="w-4 h-4" />
                <span>SIMPAN LAPANGAN & MAPS</span>
              </button>
            </form>
          </div>

          <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6 space-y-3 shadow-lg">
            <h3 className="font-extrabold text-white text-sm">DAFTAR VENUE TERDAFTAR</h3>
            <div className="space-y-2">
              {venues.map((v) => (
                <div key={v.id} className="bg-zinc-950 p-3 rounded-xl border border-zinc-800 text-xs flex justify-between items-center">
                  <div>
                    <span className="font-bold text-white block">{v.name}</span>
                    {v.googleMapsUrl && (
                      <a href={v.googleMapsUrl} target="_blank" rel="noopener noreferrer" className="text-kolbak-yellow hover:underline text-[11px] font-semibold">
                        📍 Buka Google Maps
                      </a>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
