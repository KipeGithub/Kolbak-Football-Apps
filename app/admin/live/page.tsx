'use client';

import React, { useState, useEffect } from 'react';
import { Radio, Plus, Trash2, CheckCircle2, RefreshCw, X, AlertTriangle } from 'lucide-react';

export default function AdminLiveControllerPage() {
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
    const res = await fetch('/api/matches');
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
    fetchMatches();
    fetch('/api/players')
      .then((res) => res.json())
      .then((data) => setPlayers(data));
  }, []);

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

  const scoringTeam = selectedMatch?.homeTeamId === scoringTeamId ? selectedMatch?.homeTeam : selectedMatch?.awayTeam;

  return (
    <div className="space-y-6 max-w-2xl mx-auto pb-12">
      {/* Header Bar */}
      <div className="flex items-center justify-between border-b border-zinc-800 pb-3">
        <h1 className="text-xl font-black text-white flex items-center gap-2">
          <Radio className="w-5 h-5 text-red-500 animate-pulse" />
          <span>FAST MOBILE LIVE CONTROLLER</span>
        </h1>

        <button onClick={fetchMatches} className="p-2 bg-zinc-900 rounded-lg text-zinc-400 hover:text-white">
          <RefreshCw className="w-4 h-4" />
        </button>
      </div>

      {/* Select Match Selector */}
      <div className="bg-zinc-900 p-3 rounded-2xl border border-zinc-800">
        <label className="text-xs font-bold text-zinc-400 block mb-1">PILIH PERTANDINGAN DIKONTROL:</label>
        <select
          value={selectedMatch?.id || ''}
          onChange={(e) => {
            const found = matches.find((m) => m.id === e.target.value);
            if (found) setSelectedMatch(found);
          }}
          className="bg-black text-white text-sm font-extrabold rounded-xl p-2.5 w-full border border-zinc-700 focus:outline-none focus:border-kolbak-yellow"
        >
          {matches.map((m) => (
            <option key={m.id} value={m.id}>
              [{m.status}] {m.homeTeam.name} vs {m.awayTeam.name} ({m.homeScore}-{m.awayScore})
            </option>
          ))}
        </select>
      </div>

      {selectedMatch && (
        <div className="space-y-6">
          {/* Main Score Controller Card */}
          <div className="bg-zinc-900 border-2 border-zinc-800 rounded-3xl p-5 shadow-2xl space-y-6">
            <div className="flex items-center justify-between text-xs font-bold text-zinc-400">
              <span className="bg-zinc-800 text-kolbak-yellow px-3 py-1 rounded-full font-mono">
                STATUS: {selectedMatch.status}
              </span>
              <span>{selectedMatch.gameweek?.name}</span>
            </div>

            {/* Score Banner — Guaranteed 1-Line Inline Alignment */}
            <div className="flex items-center justify-between gap-2 my-2 py-2 border-y border-zinc-800/80">
              {/* Home Team */}
              <div className="flex flex-1 items-center justify-start gap-2 min-w-0">
                <div
                  className="w-10 h-10 sm:w-12 sm:h-12 rounded-full flex items-center justify-center font-black text-white text-xs sm:text-sm border-2 border-white/20 shrink-0 shadow-md"
                  style={{ backgroundColor: selectedMatch.homeTeam.color }}
                >
                  {selectedMatch.homeTeam.shortName}
                </div>
                <span className="font-extrabold text-white text-xs sm:text-sm truncate">
                  {selectedMatch.homeTeam.name}
                </span>
              </div>

              {/* Score Display Box */}
              <div className="bg-black px-3 py-1.5 rounded-2xl border border-zinc-700 shrink-0 shadow-inner">
                <span className="text-xl sm:text-2xl font-black text-kolbak-yellow whitespace-nowrap">
                  {selectedMatch.homeScore} - {selectedMatch.awayScore}
                </span>
              </div>

              {/* Away Team */}
              <div className="flex flex-1 items-center justify-end gap-2 min-w-0 text-right">
                <span className="font-extrabold text-white text-xs sm:text-sm truncate">
                  {selectedMatch.awayTeam.name}
                </span>
                <div
                  className="w-10 h-10 sm:w-12 sm:h-12 rounded-full flex items-center justify-center font-black text-white text-xs sm:text-sm border-2 border-white/20 shrink-0 shadow-md"
                  style={{ backgroundColor: selectedMatch.awayTeam.color }}
                >
                  {selectedMatch.awayTeam.shortName}
                </div>
              </div>
            </div>

            {/* FAST TOUCH GOAL BUTTONS */}
            {selectedMatch.status !== 'FINISHED' ? (
              <div className="grid grid-cols-2 gap-3 pt-2">
                <button
                  onClick={() => openGoalModal(selectedMatch.homeTeamId)}
                  className="bg-emerald-600 hover:bg-emerald-500 text-white font-black text-xs sm:text-sm py-4 rounded-2xl shadow-xl flex items-center justify-center gap-2 active:scale-95 transition-all"
                >
                  <Plus className="w-5 h-5" />
                  <span>+ GOAL {selectedMatch.homeTeam.shortName}</span>
                </button>

                <button
                  onClick={() => openGoalModal(selectedMatch.awayTeamId)}
                  className="bg-emerald-600 hover:bg-emerald-500 text-white font-black text-xs sm:text-sm py-4 rounded-2xl shadow-xl flex items-center justify-center gap-2 active:scale-95 transition-all"
                >
                  <Plus className="w-5 h-5" />
                  <span>+ GOAL {selectedMatch.awayTeam.shortName}</span>
                </button>
              </div>
            ) : (
              <div className="bg-zinc-950 p-4 rounded-2xl text-center space-y-2 border border-zinc-800">
                <span className="font-extrabold text-zinc-300 text-sm block">PERTANDINGAN SUDAH SELESAI (FINISHED)</span>
                <button
                  onClick={handleReopenMatch}
                  className="bg-zinc-800 hover:bg-zinc-700 text-kolbak-yellow font-bold text-xs px-4 py-2 rounded-xl border border-zinc-700"
                >
                  EDIT RESULT (BUKA KEMBALI)
                </button>
              </div>
            )}

            {/* FINISH MATCH ACTION */}
            {selectedMatch.status !== 'FINISHED' && (
              <button
                onClick={() => setFinishModalOpen(true)}
                className="w-full bg-zinc-800 hover:bg-zinc-700 text-rose-400 font-extrabold text-xs py-3 rounded-xl border border-rose-900/50 transition-colors flex items-center justify-center gap-2"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>SELESAIKAN PERTANDINGAN (FINISH MATCH)</span>
              </button>
            )}
          </div>

          {/* Goal Events Timeline */}
          <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-5 space-y-3">
            <h3 className="font-extrabold text-white text-sm">CATATAN GOL PERTANDINGAN</h3>

            {selectedMatch.goals?.length === 0 ? (
              <p className="text-xs text-zinc-500 text-center py-2">Belum ada gol tercatat.</p>
            ) : (
              <div className="space-y-2">
                {selectedMatch.goals?.map((g: any) => (
                  <div
                    key={g.id}
                    className="bg-zinc-950 p-3 rounded-xl border border-zinc-800 flex items-center justify-between text-xs"
                  >
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-white">⚽ {g.scorer?.nickname || g.scorer?.name}</span>
                      <span className="text-zinc-500 text-[11px]">({g.scoringTeam?.name})</span>
                      {g.assist && (
                        <span className="text-zinc-400 text-[11px]">Assist: {g.assist?.nickname || g.assist?.name}</span>
                      )}
                    </div>

                    {selectedMatch.status !== 'FINISHED' && (
                      <button
                        onClick={() => handleDeleteGoal(g.id)}
                        className="text-rose-400 hover:text-rose-300 p-1.5 bg-rose-950/50 rounded-lg"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* INPUT GOAL MODAL */}
      {goalModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-zinc-900 border-2 border-kolbak-yellow rounded-3xl p-6 max-w-md w-full space-y-4 shadow-2xl relative">
            <div className="flex items-center justify-between border-b border-zinc-800 pb-3">
              <h3 className="font-black text-white text-base flex items-center gap-2">
                <span>INPUT GOL</span>
                <span className="text-kolbak-yellow">{scoringTeam?.name}</span>
              </h3>
              <button onClick={() => setGoalModalOpen(false)} className="text-zinc-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            {message && <p className="text-xs text-rose-400 bg-rose-950 p-2.5 rounded-lg">{message}</p>}

            <div className="space-y-4 text-xs">
              <div>
                <label className="font-bold text-zinc-300 block mb-1">Pilih Pemain Pencetak Gol (Scorer)</label>
                <select
                  value={scorerPlayerId}
                  onChange={(e) => setScorerPlayerId(e.target.value)}
                  className="bg-black border border-zinc-700 text-white text-sm font-bold rounded-xl p-3 w-full focus:outline-none focus:border-kolbak-yellow"
                >
                  <option value="">-- PILIH SCORER --</option>
                  {players.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name} {p.jerseyNumber ? `(#${p.jerseyNumber})` : ''}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="font-bold text-zinc-300 block mb-1">Pilih Pemain Assist (Opsional)</label>
                <select
                  value={assistPlayerId}
                  onChange={(e) => setAssistPlayerId(e.target.value)}
                  className="bg-black border border-zinc-700 text-white text-sm rounded-xl p-3 w-full focus:outline-none"
                >
                  <option value="">-- TANPA ASSIST --</option>
                  {players
                    .filter((p) => p.id !== scorerPlayerId)
                    .map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.name} {p.jerseyNumber ? `(#${p.jerseyNumber})` : ''}
                      </option>
                    ))}
                </select>
              </div>

              <button
                onClick={handleGoalSubmit}
                disabled={submitting || !scorerPlayerId}
                className="w-full bg-kolbak-yellow hover:bg-kolbak-yellowHover text-black font-extrabold text-base py-3.5 rounded-2xl shadow-xl transition-all disabled:opacity-50 mt-2"
              >
                {submitting ? 'MENYIMPAN GOL...' : 'SUBMIT GOL (SKOR UPDATE)'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* FINISH CONFIRMATION MODAL */}
      {finishModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-zinc-900 border border-zinc-800 rounded-3xl p-6 max-w-sm w-full space-y-4 text-center">
            <AlertTriangle className="w-10 h-10 text-kolbak-yellow mx-auto" />
            <h3 className="font-black text-white text-lg">KONFIRMASI FINISH MATCH</h3>
            <p className="text-xs text-zinc-400">
              Apakah Anda yakin ingin menyelesaikan pertandingan dengan skor akhir{' '}
              <strong className="text-white">
                {selectedMatch.homeScore} - {selectedMatch.awayScore}
              </strong>
              ? Data klasemen dan statistik pemain akan langsung diperbarui.
            </p>

            <div className="flex gap-2 pt-2 text-xs font-bold">
              <button
                onClick={() => setFinishModalOpen(false)}
                className="w-1/2 bg-zinc-800 text-zinc-300 py-3 rounded-xl"
              >
                BATAL
              </button>
              <button
                onClick={handleFinishMatch}
                disabled={submitting}
                className="w-1/2 bg-kolbak-yellow text-black py-3 rounded-xl font-extrabold shadow"
              >
                SELESAIKAN!
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
