'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { 
  Trophy, 
  Calendar, 
  Users, 
  Radio, 
  PlusCircle, 
  Settings, 
  LogOut, 
  ShieldAlert,
  Activity,
  Layers
} from 'lucide-react';
import { useRouter } from 'next/navigation';

export default function AdminDashboardPage() {
  const router = useRouter();
  const [stats, setStats] = useState<any>({
    activeSeason: null,
    currentGameweek: null,
    totalTeams: 0,
    totalPlayers: 0,
    totalMatches: 0,
    liveMatches: 0,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadAdminData() {
      try {
        const resMe = await fetch('/api/auth/me');
        if (!resMe.ok) {
          router.push('/admin/login');
          return;
        }

        const resSeasons = await fetch('/api/seasons');
        const seasons = await resSeasons.json();
        const activeS = seasons.find((s: any) => s.status === 'ACTIVE');

        const resGw = await fetch('/api/gameweeks');
        const gws = await resGw.json();
        const activeG = gws.find((g: any) => g.status === 'ACTIVE');

        const resTeams = await fetch('/api/teams');
        const teams = await resTeams.json();

        const resPlayers = await fetch('/api/players');
        const players = await resPlayers.json();

        const resMatches = await fetch('/api/matches');
        const matches = await resMatches.json();
        const live = matches.filter((m: any) => m.status === 'LIVE').length;

        setStats({
          activeSeason: activeS?.name || 'Belum Ada',
          currentGameweek: activeG?.name || 'Belum Ada',
          totalTeams: teams.length,
          totalPlayers: players.length,
          totalMatches: matches.length,
          liveMatches: live,
        });
      } catch (err) {
        console.error('Admin dashboard load error:', err);
      } finally {
        setLoading(false);
      }
    }
    loadAdminData();
  }, [router]);

  const handleLogout = async () => {
    await fetch('/api/auth/logout', { method: 'POST' });
    router.push('/admin/login');
    router.refresh();
  };

  return (
    <div className="space-y-8">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-zinc-800 pb-4">
        <div>
          <h1 className="text-2xl font-black text-white flex items-center gap-2">
            <ShieldAlert className="w-6 h-6 text-kolbak-yellow" />
            <span>ADMINISTRATOR DASHBOARD</span>
          </h1>
          <p className="text-zinc-400 text-xs mt-1">Pusat kendali dan manajemen kompetisi KOLBAK APPS.</p>
        </div>

        <button
          onClick={handleLogout}
          className="bg-rose-950/80 hover:bg-rose-900 text-rose-300 border border-rose-800 text-xs font-bold px-4 py-2 rounded-xl transition-colors flex items-center gap-1.5 w-fit"
        >
          <LogOut className="w-4 h-4" />
          <span>LOGOUT ADMIN</span>
        </button>
      </div>

      {/* Metrics Cards Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-4">
        <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-4">
          <span className="text-[11px] text-zinc-400 font-bold block mb-1">SEASON AKTIF</span>
          <span className="text-sm font-black text-kolbak-yellow truncate block">{stats.activeSeason}</span>
        </div>

        <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-4">
          <span className="text-[11px] text-zinc-400 font-bold block mb-1">GAMEWEEK AKTIF</span>
          <span className="text-sm font-black text-kolbak-yellow truncate block">{stats.currentGameweek}</span>
        </div>

        <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-4">
          <span className="text-[11px] text-zinc-400 font-bold block mb-1">TOTAL TIM</span>
          <span className="text-2xl font-black text-white">{stats.totalTeams}</span>
        </div>

        <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-4">
          <span className="text-[11px] text-zinc-400 font-bold block mb-1">TOTAL PEMAIN</span>
          <span className="text-2xl font-black text-white">{stats.totalPlayers}</span>
        </div>

        <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-4">
          <span className="text-[11px] text-zinc-400 font-bold block mb-1">TOTAL MATCH</span>
          <span className="text-2xl font-black text-white">{stats.totalMatches}</span>
        </div>

        <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-4">
          <span className="text-[11px] text-zinc-400 font-bold block mb-1">MATCH LIVE</span>
          <span className="text-2xl font-black text-red-500 flex items-center gap-1">
            {stats.liveMatches}
            {stats.liveMatches > 0 && <Radio className="w-4 h-4 animate-pulse" />}
          </span>
        </div>
      </div>

      {/* Quick Actions Panel */}
      <div className="space-y-4">
        <h2 className="text-lg font-black text-white flex items-center gap-2">
          <PlusCircle className="w-5 h-5 text-kolbak-yellow" />
          <span>AKSI CEPAT MANAJEMEN</span>
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
          <Link
            href="/admin/live"
            className="bg-gradient-to-r from-red-950 to-zinc-900 border border-red-800/80 hover:border-red-600 rounded-2xl p-5 shadow-lg transition-all group hover:scale-[1.02]"
          >
            <Radio className="w-6 h-6 text-red-500 mb-2 group-hover:animate-pulse" />
            <h3 className="font-extrabold text-white text-base">MANAGE LIVE MATCH</h3>
            <p className="text-xs text-red-200/80 mt-1">Input gol, assist & kontrol skor pertandingan live mobile.</p>
          </Link>

          <Link
            href="/admin/seasons"
            className="bg-zinc-900 border border-zinc-800 hover:border-kolbak-yellow rounded-2xl p-5 shadow-md transition-all group hover:scale-[1.02]"
          >
            <Trophy className="w-6 h-6 text-kolbak-yellow mb-2" />
            <h3 className="font-extrabold text-white text-base">MANAJEMEN SEASON</h3>
            <p className="text-xs text-zinc-400 mt-1">Buat season baru & tentukan status aktif kompetisi.</p>
          </Link>

          <Link
            href="/admin/gameweeks"
            className="bg-zinc-900 border border-zinc-800 hover:border-kolbak-yellow rounded-2xl p-5 shadow-md transition-all group hover:scale-[1.02]"
          >
            <Calendar className="w-6 h-6 text-kolbak-yellow mb-2" />
            <h3 className="font-extrabold text-white text-base">MANAJEMEN GAMEWEEK</h3>
            <p className="text-xs text-zinc-400 mt-1">Kelola pekan pertandingan, lokasi venue & tanggal.</p>
          </Link>

          <Link
            href="/admin/matches"
            className="bg-zinc-900 border border-zinc-800 hover:border-kolbak-yellow rounded-2xl p-5 shadow-md transition-all group hover:scale-[1.02]"
          >
            <Layers className="w-6 h-6 text-kolbak-yellow mb-2" />
            <h3 className="font-extrabold text-white text-base">GENERATE FIXTURES</h3>
            <p className="text-xs text-zinc-400 mt-1">Buat jadwal otomatis Round-Robin / fixture manual.</p>
          </Link>
        </div>
      </div>
    </div>
  );
}
