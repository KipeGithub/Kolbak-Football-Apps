'use client';

import React, { useState, useEffect } from 'react';
import { Calendar, Play, CheckCircle, Shield, Plus, Clock, MapPin, Zap, RefreshCw, AlertTriangle, ShieldAlert, Trash2, Lock } from 'lucide-react';

export default function AdminMatchesPage() {
  const [seasons, setSeasons] = useState<any[]>([]);
  const [activeSeasonObj, setActiveSeasonObj] = useState<any>(null);
  const [selectedSeasonId, setSelectedSeasonId] = useState('');

  const [gameweeks, setGameweeks] = useState<any[]>([]);
  const [activeGameweekObj, setActiveGameweekObj] = useState<any>(null);
  const [selectedGameweekId, setSelectedGameweekId] = useState('');

  const [teams, setTeams] = useState<any[]>([]);
  const [venues, setVenues] = useState<any[]>([]);
  const [matches, setMatches] = useState<any[]>([]);

  // Auto Generate Form State
  const [selectedVenueId, setSelectedVenueId] = useState('');
  const [bookingStartTime, setBookingStartTime] = useState('19:00');
  const [bookingEndTime, setBookingEndTime] = useState('21:00');
  const [autoMessage, setAutoMessage] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);

  // Clean Matches State
  const [isClearing, setIsClearing] = useState(false);

  // Manual Match Form State
  const [manualHomeTeamId, setManualHomeTeamId] = useState('');
  const [manualAwayTeamId, setManualAwayTeamId] = useState('');
  const [manualVenueId, setManualVenueId] = useState('');
  const [manualTime, setManualTime] = useState('19:00');
  const [manualMessage, setManualMessage] = useState('');

  // Initial Load
  useEffect(() => {
    fetch('/api/seasons')
      .then((res) => res.json())
      .then((data) => {
        setSeasons(data);
        const active = data.find((s: any) => s.status === 'ACTIVE');
        if (active) {
          setActiveSeasonObj(active);
          setSelectedSeasonId(active.id);
        } else if (data.length > 0) {
          setSelectedSeasonId(data[0].id);
        }
      });

    fetch('/api/venues')
      .then((res) => res.json())
      .then((data) => {
        setVenues(data);
        if (data.length > 0) {
          setSelectedVenueId(data[0].id);
          setManualVenueId(data[0].id);
        }
      });
  }, []);

  // Fetch Gameweeks when Season changes
  useEffect(() => {
    if (!selectedSeasonId) return;

    fetch(`/api/gameweeks?seasonId=${selectedSeasonId}`)
      .then((res) => res.json())
      .then((data) => {
        setGameweeks(data);
        const activeGw = data.find((g: any) => g.status === 'ACTIVE');
        if (activeGw) {
          setActiveGameweekObj(activeGw);
          setSelectedGameweekId(activeGw.id);
        } else if (data.length > 0) {
          setSelectedGameweekId(data[0].id);
        } else {
          setSelectedGameweekId('');
        }
      });
  }, [selectedSeasonId]);

  // Fetch Teams specifically for selected Season & Gameweek
  useEffect(() => {
    if (!selectedSeasonId || !selectedGameweekId) return;

    fetch(`/api/teams?seasonId=${selectedSeasonId}&gameweekId=${selectedGameweekId}`)
      .then((res) => res.json())
      .then((data) => {
        setTeams(data);
        if (data.length >= 2) {
          setManualHomeTeamId(data[0].id);
          setManualAwayTeamId(data[1].id);
        }
      });
  }, [selectedSeasonId, selectedGameweekId]);

  const fetchMatches = () => {
    if (!selectedSeasonId) return;
    let url = `/api/matches?seasonId=${selectedSeasonId}`;
    if (selectedGameweekId) url += `&gameweekId=${selectedGameweekId}`;
    fetch(url)
      .then((res) => res.json())
      .then((data) => setMatches(data));
  };

  useEffect(() => {
    fetchMatches();
  }, [selectedSeasonId, selectedGameweekId]);

  const currentGameweekObj = gameweeks.find((g) => g.id === selectedGameweekId);
  const currentSeasonObj = seasons.find((s) => s.id === selectedSeasonId);

  const isCurrentSelectionActive =
    currentSeasonObj?.status === 'ACTIVE' && currentGameweekObj?.status === 'ACTIVE';

  const hasAnyActiveStatus = !!activeSeasonObj && !!activeGameweekObj;

  const handleGenerateAutoFixtures = async () => {
    setAutoMessage('');
    if (matches.length > 0) {
      setAutoMessage('Jadwal pertandingan sudah ada. Silakan bersihkan laga terlebih dahulu jika ingin membuat ulang.');
      return;
    }

    if (teams.length < 2) {
      setAutoMessage('Minimal 2 tim harus terdaftar pada Gameweek ini untuk membuat jadwal otomatis.');
      return;
    }

    setIsGenerating(true);
    const teamIds = teams.map((t) => t.id);

    try {
      const res = await fetch('/api/fixtures/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          seasonId: selectedSeasonId,
          gameweekId: selectedGameweekId,
          venueId: selectedVenueId,
          teamIds,
          bookingStartTime,
          bookingEndTime,
        }),
      });

      const data = await res.json();
      if (res.ok) {
        setAutoMessage(`Berhasil membuat ${data.count} jadwal pertandingan Single Round-Robin!`);
        fetchMatches();
      } else {
        setAutoMessage(data.error || 'Gagal generate fixture.');
      }
    } catch (err) {
      setAutoMessage('Terjadi kesalahan jaringan.');
    } finally {
      setIsGenerating(false);
    }
  };

  const handleCreateManualMatch = async (e: React.FormEvent) => {
    e.preventDefault();
    setManualMessage('');

    if (manualHomeTeamId === manualAwayTeamId) {
      setManualMessage('Tim Home dan Away tidak boleh sama.');
      return;
    }

    // Rematch Check
    const existingMatch = matches.find(
      (m) =>
        (m.homeTeamId === manualHomeTeamId && m.awayTeamId === manualAwayTeamId) ||
        (m.homeTeamId === manualAwayTeamId && m.homeTeamId === manualHomeTeamId)
    );

    if (existingMatch) {
      setManualMessage('Kedua tim ini sudah memiliki jadwal pertandingan di Gameweek ini. Tidak boleh tanding ulang.');
      return;
    }

    if (!selectedGameweekId || !selectedSeasonId) {
      setManualMessage('Pilih Season & Gameweek terlebih dahulu.');
      return;
    }

    const gwObj = gameweeks.find((g) => g.id === selectedGameweekId);
    const gwDateStr = gwObj ? new Date(gwObj.date).toISOString().split('T')[0] : new Date().toISOString().split('T')[0];
    const scheduledAt = new Date(`${gwDateStr}T${manualTime}:00`);

    try {
      const res = await fetch('/api/matches', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          seasonId: selectedSeasonId,
          gameweekId: selectedGameweekId,
          homeTeamId: manualHomeTeamId,
          awayTeamId: manualAwayTeamId,
          venueId: manualVenueId,
          scheduledAt,
        }),
      });

      const data = await res.json();
      if (res.ok) {
        setManualMessage('Pertandingan manual berhasil ditambahkan!');
        fetchMatches();
      } else {
        setManualMessage(data.error || 'Gagal membuat pertandingan.');
      }
    } catch (err) {
      setManualMessage('Terjadi kesalahan jaringan.');
    }
  };

  const handleCleanMatchesDirect = async () => {
    if (!selectedGameweekId) return;

    setIsClearing(true);
    setAutoMessage('');

    try {
      const res = await fetch(`/api/matches?gameweekId=${selectedGameweekId}`, {
        method: 'DELETE',
      });

      const data = await res.json();
      if (res.ok) {
        setMatches([]); // Instant clear in local state!
        setAutoMessage(`Berhasil membersihkan ${data.count || 0} pertandingan pada Gameweek ini! Tombol generate kini terbuka kembali.`);
        fetchMatches();
      } else {
        setAutoMessage(data.error || 'Gagal membersihkan pertandingan.');
      }
    } catch (err) {
      setAutoMessage('Terjadi kesalahan jaringan saat membersihkan pertandingan.');
    } finally {
      setIsClearing(false);
    }
  };

  const hasExistingMatches = matches.length > 0;

  return (
    <div className="space-y-8">
      {/* Top Header Bar */}
      <div className="border-b border-zinc-800 pb-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-white flex items-center gap-2">
            <Calendar className="w-6 h-6 text-kolbak-yellow" />
            <span>MANAJEMEN JADWAL PERTANDINGAN</span>
          </h1>
          <p className="text-zinc-400 text-xs mt-1">
            Generate fixture Single Round-Robin otomatis atau input jadwal pertandingan manual.
          </p>
        </div>

        {/* Filter Selection Bar */}
        <div className="flex flex-wrap items-center gap-3 bg-zinc-900 px-3 py-2 rounded-xl border border-zinc-800 text-xs">
          <div className="flex items-center gap-1.5">
            <span className="font-bold text-zinc-400">Season:</span>
            <select
              value={selectedSeasonId}
              onChange={(e) => setSelectedSeasonId(e.target.value)}
              className="bg-black text-white font-bold rounded-lg px-2.5 py-1 focus:outline-none"
            >
              {seasons.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name} {s.status === 'ACTIVE' ? '(AKTIF)' : ''}
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-center gap-1.5">
            <span className="font-bold text-zinc-400">Gameweek:</span>
            <select
              value={selectedGameweekId}
              onChange={(e) => setSelectedGameweekId(e.target.value)}
              className="bg-black text-kolbak-yellow font-extrabold rounded-lg px-2.5 py-1 focus:outline-none"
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

      {/* Active Status Alert Banner */}
      {!hasAnyActiveStatus ? (
        <div className="bg-rose-950/80 border border-rose-800 p-4 rounded-2xl flex items-center gap-3 shadow-md">
          <ShieldAlert className="w-5 h-5 text-rose-400 shrink-0" />
          <div className="text-xs text-rose-200">
            <strong className="font-extrabold block text-sm">PERHATIAN: BELUM ADA SEASON / GAMEWEEK AKTIF</strong>
            <span>Saat ini belum ada Season atau Gameweek yang berstatus AKTIF. Menunggu Administrator mengaktifkan Season/Gameweek.</span>
          </div>
        </div>
      ) : isCurrentSelectionActive ? (
        <div className="bg-zinc-900 border border-emerald-500/40 p-4 rounded-2xl flex items-center gap-3 shadow-md">
          <CheckCircle className="w-5 h-5 text-emerald-400 shrink-0" />
          <div className="text-xs text-zinc-300">
            <span>Mengatur Jadwal Pertandingan untuk </span>
            <strong className="text-white font-black text-sm">{currentSeasonObj?.name}</strong> &rarr;{' '}
            <strong className="text-kolbak-yellow font-black text-sm">{currentGameweekObj?.name} (AKTIF)</strong>
            <span className="text-zinc-400 block font-mono text-[11px] mt-0.5">
              Terdeteksi {teams.length} Tim Pembagian khusus Gameweek ini.
            </span>
          </div>
        </div>
      ) : (
        <div className="bg-amber-950/60 border border-amber-800 p-4 rounded-2xl flex items-center gap-3 shadow-md">
          <AlertTriangle className="w-5 h-5 text-amber-400 shrink-0" />
          <div className="text-xs text-amber-200">
            <span>Anda sedang melihat riwayat/draft </span>
            <strong className="text-white font-bold">{currentGameweekObj?.name}</strong>. Season Aktif saat ini adalah{' '}
            <strong className="text-white font-bold">{activeSeasonObj?.name}</strong> ({activeGameweekObj?.name}).
          </div>
        </div>
      )}

      {/* Generator & Manual Match Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* OPTION A: AUTO GENERATE FIXTURES */}
        <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6 space-y-4 shadow-lg">
          <div className="border-b border-zinc-800 pb-3">
            <span className="bg-kolbak-yellow text-black font-extrabold text-[10px] px-2 py-0.5 rounded uppercase">
              Opsi A (Rekomendasi)
            </span>
            <h2 className="text-base font-black text-white flex items-center gap-2 mt-1">
              <Zap className="w-4 h-4 text-kolbak-yellow" />
              <span>GENERATE JADWAL PERTANDINGAN OTOMATIS</span>
            </h2>
            <p className="text-zinc-400 text-xs mt-1">
              Sistem akan membuat pertandingan Single Round-Robin antar {teams.length} Tim pada Gameweek ini secara adil tanpa laga tanding ulang.
            </p>
          </div>

          {autoMessage && (
            <p className={`text-xs p-3 rounded-xl font-semibold ${autoMessage.includes('Berhasil') || autoMessage.includes('berhasil') ? 'bg-emerald-950 text-emerald-400 border border-emerald-800' : 'bg-rose-950 text-rose-300 border border-rose-800'}`}>
              {autoMessage}
            </p>
          )}

          <div className="space-y-4 text-xs">
            <div>
              <label className="font-bold text-zinc-300 block mb-1">Pilih Venue / Lapangan</label>
              <select
                value={selectedVenueId}
                onChange={(e) => setSelectedVenueId(e.target.value)}
                disabled={hasExistingMatches}
                className="bg-black border border-zinc-700 text-white rounded-xl p-2.5 w-full focus:outline-none disabled:opacity-50"
              >
                {venues.map((v) => (
                  <option key={v.id} value={v.id}>
                    {v.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="font-bold text-zinc-300 block mb-1">Jam Booking Mulai</label>
                <input
                  type="time"
                  value={bookingStartTime}
                  onChange={(e) => setBookingStartTime(e.target.value)}
                  disabled={hasExistingMatches}
                  className="bg-black border border-zinc-700 text-white rounded-xl p-2.5 w-full focus:outline-none font-mono disabled:opacity-50"
                />
              </div>

              <div>
                <label className="font-bold text-zinc-300 block mb-1">Jam Booking Selesai</label>
                <input
                  type="time"
                  value={bookingEndTime}
                  onChange={(e) => setBookingEndTime(e.target.value)}
                  disabled={hasExistingMatches}
                  className="bg-black border border-zinc-700 text-white rounded-xl p-2.5 w-full focus:outline-none font-mono disabled:opacity-50"
                />
              </div>
            </div>

            <button
              onClick={handleGenerateAutoFixtures}
              disabled={isGenerating || teams.length < 2 || hasExistingMatches}
              className="w-full bg-kolbak-yellow hover:bg-kolbak-yellowHover text-black font-extrabold py-3 rounded-xl shadow-lg transition-all flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {hasExistingMatches ? (
                <>
                  <Lock className="w-4 h-4 text-black" />
                  <span>JADWAL SUDAH DIBUAT ({matches.length} LAGA)</span>
                </>
              ) : (
                <>
                  <RefreshCw className={`w-4 h-4 ${isGenerating ? 'animate-spin' : ''}`} />
                  <span>GENERATE ROUND-ROBIN FIXTURE ({teams.length} TIM)</span>
                </>
              )}
            </button>

            {hasExistingMatches && (
              <span className="text-[10px] text-kolbak-yellow block font-mono">
                🔒 Jadwal pertandingan untuk Gameweek ini sudah dibuat ({matches.length} Pertandingan). Tombol generate dikunci. Silakan klik &quot;Bersihkan Laga Gameweek Ini&quot; jika ingin membuat ulang.
              </span>
            )}
          </div>
        </div>

        {/* OPTION B: MANUAL MATCH CREATION */}
        <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6 space-y-4 shadow-lg">
          <div className="border-b border-zinc-800 pb-3">
            <span className="bg-zinc-800 text-zinc-300 font-extrabold text-[10px] px-2 py-0.5 rounded uppercase">
              Opsi B (Manual)
            </span>
            <h2 className="text-base font-black text-white flex items-center gap-2 mt-1">
              <Plus className="w-4 h-4 text-kolbak-yellow" />
              <span>TAMBAH PERTANDINGAN MANUAL</span>
            </h2>
          </div>

          {manualMessage && (
            <p className={`text-xs p-3 rounded-xl font-semibold ${manualMessage.includes('berhasil') ? 'bg-emerald-950 text-emerald-400 border border-emerald-800' : 'bg-rose-950 text-rose-300 border border-rose-800'}`}>
              {manualMessage}
            </p>
          )}

          <form onSubmit={handleCreateManualMatch} className="space-y-4 text-xs">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="font-bold text-zinc-300 block mb-1">Tim A (Home)</label>
                <select
                  value={manualHomeTeamId}
                  onChange={(e) => setManualHomeTeamId(e.target.value)}
                  className="bg-black border border-zinc-700 text-white font-bold rounded-xl p-2.5 w-full focus:outline-none"
                >
                  {teams.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="font-bold text-zinc-300 block mb-1">Tim B (Away)</label>
                <select
                  value={manualAwayTeamId}
                  onChange={(e) => setManualAwayTeamId(e.target.value)}
                  className="bg-black border border-zinc-700 text-white font-bold rounded-xl p-2.5 w-full focus:outline-none"
                >
                  {teams.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="font-bold text-zinc-300 block mb-1">Pilih Venue / Lapangan</label>
              <select
                value={manualVenueId}
                onChange={(e) => setManualVenueId(e.target.value)}
                className="bg-black border border-zinc-700 text-white rounded-xl p-2.5 w-full focus:outline-none"
              >
                {venues.map((v) => (
                  <option key={v.id} value={v.id}>
                    {v.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="font-bold text-zinc-300 block mb-1">Jam Kickoff</label>
              <input
                type="time"
                value={manualTime}
                onChange={(e) => setManualTime(e.target.value)}
                className="bg-black border border-zinc-700 text-white rounded-xl p-2.5 w-full focus:outline-none font-mono"
              />
            </div>

            <button
              type="submit"
              disabled={teams.length < 2}
              className="w-full bg-zinc-800 hover:bg-zinc-700 text-white font-extrabold py-3 rounded-xl transition-all shadow disabled:opacity-50"
            >
              SIMPAN PERTANDINGAN MANUAL
            </button>
          </form>
        </div>
      </div>

      {/* MATCHES LIST FOR SELECTED GAMEWEEK */}
      <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6 space-y-4 shadow-lg">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-zinc-800 pb-3">
          <div>
            <h2 className="text-base font-black text-white">
              DAFTAR PERTANDINGAN ({currentGameweekObj ? currentGameweekObj.name : 'Gameweek'})
            </h2>
            <span className="text-xs text-zinc-400 font-mono">
              Total {matches.length} Pertandingan Terjadwal
            </span>
          </div>

          {matches.length > 0 && (
            <button
              type="button"
              onClick={handleCleanMatchesDirect}
              disabled={isClearing}
              className="text-xs bg-rose-600 hover:bg-rose-500 text-white font-black px-4 py-2.5 rounded-xl flex items-center justify-center gap-2 transition-all shadow-lg active:scale-95 disabled:opacity-50 cursor-pointer"
            >
              <Trash2 className={`w-4 h-4 ${isClearing ? 'animate-spin' : ''}`} />
              <span>{isClearing ? 'MEMBERSIHKAN...' : 'BERSIHKAN LAGA GAMEWEEK INI'}</span>
            </button>
          )}
        </div>

        {matches.length === 0 ? (
          <p className="text-xs text-zinc-500 py-6 text-center italic">
            Belum ada jadwal pertandingan pada Gameweek ini. Tombol Generate Fixtures siap digunakan!
          </p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {matches.map((m, idx) => (
              <div key={m.id} className="bg-zinc-950 border border-zinc-800 rounded-xl p-4 space-y-3 shadow-sm">
                <div className="flex items-center justify-between text-xs border-b border-zinc-800/80 pb-2">
                  <span className="font-extrabold text-kolbak-yellow">MATCH #{idx + 1}</span>
                  <span className="font-mono text-zinc-400">
                    ⏰ {new Date(m.scheduledAt).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })} WIB
                  </span>
                </div>

                <div className="flex items-center justify-between text-sm py-1">
                  <div className="flex items-center gap-2">
                    <span className="w-3 h-3 rounded-full" style={{ backgroundColor: m.homeTeam?.color }} />
                    <span className="font-extrabold text-white">{m.homeTeam?.name}</span>
                  </div>

                  <span className="font-black text-zinc-500 text-xs px-2">VS</span>

                  <div className="flex items-center gap-2">
                    <span className="font-extrabold text-white">{m.awayTeam?.name}</span>
                    <span className="w-3 h-3 rounded-full" style={{ backgroundColor: m.awayTeam?.color }} />
                  </div>
                </div>

                <div className="text-[11px] text-zinc-500 flex items-center gap-1 border-t border-zinc-800/50 pt-2">
                  <MapPin className="w-3 h-3 text-zinc-400 shrink-0" />
                  <span>{m.venue?.name || 'Venue Lapangan'}</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
