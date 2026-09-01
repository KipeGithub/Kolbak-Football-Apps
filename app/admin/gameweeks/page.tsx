'use client';

import React, { useState, useEffect, useRef } from 'react';
import { Calendar, Plus, MapPin, Edit2, X, Search, Navigation, AlertTriangle, ShieldAlert, CheckCircle, Users } from 'lucide-react';

export default function AdminGameweeksPage() {
  const [seasons, setSeasons] = useState<any[]>([]);
  const [activeSeason, setActiveSeason] = useState<any>(null);
  const [selectedSeasonId, setSelectedSeasonId] = useState('');

  const [gameweeks, setGameweeks] = useState<any[]>([]);
  const [venues, setVenues] = useState<any[]>([]);
  const [editingGameweek, setEditingGameweek] = useState<any>(null);

  // Form Gameweek
  const [name, setName] = useState('');
  const [date, setDate] = useState('');
  const [totalTeams, setTotalTeams] = useState<number | ''>(4);
  const [status, setStatus] = useState('ACTIVE');
  const [description, setDescription] = useState('');
  const [gwError, setGwError] = useState('');
  const [message, setMessage] = useState('');

  // Form Venue (Interactive Leaflet Map with Drag/Zoom, Satellite/Roadmap, Indonesia scope, Google Maps URL READ-ONLY)
  const [venueName, setVenueName] = useState('');
  const [lat, setLat] = useState<number>(-6.9745);
  const [lng, setLng] = useState<number>(107.6322);
  const [googleMapsUrl, setGoogleMapsUrl] = useState(`https://maps.google.com/?q=-6.9745,107.6322`);
  const [mapSearch, setMapSearch] = useState('');
  const [recommendations, setRecommendations] = useState<any[]>([]);
  const [showRecommendations, setShowRecommendations] = useState(false);
  const [mapType, setMapType] = useState<'roadmap' | 'satellite'>('roadmap');
  const [venueMessage, setVenueMessage] = useState('');

  const mapContainerRef = useRef<HTMLDivElement>(null);
  const leafletMapRef = useRef<any>(null);
  const markerRef = useRef<any>(null);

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

    fetch('/api/venues')
      .then((res) => res.json())
      .then((data) => setVenues(data));
  }, []);

  // Dynamically load Leaflet CSS & JS for fully interactive drag, zoom & satellite map
  useEffect(() => {
    if (typeof window === 'undefined') return;

    if (!document.getElementById('leaflet-css')) {
      const link = document.createElement('link');
      link.id = 'leaflet-css';
      link.rel = 'stylesheet';
      link.href = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.css';
      document.head.appendChild(link);
    }

    if (!document.getElementById('leaflet-js')) {
      const script = document.createElement('script');
      script.id = 'leaflet-js';
      script.src = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.js';
      script.onload = () => initLeafletMap();
      document.body.appendChild(script);
    } else {
      initLeafletMap();
    }

    function initLeafletMap() {
      const L = (window as any).L;
      if (!L || !mapContainerRef.current) return;

      if (leafletMapRef.current) {
        leafletMapRef.current.remove();
      }

      const map = L.map(mapContainerRef.current, {
        center: [lat, lng],
        zoom: 15,
        zoomControl: true,
        scrollWheelZoom: true,
      });

      const roadmapLayer = L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        maxZoom: 19,
        attribution: 'OpenStreetMap',
      });

      const satelliteLayer = L.tileLayer(
        'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
        {
          maxZoom: 19,
          attribution: 'Esri World Imagery',
        }
      );

      if (mapType === 'satellite') {
        satelliteLayer.addTo(map);
      } else {
        roadmapLayer.addTo(map);
      }

      const marker = L.marker([lat, lng], { draggable: true }).addTo(map);

      marker.on('dragend', () => {
        const position = marker.getLatLng();
        setLat(position.lat);
        setLng(position.lng);
        setGoogleMapsUrl(`https://maps.google.com/?q=${position.lat.toFixed(6)},${position.lng.toFixed(6)}`);
      });

      map.on('click', (e: any) => {
        marker.setLatLng(e.latlng);
        setLat(e.latlng.lat);
        setLng(e.latlng.lng);
        setGoogleMapsUrl(`https://maps.google.com/?q=${e.latlng.lat.toFixed(6)},${e.latlng.lng.toFixed(6)}`);
      });

      leafletMapRef.current = map;
      markerRef.current = marker;
    }
  }, [mapContainerRef.current]);

  // Update Map Position when lat/lng or mapType changes
  useEffect(() => {
    const L = (window as any).L;
    if (!L || !leafletMapRef.current || !markerRef.current) return;

    leafletMapRef.current.setView([lat, lng], 15);
    markerRef.current.setLatLng([lat, lng]);

    leafletMapRef.current.eachLayer((layer: any) => {
      if (layer instanceof L.TileLayer) {
        leafletMapRef.current.removeLayer(layer);
      }
    });

    if (mapType === 'satellite') {
      L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}', {
        maxZoom: 19,
        attribution: 'Esri Satellite',
      }).addTo(leafletMapRef.current);
    } else {
      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        maxZoom: 19,
        attribution: 'OpenStreetMap',
      }).addTo(leafletMapRef.current);
    }
  }, [lat, lng, mapType]);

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
    setTotalTeams(g.season?.teams?.length || 4);
    setDescription(g.description || '');
  };

  const handleCancelEdit = () => {
    setEditingGameweek(null);
    setName('');
    setDate('');
    setTotalTeams(4);
    setStatus('ACTIVE');
    setDescription('');
    setGwError('');
  };

  const handleCreateOrUpdateGameweek = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage('');
    setGwError('');

    if (!activeSeason && !editingGameweek) {
      setGwError('Season Aktif tidak ditemukan. Harap aktifkan Season di menu Season terlebih dahulu.');
      return;
    }

    const targetSeasonId = activeSeason ? activeSeason.id : selectedSeasonId;
    const isEdit = !!editingGameweek;
    const url = '/api/gameweeks';
    const method = isEdit ? 'PUT' : 'POST';
    const body: any = { seasonId: targetSeasonId, name, date, status, description, totalTeams };
    if (isEdit) body.id = editingGameweek.id;

    try {
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });

      const data = await res.json();
      if (res.ok) {
        setMessage(
          isEdit
            ? 'Gameweek dan pembagian Tim berhasil diperbarui!'
            : `Gameweek baru berhasil dibuat! ${totalTeams ? `(+${totalTeams} Tim dibuat otomatis)` : ''}`
        );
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

  // Real-time location search autocomplete SCOPED TO INDONESIA (`countrycodes=id`)
  const handleMapSearchChange = (query: string) => {
    setMapSearch(query);
    if (!query || query.length < 3) {
      setRecommendations([]);
      setShowRecommendations(false);
      return;
    }

    fetch(
      `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(query)}&countrycodes=id&limit=5`,
      {
        headers: {
          'Accept-Language': 'id-ID,id;q=0.9,en;q=0.8',
        },
      }
    )
      .then((res) => res.json())
      .then((data) => {
        if (data && data.length > 0) {
          setRecommendations(data);
          setShowRecommendations(true);
        } else {
          setRecommendations([]);
          setShowRecommendations(false);
        }
      })
      .catch(() => setRecommendations([]));
  };

  const handleSelectRecommendation = (item: any) => {
    const newLat = parseFloat(item.lat);
    const newLng = parseFloat(item.lon);
    setLat(newLat);
    setLng(newLng);
    setMapSearch(item.display_name);
    setGoogleMapsUrl(`https://maps.google.com/?q=${newLat.toFixed(6)},${newLng.toFixed(6)}`);
    setShowRecommendations(false);
    setVenueMessage(`Lokasi terpilih di Indonesia: ${item.display_name.split(',')[0]}`);
  };

  const handleCreateVenue = async (e: React.FormEvent) => {
    e.preventDefault();
    setVenueMessage('');

    const res = await fetch('/api/venues', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: venueName, latitude: lat, longitude: lng, googleMapsUrl }),
    });

    if (res.ok) {
      setVenueName('');
      setVenueMessage('Venue & lokasi Google Maps berhasil disimpan!');
      fetch('/api/venues')
        .then((r) => r.json())
        .then((d) => setVenues(d));
    }
  };

  return (
    <div className="space-y-8">
      {/* Top Banner Header */}
      <div className="border-b border-zinc-800 pb-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-white flex items-center gap-2">
            <Calendar className="w-6 h-6 text-kolbak-yellow" />
            <span>GAMEWEEK & VENUE</span>
          </h1>
          <p className="text-zinc-400 text-xs mt-1">
            Kelola pekan pertandingan, pembagian tim otomatis, dan venue lokasi mini soccer.
          </p>
        </div>

        {/* Filter Season for History View */}
        <div className="flex items-center gap-2 bg-zinc-900 px-3 py-1.5 rounded-xl border border-zinc-800 text-xs">
          <span className="font-bold text-zinc-300">Filter Season:</span>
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

      {/* Active Season Alert Banner */}
      {activeSeason ? (
        <div className="bg-zinc-900 border border-emerald-500/40 p-4 rounded-2xl flex items-center gap-3 shadow-md">
          <CheckCircle className="w-5 h-5 text-emerald-400 shrink-0" />
          <div className="text-xs text-zinc-300">
            <span>Menambahkan Gameweek untuk </span>
            <strong className="text-white font-black text-sm">Season Aktif: {activeSeason.name}</strong>
            <span className="text-zinc-400 block font-mono text-[11px] mt-0.5">
              Rentang Tanggal Season: {new Date(activeSeason.startDate).toLocaleDateString('id-ID')} s/d {new Date(activeSeason.endDate).toLocaleDateString('id-ID')}
            </span>
          </div>
        </div>
      ) : (
        <div className="bg-rose-950/80 border border-rose-800 p-4 rounded-2xl flex items-center gap-3 shadow-md">
          <ShieldAlert className="w-5 h-5 text-rose-400 shrink-0" />
          <div className="text-xs text-rose-200">
            <strong className="font-extrabold block text-sm">SEASON AKTIF BELUM TERSEDIA!</strong>
            <span>Tidak ada Season yang berstatus AKTIF saat ini. Harap aktifkan Season di menu </span>
            <a href="/admin/seasons" className="underline font-bold text-white">
              Manajemen Season
            </a>
            <span> terlebih dahulu sebelum membuat Gameweek baru.</span>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* GAMEWEEK FORM SECTION */}
        <div className="space-y-6">
          <div
            className={`bg-zinc-900 border rounded-2xl p-6 space-y-4 shadow-lg transition-all ${
              !activeSeason && !editingGameweek ? 'opacity-60 border-zinc-800 pointer-events-none' : 'border-zinc-800'
            }`}
          >
            <div className="flex items-center justify-between border-b border-zinc-800 pb-3">
              <h2 className="text-base font-extrabold text-white flex items-center gap-2">
                {editingGameweek ? <Edit2 className="w-4 h-4 text-kolbak-yellow" /> : <Plus className="w-4 h-4 text-kolbak-yellow" />}
                <span>{editingGameweek ? 'EDIT GAMEWEEK' : 'TAMBAH GAMEWEEK BARU'}</span>
              </h2>
              {editingGameweek && (
                <button onClick={handleCancelEdit} className="text-xs text-zinc-400 hover:text-white flex items-center gap-1">
                  <X className="w-3.5 h-3.5" /> Batal
                </button>
              )}
            </div>

            {gwError && (
              <div className="bg-rose-950/80 border border-rose-800 text-rose-300 text-xs p-2.5 rounded-xl flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0" />
                <span>{gwError}</span>
              </div>
            )}

            {message && <p className="text-xs text-emerald-400 bg-emerald-950/80 p-2.5 rounded-lg font-semibold">{message}</p>}

            <form onSubmit={handleCreateOrUpdateGameweek} className="space-y-4 text-xs">
              <div>
                <label className="font-bold text-zinc-300 block mb-1">Nama Gameweek</label>
                <input
                  type="text"
                  required
                  placeholder="Contoh: Gameweek 1"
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
                  Harus berada di antara Tanggal Mulai dan Tanggal Selesai Season yang aktif.
                </span>
              </div>

              <div>
                <label className="font-bold text-zinc-300 block mb-1">Total Pembagian Tim (Jumlah Tim)</label>
                <input
                  type="number"
                  min={2}
                  max={10}
                  required
                  placeholder="4 atau 7"
                  value={totalTeams}
                  onChange={(e) => setTotalTeams(Number(e.target.value))}
                  className="bg-black border border-zinc-700 text-white font-extrabold text-sm rounded-xl p-2.5 w-full focus:outline-none focus:border-kolbak-yellow"
                />
                <span className="text-[10px] text-kolbak-yellow block mt-1 font-mono">
                  ⚡ Misal diinput 7, maka sistem akan membuat 7 Tim secara otomatis dengan warna jersey berbeda.
                </span>
              </div>

              <div>
                <label className="font-bold text-zinc-300 block mb-1">Status Gameweek</label>
                <select
                  value={status}
                  onChange={(e) => setStatus(e.target.value)}
                  className="bg-black border border-zinc-700 text-white rounded-xl p-2.5 w-full focus:outline-none font-bold"
                >
                  <option value="ACTIVE">ACTIVE (Gameweek Utama Berjalan)</option>
                  <option value="UPCOMING">UPCOMING</option>
                  <option value="COMPLETED">COMPLETED</option>
                </select>
              </div>

              <button
                type="submit"
                disabled={!activeSeason && !editingGameweek}
                className="w-full bg-kolbak-yellow hover:bg-kolbak-yellowHover text-black font-extrabold py-3 rounded-xl shadow transition-all disabled:opacity-50"
              >
                {editingGameweek ? 'UPDATE GAMEWEEK & PEMBAGIAN TIM' : 'SIMPAN GAMEWEEK (+ AUTO GENERATE TIM)'}
              </button>
            </form>
          </div>

          {/* Gameweek List */}
          <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6 space-y-3 shadow-lg">
            <h3 className="font-extrabold text-white text-sm">
              DAFTAR GAMEWEEK ({seasons.find((s) => s.id === selectedSeasonId)?.name || 'Season'})
            </h3>
            {gameweeks.length === 0 ? (
              <p className="text-xs text-zinc-500 py-3 text-center">Belum ada Gameweek untuk Season ini.</p>
            ) : (
              <div className="space-y-2">
                {gameweeks.map((g) => {
                  const teamCount = g.season?.teams?.length || 0;
                  return (
                    <div key={g.id} className="bg-zinc-950 p-3.5 rounded-xl border border-zinc-800 flex items-center justify-between text-xs">
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-white text-sm">{g.name}</span>
                          <span className="bg-zinc-800 text-kolbak-yellow text-[10px] font-extrabold px-2 py-0.5 rounded-full flex items-center gap-1">
                            <Users className="w-3 h-3 text-kolbak-yellow" />
                            <span>{teamCount} Tim Pembagian</span>
                          </span>
                        </div>
                        <span className="text-[11px] text-zinc-400 font-mono block">
                          📅 {new Date(g.date).toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
                        </span>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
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
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* VENUE SECTION WITH INTERACTIVE LEAFLET MAP & SEARCH RECOMMENDATIONS (INDONESIA SCOPE) */}
        <div className="space-y-6">
          <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6 space-y-4 shadow-lg">
            <h2 className="text-base font-extrabold text-white flex items-center gap-2">
              <MapPin className="w-4 h-4 text-kolbak-yellow" />
              <span>TAMBAH VENUE & MAPS INTERAKTIF</span>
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

              {/* Search Location & Recommendations Autocomplete Dropdown (Indonesia Scope) */}
              <div className="space-y-3 bg-zinc-950 p-3.5 rounded-xl border border-zinc-800 relative">
                <div className="flex items-center justify-between">
                  <label className="font-bold text-zinc-300 block">Cari Tempat Di Indonesia (Drag & Zoom Map)</label>
                  <div className="flex items-center gap-1 bg-black p-0.5 rounded-lg border border-zinc-800 text-[10px]">
                    <button
                      type="button"
                      onClick={() => setMapType('roadmap')}
                      className={`px-2 py-0.5 rounded font-bold transition-all ${
                        mapType === 'roadmap' ? 'bg-kolbak-yellow text-black' : 'text-zinc-400'
                      }`}
                    >
                      MAPS
                    </button>
                    <button
                      type="button"
                      onClick={() => setMapType('satellite')}
                      className={`px-2 py-0.5 rounded font-bold transition-all ${
                        mapType === 'satellite' ? 'bg-kolbak-yellow text-black' : 'text-zinc-400'
                      }`}
                    >
                      SATELIT
                    </button>
                  </div>
                </div>

                <div className="relative">
                  <div className="relative">
                    <Search className="w-4 h-4 text-zinc-500 absolute left-3 top-3" />
                    <input
                      type="text"
                      placeholder="Cari lokasi di Indonesia (contoh: Sukabirus Bandung)..."
                      value={mapSearch}
                      onChange={(e) => handleMapSearchChange(e.target.value)}
                      onFocus={() => recommendations.length > 0 && setShowRecommendations(true)}
                      className="bg-black border border-zinc-700 text-white text-xs rounded-xl pl-9 pr-4 py-2.5 w-full focus:outline-none focus:border-kolbak-yellow"
                    />
                  </div>

                  {/* Recommendations Autocomplete Floating Dropdown */}
                  {showRecommendations && recommendations.length > 0 && (
                    <div className="absolute top-full left-0 right-0 z-50 mt-1 bg-zinc-900 border border-zinc-700 rounded-xl shadow-2xl overflow-hidden divide-y divide-zinc-800 max-h-48 overflow-y-auto">
                      {recommendations.map((item, idx) => (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => handleSelectRecommendation(item)}
                          className="w-full text-left p-2.5 hover:bg-zinc-800 transition-colors flex items-center gap-2"
                        >
                          <MapPin className="w-3.5 h-3.5 text-kolbak-yellow shrink-0" />
                          <div className="min-w-0">
                            <span className="font-bold text-white text-xs block truncate">
                              {item.display_name.split(',')[0]}
                            </span>
                            <span className="text-[10px] text-zinc-400 truncate block">
                              {item.display_name}
                            </span>
                          </div>
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                {/* FULLY INTERACTIVE LEAFLET MAP CONTAINER (DRAG, ZOOM, PIN PLACEMENT) */}
                <div className="relative w-full h-56 rounded-xl overflow-hidden border border-zinc-800 shadow-inner z-0">
                  <div ref={mapContainerRef} className="w-full h-full rounded-xl" />
                </div>
                <span className="text-[10px] text-zinc-500 block">
                  💡 Tip: Anda dapat menggeser (drag) pin pada peta atau mengklik area peta mana saja untuk mengubah lokasi presisi.
                </span>

                <div className="grid grid-cols-2 gap-2 font-mono text-[11px] text-zinc-400 bg-black p-2 rounded-lg border border-zinc-800">
                  <div>Lat: <span className="text-white font-bold">{lat.toFixed(6)}</span></div>
                  <div>Lng: <span className="text-white font-bold">{lng.toFixed(6)}</span></div>
                </div>
              </div>

              <div>
                <label className="font-bold text-zinc-300 block mb-1">Google Maps URL (READ-ONLY)</label>
                <input
                  type="text"
                  readOnly
                  value={googleMapsUrl}
                  className="bg-zinc-950 border border-zinc-800 text-kolbak-yellow font-mono text-[11px] rounded-xl p-2.5 w-full focus:outline-none cursor-not-allowed"
                />
              </div>

              <button
                type="submit"
                className="w-full bg-kolbak-yellow hover:bg-kolbak-yellowHover text-black font-extrabold py-3 rounded-xl shadow transition-all flex items-center justify-center gap-2"
              >
                <Navigation className="w-4 h-4" />
                <span>SIMPAN VENUE LAPANGAN</span>
              </button>
            </form>
          </div>

          <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6 space-y-3 shadow-lg">
            <h3 className="font-extrabold text-white text-sm">DAFTAR VENUE TERDAFTAR (PERMANEN)</h3>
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
