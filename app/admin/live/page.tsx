'use client';

import React, { useState, useEffect } from 'react';
import { Radio, Plus, Trash2, CheckCircle2, RefreshCw, X, AlertTriangle, ShieldAlert, CheckCircle, Trophy } from 'lucide-react';

export default function AdminLiveControllerPage() {
  const [seasons, setSeasons] = useState<any[]>([]);
  const [activeSeasonObj, setActiveSeasonObj] = useState<any>(null);
  const [selectedSeasonId, setSelectedSeasonId] = useState('');

  const [gameweeks, setGameweeks] = useState<any[]>([]);
  const [activeGameweekObj, setActiveGameweekObj] = useState<any>(null);
  const [selectedGameweekId, setSelectedGameweekId] = useState('');

  const [matches, setMatches] = useState<any[]>([]);
  const [selectedMatch, setSelectedMatch] = useState<any>(null);
  const [players, setPlayers] = useState<any[]>([]);

  // Goal Modal State
  const [goalModalOpen, setGoalModalOpen] = useState(false);
  const [scoringTeamId, setScoringTeamId] = useState('');
  const [scorerPlayerId, setScorerPlayerId] = useState('');
  const [assistPlayerId, setAssistPlayerId] = useState('');

  // Finish Confirmation Modal State
  const [finishModalOpen, setFinishModalOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState('');

  // Load Seasons & All Players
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

    fetch('/api/players')
      .then((res) => res.json())
      .then((data) => setPlayers(data));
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

  const findClosestMatch = (matchList: any[]) => {
    if (!matchList || matchList.length === 0) return null;

    // First priority: LIVE match
    const liveMatch = matchList.find((m) => m.status === 'LIVE');
    if (liveMatch) return liveMatch;

    // Second priority: match closest to current date/time
    const now = new Date().getTime();
    let closest = matchList[0];
    let minDiff = Math.abs(new Date(matchList[0].scheduledAt).getTime() - now);

    for (let i = 1; i < matchList.length; i++) {
      const diff = Math.abs(new Date(matchList[i].scheduledAt).getTime() - now);
      if (diff < minDiff) {
        minDiff = diff;
        closest = matchList[i];
      }
    }

    return closest;
  };

  const fetchMatches = async () => {
    if (!selectedSeasonId) return;
    let url = `/api/matches?seasonId=${selectedSeasonId}`;
    if (selectedGameweekId) url += `&gameweekId=${selectedGameweekId}`;

    const res = await fetch(url);
    const data = await res.json();
    setMatches(data);

    if (selectedMatch) {
      const updated = data.find((m: any) => m.id === selectedMatch.id);
      if (updated) setSelectedMatch(updated);
      else setSelectedMatch(findClosestMatch(data));
    } else {
      setSelectedMatch(findClosestMatch(data));
    }
  };

  useEffect(() => {
    if (selectedSeasonId && selectedGameweekId) {
      fetchMatches();
    }
  }, [selectedSeasonId, selectedGameweekId]);

  const openGoalModal = (teamId: string) => {
    setScoringTeamId(teamId);
    setScorerPlayerId('');
    setAssistPlayerId('');
    setGoalModalOpen(true);
  };

  const handleGoalSubmit = async () => {
    if (!scorerPlayerId) return;
    setSubmitting(true);
    setMessage('');

    try {
      const res = await fetch(`/api/matches/${selectedMatch.id}/goals`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          scoringTeamId,
          scorerPlayerId,
          assistPlayerId: assistPlayerId || null,
          minute: 0,
        }),
      });

      if (res.ok) {
        setGoalModalOpen(false);
        fetchMatches();
      } else {
        const err = await res.json();
        setMessage(err.error || 'Gagal mencatat gol.');
      }
    } catch (e) {
      setMessage('Terjadi kesalahan.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteGoal = async (goalId: string) => {
    if (!confirm('Hapus pencatatan gol ini? Skor pertandingan akan berkurang secara otomatis.')) return;
    const res = await fetch(`/api/matches/${selectedMatch.id}/goals?goalId=${goalId}`, {
      method: 'DELETE',
    });
    if (res.ok) fetchMatches();
  };

  const handleFinishMatch = async () => {
    setSubmitting(true);
    const res = await fetch(`/api/matches/${selectedMatch.id}/finish`, {
      method: 'POST',
    });
    if (res.ok) {
      setFinishModalOpen(false);
      fetchMatches();
    }
    setSubmitting(false);
  };

  const handleReopenMatch = async () => {
    if (!confirm('Buka kembali pertandingan untuk mengedit hasil dan skor?')) return;
    const res = await fetch(`/api/matches/${selectedMatch.id}/reopen`, {
      method: 'POST',
    });
    if (res.ok) fetchMatches();
  };

  const currentGameweekObj = gameweeks.find((g) => g.id === selectedGameweekId);
  const currentSeasonObj = seasons.find((s) => s.id === selectedSeasonId);

  const isCurrentSelectionActive =
    currentSeasonObj?.status === 'ACTIVE' && currentGameweekObj?.status === 'ACTIVE';

  const hasAnyActiveStatus = !!activeSeasonObj && !!activeGameweekObj;

  const scoringTeam = selectedMatch?.homeTeamId === scoringTeamId ? selectedMatch?.homeTeam : selectedMatch?.awayTeam;

  return (
    <div className="space-y-6 max-w-2xl mx-auto pb-12">
      {/* Top Header Bar */}
      <div className="flex items-center justify-between border-b border-zinc-800 pb-3">
        <h1 className="text-xl font-black text-white flex items-center gap-2">
          <Radio className="w-5 h-5 text-red-500 animate-pulse" />
          <span>FAST MOBILE LIVE CONTROLLER</span>
        </h1>

        <div className="flex items-center gap-2">
          {/* Season & Gameweek Filter Selector */}
          <div className="flex items-center gap-1.5 bg-zinc-900 px-2.5 py-1 rounded-xl border border-zinc-800 text-xs">
            <select
              value={selectedSeasonId}
              onChange={(e) => setSelectedSeasonId(e.target.value)}
              className="bg-black text-white font-bold rounded px-2 py-0.5 focus:outline-none"
            >
              {seasons.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name} {s.status === 'ACTIVE' ? '(AKTIF)' : ''}
                </option>
              ))}
            </select>
            <select
              value={selectedGameweekId}
              onChange={(e) => setSelectedGameweekId(e.target.value)}
              className="bg-black text-kolbak-yellow font-extrabold rounded px-2 py-0.5 focus:outline-none"
            >
              {gameweeks.map((g) => (
                <option key={g.id} value={g.id}>
                  {g.name} {g.status === 'ACTIVE' ? '(AKTIF)' : ''}
                </option>
              ))}
            </select>
          </div>

          <button onClick={fetchMatches} className="p-2 bg-zinc-900 rounded-lg text-zinc-400 hover:text-white border border-zinc-800">
            <RefreshCw className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Active Gameweek Status Alert Banner */}
      {!hasAnyActiveStatus ? (
        <div className="bg-rose-950/80 border border-rose-800 p-4 rounded-2xl flex items-center gap-3 shadow-md text-xs">
          <ShieldAlert className="w-5 h-5 text-rose-400 shrink-0" />
          <div className="text-rose-200">
            <strong className="font-extrabold block text-sm">BELUM ADA SEASON / GAMEWEEK AKTIF</strong>
            <span>Belum ada Season atau Gameweek berstatus AKTIF.</span>
          </div>
        </div>
      ) : isCurrentSelectionActive ? (
        <div className="bg-zinc-900 border border-emerald-500/40 p-4 rounded-2xl flex items-center gap-3 shadow-md text-xs">
          <CheckCircle className="w-5 h-5 text-emerald-400 shrink-0" />
          <div className="text-zinc-300">
            <span>Live Controller dikhususkan & otomatis tersinkronisasi untuk </span>
            <strong className="text-white font-black">{currentSeasonObj?.name}</strong> &rarr;{' '}
            <strong className="text-kolbak-yellow font-black">{currentGameweekObj?.name} (AKTIF)</strong>
            <span className="text-zinc-400 block font-mono text-[11px] mt-0.5">
              Menampilkan daftar {matches.length} pertandingan pada Gameweek Aktif saat ini.
            </span>
          </div>
        </div>
      ) : (
        <div className="bg-amber-950/60 border border-amber-800 p-4 rounded-2xl flex items-center gap-3 shadow-md text-xs">
          <AlertTriangle className="w-5 h-5 text-amber-400 shrink-0" />
          <div className="text-amber-200">
            <span>Melihat riwayat </span>
            <strong className="text-white font-bold">{currentGameweekObj?.name}</strong>. Season Aktif adalah{' '}
            <strong className="text-white font-bold">{activeSeasonObj?.name}</strong> ({activeGameweekObj?.name}).
          </div>
        </div>
      )}

      {/* Select Match Selector (Scoped to Active Gameweek Matches) */}
      <div className="bg-zinc-900 p-4 rounded-2xl border border-zinc-800 space-y-2">
        <label className="text-xs font-black text-zinc-300 block tracking-wider uppercase">
          PILIH PERTANDINGAN GAMEWEEK AKTIF ({currentGameweekObj?.name || 'GAMEWEEK'}):
        </label>
        {matches.length === 0 ? (
          <p className="text-xs text-zinc-500 italic py-2">
            Belum ada jadwal pertandingan yang dibuat pada Gameweek ini. Silakan ke menu Admin Jadwal untuk generate fixture.
          </p>
        ) : (
          <select
            value={selectedMatch?.id || ''}
            onChange={(e) => {
              const m = matches.find((x) => x.id === e.target.value);
              setSelectedMatch(m);
            }}
            className="w-full bg-black text-kolbak-yellow border border-zinc-700 font-extrabold rounded-xl p-3 text-sm focus:outline-none"
          >
            {matches.map((m, idx) => (
              <option key={m.id} value={m.id}>
                MATCH #{idx + 1}: {m.homeTeam?.name} VS {m.awayTeam?.name} ({m.status}) — ⏰ {new Date(m.scheduledAt).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })} WIB
              </option>
            ))}
          </select>
        )}
      </div>

      {selectedMatch ? (
        <>
          {/* Active Live Score Card */}
          <div className="bg-zinc-900 border-2 border-kolbak-yellow/30 rounded-3xl p-6 shadow-2xl relative overflow-hidden">
            <div className="flex items-center justify-between border-b border-zinc-800 pb-3 mb-4">
              <span className="bg-red-600 text-white font-black text-[11px] px-3 py-1 rounded-full animate-pulse flex items-center gap-1.5">
                <Radio className="w-3.5 h-3.5" />
                <span>{selectedMatch.status}</span>
              </span>

              <span className="text-xs font-mono text-zinc-400 font-bold">
                ⏰ Kickoff: {new Date(selectedMatch.scheduledAt).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })} WIB
              </span>
            </div>

            {/* Score Display */}
            <div className="grid grid-cols-3 items-center text-center my-4">
              {/* Home Team */}
              <div className="space-y-2">
                <div
                  className="w-16 h-16 rounded-full border-2 border-white/30 mx-auto flex items-center justify-center font-black text-white text-base shadow-lg"
                  style={{ backgroundColor: selectedMatch.homeTeam?.color }}
                >
                  {selectedMatch.homeTeam?.shortName}
                </div>
                <h3 className="font-extrabold text-white text-base">{selectedMatch.homeTeam?.name}</h3>
                <button
                  onClick={() => openGoalModal(selectedMatch.homeTeamId)}
                  disabled={selectedMatch.status === 'FINISHED'}
                  className="bg-emerald-600 hover:bg-emerald-500 text-white font-black text-xs px-4 py-2 rounded-xl shadow-lg transition-all active:scale-95 disabled:opacity-50"
                >
                  + GOAL (HOME)
                </button>
              </div>

              {/* Score Numbers */}
              <div className="space-y-1">
                <div className="text-5xl font-black text-kolbak-yellow tracking-wider font-mono">
                  {selectedMatch.homeScore} : {selectedMatch.awayScore}
                </div>
                <span className="text-[10px] text-zinc-500 font-bold tracking-widest block uppercase">
                  SCOREBOARD
                </span>
              </div>

              {/* Away Team */}
              <div className="space-y-2">
                <div
                  className="w-16 h-16 rounded-full border-2 border-white/30 mx-auto flex items-center justify-center font-black text-white text-base shadow-lg"
                  style={{ backgroundColor: selectedMatch.awayTeam?.color }}
                >
                  {selectedMatch.awayTeam?.shortName}
                </div>
                <h3 className="font-extrabold text-white text-base">{selectedMatch.awayTeam?.name}</h3>
                <button
                  onClick={() => openGoalModal(selectedMatch.awayTeamId)}
                  disabled={selectedMatch.status === 'FINISHED'}
                  className="bg-emerald-600 hover:bg-emerald-500 text-white font-black text-xs px-4 py-2 rounded-xl shadow-lg transition-all active:scale-95 disabled:opacity-50"
                >
                  + GOAL (AWAY)
                </button>
              </div>
            </div>

            {/* Goals Log list with Delete Button */}
            <div className="mt-6 border-t border-zinc-800 pt-4 space-y-2">
              <h4 className="text-xs font-extrabold text-zinc-400 tracking-wider uppercase">
                LOG CHRONOLOGY GOL:
              </h4>

              {selectedMatch.goals && selectedMatch.goals.length > 0 ? (
                <div className="space-y-1.5">
                  {selectedMatch.goals.map((g: any) => (
                    <div
                      key={g.id}
                      className="bg-zinc-950 p-2.5 rounded-xl border border-zinc-800 flex items-center justify-between text-xs"
                    >
                      <div className="flex items-center gap-2">
                        <span
                          className="w-2.5 h-2.5 rounded-full"
                          style={{ backgroundColor: g.scoringTeam?.color }}
                        />
                        <span className="font-bold text-white">{g.scorer?.name}</span>
                        {g.assist && <span className="text-zinc-500 text-[11px]">(Assist: {g.assist.name})</span>}
                      </div>

                      <button
                        onClick={() => handleDeleteGoal(g.id)}
                        className="text-zinc-500 hover:text-rose-400 p-1 rounded transition-colors"
                        title="Hapus Gol"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-[11px] text-zinc-500 italic py-2">Belum ada pencatatan gol pada laga ini.</p>
              )}
            </div>

            {/* Finish / Reopen Action Buttons */}
            <div className="mt-6 border-t border-zinc-800 pt-4 flex gap-3">
              {selectedMatch.status !== 'FINISHED' ? (
                <button
                  onClick={() => setFinishModalOpen(true)}
                  className="flex-1 bg-rose-600 hover:bg-rose-500 text-white font-black py-3 rounded-xl shadow-lg transition-all text-xs tracking-wider uppercase"
                >
                  SELESAIKAN PERTANDINGAN INI
                </button>
              ) : (
                <button
                  onClick={handleReopenMatch}
                  className="flex-1 bg-zinc-800 hover:bg-zinc-700 text-kolbak-yellow font-black py-3 rounded-xl shadow transition-all text-xs tracking-wider uppercase border border-zinc-700"
                >
                  BUKA KEMBALI PERTANDINGAN
                </button>
              )}
            </div>
          </div>
        </>
      ) : (
        <div className="bg-zinc-900 border border-zinc-800 rounded-3xl p-8 text-center text-zinc-500 text-xs">
          Belum ada pertandingan yang dipilih atau belum ada jadwal pertandingan pada Gameweek Aktif ini.
        </div>
      )}

      {/* Goal Entry Modal */}
      {goalModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-zinc-900 border border-zinc-800 rounded-3xl max-w-md w-full p-6 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between border-b border-zinc-800 pb-3">
              <h3 className="font-extrabold text-white text-base">
                INPUT GOL UNTUK {scoringTeam?.name?.toUpperCase()}
              </h3>
              <button onClick={() => setGoalModalOpen(false)} className="text-zinc-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            {message && <p className="text-xs text-rose-400 bg-rose-950 p-2.5 rounded-xl">{message}</p>}

            <div className="space-y-3 text-xs">
              <div>
                <label className="font-bold text-zinc-300 block mb-1">Pencetak Gol (Scorer)</label>
                <select
                  value={scorerPlayerId}
                  onChange={(e) => setScorerPlayerId(e.target.value)}
                  className="w-full bg-black text-white border border-zinc-700 rounded-xl p-2.5 focus:outline-none"
                >
                  <option value="">-- Pilih Pencetak Gol --</option>
                  {players.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="font-bold text-zinc-300 block mb-1">Pemberi Assist (Opsional)</label>
                <select
                  value={assistPlayerId}
                  onChange={(e) => setAssistPlayerId(e.target.value)}
                  className="w-full bg-black text-white border border-zinc-700 rounded-xl p-2.5 focus:outline-none"
                >
                  <option value="">-- Tanpa Assist --</option>
                  {players.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="flex gap-2 pt-2">
              <button
                onClick={() => setGoalModalOpen(false)}
                className="flex-1 bg-zinc-800 hover:bg-zinc-700 text-zinc-300 font-bold py-2.5 rounded-xl"
              >
                Batal
              </button>
              <button
                onClick={handleGoalSubmit}
                disabled={submitting || !scorerPlayerId}
                className="flex-1 bg-kolbak-yellow hover:bg-kolbak-yellowHover text-black font-extrabold py-2.5 rounded-xl shadow disabled:opacity-50"
              >
                {submitting ? 'Menyimpan...' : 'SIMPAN GOL'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Finish Confirmation Modal */}
      {finishModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-zinc-900 border border-zinc-800 rounded-3xl max-w-md w-full p-6 space-y-4 shadow-2xl text-center">
            <CheckCircle2 className="w-12 h-12 text-rose-500 mx-auto" />
            <h3 className="font-extrabold text-white text-lg">Selesaikan Pertandingan Ini?</h3>
            <p className="text-xs text-zinc-400">
              Pertandingan akan ditandai selesai. Skor akhir {selectedMatch?.homeScore} : {selectedMatch?.awayScore} akan langsung memperbarui Klasemen Liga secara otomatis.
            </p>

            <div className="flex gap-3 pt-3">
              <button
                onClick={() => setFinishModalOpen(false)}
                className="flex-1 bg-zinc-800 hover:bg-zinc-700 text-zinc-300 font-bold py-3 rounded-xl"
              >
                Batal
              </button>
              <button
                onClick={handleFinishMatch}
                disabled={submitting}
                className="flex-1 bg-rose-600 hover:bg-rose-500 text-white font-extrabold py-3 rounded-xl shadow disabled:opacity-50"
              >
                {submitting ? 'Selesai...' : 'YA, SELESAIKAN'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
