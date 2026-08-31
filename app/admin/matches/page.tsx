'use client';

import React, { useState, useEffect } from 'react';
import { Layers, Zap, Plus, AlertCircle, CheckCircle } from 'lucide-react';

export default function AdminMatchesPage() {
  const [seasons, setSeasons] = useState<any[]>([]);
  const [selectedSeasonId, setSelectedSeasonId] = useState('');
  const [gameweeks, setGameweeks] = useState<any[]>([]);
  const [selectedGameweekId, setSelectedGameweekId] = useState('');
  const [venues, setVenues] = useState<any[]>([]);
  const [teams, setTeams] = useState<any[]>([]);
  const [matches, setMatches] = useState<any[]>([]);

  // Automatic Round-Robin Generator State
  const [selectedVenueId, setSelectedVenueId] = useState('');
  const [scheduledStartDate, setScheduledStartDate] = useState('');
  const [autoMessage, setAutoMessage] = useState('');

  // Manual Fixture Form
  const [homeTeamId, setHomeTeamId] = useState('');
  const [awayTeamId, setAwayTeamId] = useState('');
  const [manualVenueId, setManualVenueId] = useState('');
  const [manualScheduledAt, setManualScheduledAt] = useState('');
  const [manualError, setManualError] = useState('');
  const [manualSuccess, setManualSuccess] = useState('');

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
      .then((data) => {
        setVenues(data);
        if (data.length > 0) {
          setSelectedVenueId(data[0].id);
          setManualVenueId(data[0].id);
        }
      });
  }, []);

  useEffect(() => {
    if (!selectedSeasonId) return;

    fetch(`/api/gameweeks?seasonId=${selectedSeasonId}`)
      .then((res) => res.json())
      .then((data) => {
        setGameweeks(data);
        if (data.length > 0) setSelectedGameweekId(data[0].id);
      });

    fetch(`/api/teams?seasonId=${selectedSeasonId}`)
      .then((res) => res.json())
      .then((data) => setTeams(data));
  }, [selectedSeasonId]);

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

  const handleGenerateAutoFixtures = async () => {
    setAutoMessage('');
    if (teams.length < 2) {
      setAutoMessage('Minimal 2 tim harus terdaftar pada Season untuk membuat fixture otomatis.');
      return;
    }

    const teamIds = teams.map((t) => t.id);

    const res = await fetch('/api/fixtures/generate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        seasonId: selectedSeasonId,
        gameweekId: selectedGameweekId,
        venueId: selectedVenueId,
        teamIds,
        scheduledStartDate,
      }),
    });

    const data = await res.json();
    if (res.ok) {
      setAutoMessage(`Berhasil membuat ${data.count} jadwal pertandingan round-robin otomatis!`);
      fetchMatches();
    } else {
      setAutoMessage(data.error || 'Gagal generate fixture.');
    }
  };

  const handleCreateManualFixture = async (e: React.FormEvent) => {
    e.preventDefault();
    setManualError('');
    setManualSuccess('');

    const res = await fetch('/api/matches', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        seasonId: selectedSeasonId,
        gameweekId: selectedGameweekId,
        homeTeamId,
        awayTeamId,
        venueId: manualVenueId,
        scheduledAt: manualScheduledAt,
      }),
    });

    const data = await res.json();
    if (res.ok) {
      setManualSuccess('Pertandingan manual berhasil dibuat!');
      setHomeTeamId('');
      setAwayTeamId('');
      fetchMatches();
    } else {
      setManualError(data.error || 'Gagal membuat pertandingan.');
    }
  };

  return (
    <div className="space-y-8">
      <div className="border-b border-zinc-800 pb-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-white flex items-center gap-2">
            <Layers className="w-6 h-6 text-kolbak-yellow" />
            <span>MANAJEMEN FIXTURES & JADWAL</span>
          </h1>
          <p className="text-zinc-400 text-xs mt-1">Generate jadwal otomatis Round-Robin atau buat pertandingan manual.</p>
        </div>

        <div className="flex flex-wrap items-center gap-3 text-xs">
          <div className="flex items-center gap-2 bg-zinc-900 px-3 py-1.5 rounded-xl border border-zinc-800">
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

          <div className="flex items-center gap-2 bg-zinc-900 px-3 py-1.5 rounded-xl border border-zinc-800">
            <span className="font-bold text-zinc-300">Gameweek:</span>
            <select
              value={selectedGameweekId}
              onChange={(e) => setSelectedGameweekId(e.target.value)}
              className="bg-black text-white font-bold rounded px-2 py-1 focus:outline-none"
            >
              {gameweeks.map((g) => (
                <option key={g.id} value={g.id}>
                  {g.name}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Generators Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* OPTION A: AUTOMATIC ROUND ROBIN */}
        <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6 space-y-4 shadow-lg">
          <div className="flex items-center gap-2 border-b border-zinc-800 pb-3">
            <Zap className="w-5 h-5 text-kolbak-yellow" />
            <h2 className="text-base font-extrabold text-white">OPTION A — GENERATE AUTOMATICALLY</h2>
          </div>

          <p className="text-xs text-zinc-400">
            Sistem akan menggunakan algoritma Round-Robin untuk memasangkan {teams.length} tim terdaftar secara adil tanpa duplicate matchup pada Gameweek ini.
          </p>

          {autoMessage && (
            <div className="bg-zinc-950 p-3 rounded-xl border border-zinc-800 text-xs font-semibold text-kolbak-yellow">
              {autoMessage}
            </div>
          )}

          <div className="space-y-3 text-xs">
            <div>
              <label className="font-bold text-zinc-300 block mb-1">Pilih Venue / Lapangan</label>
              <select
                value={selectedVenueId}
                onChange={(e) => setSelectedVenueId(e.target.value)}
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
              <label className="font-bold text-zinc-300 block mb-1">Waktu Mulai Pertandingan Pertama</label>
              <input
                type="datetime-local"
                value={scheduledStartDate}
                onChange={(e) => setScheduledStartDate(e.target.value)}
                className="bg-black border border-zinc-700 text-white rounded-xl p-2.5 w-full focus:outline-none"
              />
            </div>

            <button
              onClick={handleGenerateAutoFixtures}
              className="w-full bg-kolbak-yellow hover:bg-kolbak-yellowHover text-black font-extrabold py-3 rounded-xl shadow-lg transition-all flex items-center justify-center gap-2"
            >
              <Zap className="w-4 h-4" />
              <span>GENERATE ROUND-ROBIN FIXTURES</span>
            </button>
          </div>
        </div>

        {/* OPTION B: MANUAL FIXTURE */}
        <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6 space-y-4 shadow-lg">
          <div className="flex items-center gap-2 border-b border-zinc-800 pb-3">
            <Plus className="w-5 h-5 text-kolbak-yellow" />
            <h2 className="text-base font-extrabold text-white">OPTION B — CREATE FIXTURE MANUALLY</h2>
          </div>

          {manualError && <p className="text-xs text-rose-400 bg-rose-950/80 p-2.5 rounded-lg">{manualError}</p>}
          {manualSuccess && <p className="text-xs text-emerald-400 bg-emerald-950/80 p-2.5 rounded-lg">{manualSuccess}</p>}

          <form onSubmit={handleCreateManualFixture} className="space-y-3 text-xs">
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="font-bold text-zinc-300 block mb-1">Home Team</label>
                <select
                  required
                  value={homeTeamId}
                  onChange={(e) => setHomeTeamId(e.target.value)}
                  className="bg-black border border-zinc-700 text-white rounded-xl p-2.5 w-full focus:outline-none"
                >
                  <option value="">Pilih Home Team</option>
                  {teams.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="font-bold text-zinc-300 block mb-1">Away Team</label>
                <select
                  required
                  value={awayTeamId}
                  onChange={(e) => setAwayTeamId(e.target.value)}
                  className="bg-black border border-zinc-700 text-white rounded-xl p-2.5 w-full focus:outline-none"
                >
                  <option value="">Pilih Away Team</option>
                  {teams.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="font-bold text-zinc-300 block mb-1">Waktu Pertandingan</label>
              <input
                type="datetime-local"
                required
                value={manualScheduledAt}
                onChange={(e) => setManualScheduledAt(e.target.value)}
                className="bg-black border border-zinc-700 text-white rounded-xl p-2.5 w-full focus:outline-none"
              />
            </div>

            <div>
              <label className="font-bold text-zinc-300 block mb-1">Venue</label>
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

            <button
              type="submit"
              className="w-full bg-zinc-800 hover:bg-zinc-700 text-white font-extrabold py-3 rounded-xl border border-zinc-700 transition-all"
            >
              TAMBAH FIXTURE MANUAL
            </button>
          </form>
        </div>
      </div>

      {/* Generated Matches List */}
      <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6 space-y-4 shadow-lg">
        <h2 className="text-base font-extrabold text-white">DAFTAR PERTANDINGAN DIBUAT</h2>

        {matches.length === 0 ? (
          <p className="text-zinc-500 text-xs text-center py-4">Belum ada pertandingan pada Gameweek ini.</p>
        ) : (
          <div className="divide-y divide-zinc-800">
            {matches.map((m) => (
              <div key={m.id} className="py-3 flex items-center justify-between text-xs">
                <div className="flex items-center gap-3">
                  <div className="flex items-center gap-2 font-bold text-white">
                    <span style={{ color: m.homeTeam.color }}>{m.homeTeam.name}</span>
                    <span className="text-zinc-500 font-mono">VS</span>
                    <span style={{ color: m.awayTeam.color }}>{m.awayTeam.name}</span>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <span className="text-zinc-400 font-mono">
                    {new Date(m.scheduledAt).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })}
                  </span>
                  <span className="bg-zinc-800 text-kolbak-yellow font-extrabold px-2.5 py-1 rounded-full">
                    {m.status}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
