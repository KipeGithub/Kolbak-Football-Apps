'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { ScoreBoard } from '@/components/ScoreBoard';
import { LeaderboardTable } from '@/components/LeaderboardTable';
import { Calendar, Radio, ClipboardCheck, ArrowRight, Activity, Trophy } from 'lucide-react';

export default function HomePage() {
  const [seasons, setSeasons] = useState<any[]>([]);
  const [selectedSeasonId, setSelectedSeasonId] = useState<string>('');
  const [activeSeasonName, setActiveSeasonName] = useState<string>('');
  const [gameweeks, setGameweeks] = useState<any[]>([]);
  const [selectedGameweekId, setSelectedGameweekId] = useState<string>('');
  const [matches, setMatches] = useState<any[]>([]);
  const [topScorers, setTopScorers] = useState<any[]>([]);
  const [topAssists, setTopAssists] = useState<any[]>([]);
  const [attendance, setAttendance] = useState<any>(null);

  // Load Seasons & Active Season
  useEffect(() => {
    async function loadData() {
      try {
        const resSeasons = await fetch('/api/seasons');
        const seasonsData = await resSeasons.json();
        setSeasons(seasonsData);

        const activeSeason = seasonsData.find((s: any) => s.status === 'ACTIVE') || seasonsData[0];
        if (activeSeason) {
          setSelectedSeasonId(activeSeason.id);
          setActiveSeasonName(activeSeason.name);

          const resGw = await fetch(`/api/gameweeks?seasonId=${activeSeason.id}`);
          const gwData = await resGw.json();
          setGameweeks(gwData);

          const activeGw = gwData.find((g: any) => g.status === 'ACTIVE') || gwData[0];
          if (activeGw) setSelectedGameweekId(activeGw.id);

          // Fetch Active Season Top Scorers & Top Assists
          const resStats = await fetch(`/api/statistics?seasonId=${activeSeason.id}`);
          const statsData = await resStats.json();
          setTopScorers(statsData.topScorers || []);
          setTopAssists(statsData.topAssists || []);
        }

        const resAtt = await fetch('/api/attendance');
        setAttendance(await resAtt.json());
      } catch (err) {
        console.error('Failed to load home page data:', err);
      }
    }
    loadData();
  }, []);

  // Fetch matches for selected gameweek/season
  useEffect(() => {
    if (!selectedSeasonId) return;

    async function loadMatches() {
      try {
        let matchUrl = `/api/matches?seasonId=${selectedSeasonId}`;
        if (selectedGameweekId) matchUrl += `&gameweekId=${selectedGameweekId}`;

        const resMatches = await fetch(matchUrl);
        setMatches(await resMatches.json());
      } catch (err) {
        console.error('Failed to fetch matches:', err);
      }
    }
    loadMatches();
  }, [selectedSeasonId, selectedGameweekId]);

  // SSE Live stream listener
  useEffect(() => {
    const eventSource = new EventSource('/api/live/stream');
    eventSource.onmessage = (event) => {
      try {
        const liveMatchesData = JSON.parse(event.data);
        if (Array.isArray(liveMatchesData) && liveMatchesData.length > 0) {
          setMatches((prevMatches) => {
            return prevMatches.map((m) => {
              const liveMatch = liveMatchesData.find((lm: any) => lm.id === m.id);
              return liveMatch ? liveMatch : m;
            });
          });
        }
      } catch (err) {}
    };

    return () => {
      eventSource.close();
    };
  }, []);

  const liveMatches = matches.filter((m) => m.status === 'LIVE');

  return (
    <div className="space-y-8">
      {/* Hero Banner */}
      <div className="relative rounded-3xl bg-gradient-to-r from-zinc-950 via-zinc-900 to-black p-6 sm:p-10 border border-zinc-800 shadow-2xl overflow-hidden">
        <div className="absolute -right-10 -bottom-10 w-64 h-64 bg-kolbak-yellow/10 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="space-y-2 max-w-xl">
            <div className="inline-flex items-center gap-2 bg-kolbak-yellow/10 text-kolbak-yellow text-xs font-bold px-3 py-1 rounded-full border border-kolbak-yellow/20">
              <Activity className="w-3.5 h-3.5" />
              <span>MINI SOCCER MATCH & REALTIME MONITORING</span>
            </div>
            <h1 className="text-3xl sm:text-5xl font-black tracking-tight text-white">
              KOLBAK <span className="text-kolbak-yellow">APPS</span>
            </h1>
            <p className="text-zinc-300 text-sm sm:text-base font-medium italic leading-relaxed">
              &quot;Mari olahraga dan hilangkan gundah lara, Jangan serius ini hanya ngesang belaka.&quot;
            </p>
          </div>

          {attendance?.googleFormUrl && (
            <a
              href={attendance.googleFormUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="bg-kolbak-yellow hover:bg-kolbak-yellowHover text-black font-extrabold text-sm px-6 py-3.5 rounded-xl shadow-lg hover:shadow-kolbak-yellow/20 transition-all flex items-center gap-2 group shrink-0"
            >
              <ClipboardCheck className="w-5 h-5" />
              <span>ISI ABSENSI PERTANDINGAN</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </a>
          )}
        </div>
      </div>

      {/* Live Match Notification Ticker */}
      {liveMatches.length > 0 && (
        <div className="bg-red-950/80 border border-red-800/80 rounded-2xl p-4 flex items-center justify-between shadow-lg animate-pulse">
          <div className="flex items-center gap-3">
            <Radio className="w-5 h-5 text-red-500 shrink-0" />
            <div>
              <span className="font-bold text-white text-sm block">ADA PERTANDINGAN SEDANG BERLANGSUNG!</span>
              <span className="text-xs text-red-200">
                {liveMatches[0].homeTeam.name} vs {liveMatches[0].awayTeam.name} ({liveMatches[0].homeScore} - {liveMatches[0].awayScore})
              </span>
            </div>
          </div>
          <Link
            href="/live"
            className="bg-red-600 hover:bg-red-500 text-white font-bold text-xs px-4 py-2 rounded-lg shadow transition-all shrink-0"
          >
            WATCH LIVE
          </Link>
        </div>
      )}

      {/* Filters Bar: Season & Gameweek Selector */}
      <div className="bg-zinc-900/90 border border-zinc-800 p-4 rounded-2xl flex flex-col sm:flex-row items-center justify-between gap-4 shadow-sm">
        <div className="flex items-center gap-2 w-full sm:w-auto">
          <Trophy className="w-5 h-5 text-kolbak-yellow" />
          <span className="font-bold text-sm text-white">SEASON:</span>
          <select
            value={selectedSeasonId}
            onChange={(e) => {
              setSelectedSeasonId(e.target.value);
              const found = seasons.find((s) => s.id === e.target.value);
              if (found) setActiveSeasonName(found.name);
            }}
            className="bg-black border border-zinc-700 text-white text-xs font-bold rounded-lg px-3 py-2 focus:outline-none focus:border-kolbak-yellow"
          >
            {seasons.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name} {s.status === 'ACTIVE' ? '(ACTIVE)' : ''}
              </option>
            ))}
          </select>
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto">
          <Calendar className="w-5 h-5 text-kolbak-yellow" />
          <span className="font-bold text-sm text-white">GAMEWEEK:</span>
          <select
            value={selectedGameweekId}
            onChange={(e) => setSelectedGameweekId(e.target.value)}
            className="bg-black border border-zinc-700 text-white text-xs font-bold rounded-lg px-3 py-2 focus:outline-none focus:border-kolbak-yellow"
          >
            <option value="">Semua Gameweek</option>
            {gameweeks.map((g) => (
              <option key={g.id} value={g.id}>
                {g.name} ({new Date(g.date).toLocaleDateString('id-ID')})
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Matches Grid */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-extrabold text-white flex items-center gap-2">
            <Calendar className="w-5 h-5 text-kolbak-yellow" />
            <span>JADWAL & HASIL PERTANDINGAN</span>
          </h2>
          <Link href="/schedule" className="text-xs text-kolbak-yellow hover:underline font-bold">
            Lihat Semua Jadwal &rarr;
          </Link>
        </div>

        {matches.length === 0 ? (
          <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-8 text-center text-zinc-500 text-sm">
            Belum ada pertandingan pada Gameweek ini.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {matches.map((match) => (
              <ScoreBoard key={match.id} match={match} />
            ))}
          </div>
        )}
      </div>

      {/* Leaderboards Section (Top Scorer & Top Assist for Active Season) */}
      <div className="space-y-4">
        <div className="flex items-center justify-between border-b border-zinc-800 pb-2">
          <h2 className="text-xl font-extrabold text-white flex items-center gap-2">
            <Trophy className="w-5 h-5 text-kolbak-yellow" />
            <span>LEADERBOARD {activeSeasonName || 'SEASON AKTIF'}</span>
          </h2>
        </div>
        <LeaderboardTable topScorers={topScorers} topAssists={topAssists} />
      </div>
    </div>
  );
}
