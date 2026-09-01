'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import { useTheme } from './ThemeProvider';
import { 
  Trophy, 
  Calendar, 
  Users, 
  BarChart3, 
  History, 
  ClipboardCheck, 
  ShieldAlert, 
  Sun, 
  Moon, 
  Menu, 
  X,
  Radio
} from 'lucide-react';

export function Navbar() {
  const pathname = usePathname();
  const { theme, toggleTheme } = useTheme();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [hasLiveMatch, setHasLiveMatch] = useState(false);
  const [isAdminLoggedIn, setIsAdminLoggedIn] = useState(false);

  useEffect(() => {
    // Check auth status
    fetch('/api/auth/me')
      .then((res) => res.json())
      .then((data) => {
        if (data.authenticated) setIsAdminLoggedIn(true);
      })
      .catch(() => {});

    // Check if live matches exist
    fetch('/api/matches?status=LIVE')
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data) && data.length > 0) {
          setHasLiveMatch(true);
        }
      })
      .catch(() => {});
  }, [pathname]);

  const publicLinks = [
    { href: '/', label: 'Beranda', icon: Trophy },
    { href: '/schedule', label: 'Jadwal', icon: Calendar },
    { href: '/standings', label: 'Klasemen', icon: BarChart3 },
    { href: '/players', label: 'Pemain', icon: Users },
    { href: '/history', label: 'Riwayat', icon: History },
    { href: '/attendance', label: 'Absensi', icon: ClipboardCheck },
  ];

  const adminLinks = [
    { href: '/admin/dashboard', label: 'Dashboard' },
    { href: '/admin/seasons', label: 'Season' },
    { href: '/admin/gameweeks', label: 'Gameweek' },
    { href: '/admin/teams', label: 'Tim' },
    { href: '/admin/players', label: 'Pemain' },
    { href: '/admin/matches', label: 'Jadwal' },
    { href: '/admin/live', label: 'Live Controller' },
    { href: '/admin/attendance', label: 'Setting Absensi' },
  ];

  const isAdminRoute = pathname.startsWith('/admin') && pathname !== '/admin/login';

  return (
    <header className="sticky top-0 z-50 bg-black/90 dark:bg-black/95 backdrop-blur-md border-b border-kolbak-borderDark text-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo & Brand */}
          <div className="flex items-center space-x-3">
            <Link href="/" className="flex items-center space-x-3 group">
              <div className="relative w-10 h-10 rounded-full overflow-hidden border-2 border-kolbak-yellow shadow-md group-hover:scale-105 transition-transform">
                <Image
                  src="/logo.jpg"
                  alt="KOLBAK APPS Logo"
                  fill
                  className="object-cover"
                  priority
                />
              </div>
              <div className="flex flex-col">
                <span className="font-extrabold text-xl tracking-wider text-kolbak-yellow flex items-center gap-1.5">
                  KOLBAK <span className="text-white text-xs bg-zinc-800 px-1.5 py-0.5 rounded font-mono border border-zinc-700">APPS</span>
                </span>
                <span className="text-[10px] text-zinc-400 font-medium tracking-tight">
                  Mini Soccer Management System
                </span>
              </div>
            </Link>

            {hasLiveMatch && (
              <Link href="/live" className="hidden sm:flex items-center gap-1.5 bg-red-600/90 hover:bg-red-600 text-white text-xs font-bold px-2.5 py-1 rounded-full animate-pulse transition-colors">
                <Radio className="w-3.5 h-3.5" />
                <span>LIVE</span>
              </Link>
            )}
          </div>

          {/* Desktop Navigation Links */}
          <nav className="hidden md:flex items-center space-x-1">
            {!isAdminRoute ? (
              // Public Navigation
              publicLinks.map((link) => {
                const Icon = link.icon;
                const isActive = pathname === link.href;
                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-bold transition-all ${
                      isActive
                        ? 'bg-kolbak-yellow text-black shadow-md'
                        : 'text-zinc-300 hover:text-white hover:bg-zinc-800/80'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5" />
                    <span>{link.label}</span>
                  </Link>
                );
              })
            ) : (
              // Admin Navigation
              adminLinks.map((link) => {
                const isActive = pathname === link.href;
                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    className={`px-3 py-2 rounded-lg text-xs font-bold transition-all ${
                      isActive
                        ? 'bg-kolbak-yellow text-black shadow-md'
                        : 'text-zinc-300 hover:text-white hover:bg-zinc-800/80'
                    }`}
                  >
                    {link.label}
                  </Link>
                );
              })
            )}
          </nav>

          {/* Right Section: Theme Toggle & Admin Link */}
          <div className="flex items-center space-x-3">
            <button
              onClick={toggleTheme}
              suppressHydrationWarning
              className="p-2 rounded-lg bg-zinc-800/80 text-kolbak-yellow hover:bg-zinc-700 transition-colors"
              title="Toggle Light/Dark Mode"
              aria-label="Toggle Theme"
            >
              {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4 text-zinc-900" />}
            </button>

            {/* Admin Login / Logout CTA Button */}
            {!isAdminRoute ? (
              isAdminLoggedIn ? (
                <Link
                  href="/admin/dashboard"
                  className="bg-kolbak-yellow text-black hover:bg-kolbak-yellowHover font-bold text-xs px-3.5 py-2 rounded-lg shadow transition-all flex items-center gap-1.5"
                >
                  <ShieldAlert className="w-4 h-4" />
                  <span>ADMIN DASHBOARD</span>
                </Link>
              ) : (
                <Link
                  href="/admin/login"
                  className="bg-zinc-800 hover:bg-zinc-700 text-zinc-200 hover:text-white text-xs font-bold px-3 py-2 rounded-lg border border-zinc-700 transition-all"
                >
                  LOGIN AS ADMINISTRATOR
                </Link>
              )
            ) : (
              <Link
                href="/"
                className="bg-zinc-800 hover:bg-zinc-700 text-zinc-300 text-xs font-bold px-3 py-2 rounded-lg border border-zinc-700 transition-colors"
              >
                PUBLIC SPECTATOR VIEW
              </Link>
            )}

            {/* Mobile Menu Button */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              suppressHydrationWarning
              className="md:hidden p-2 rounded-lg bg-zinc-800 text-zinc-300 hover:text-white"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer Menu */}
      {mobileMenuOpen && (
        <div className="md:hidden bg-zinc-950 border-b border-zinc-800 px-4 pt-2 pb-4 space-y-1">
          {hasLiveMatch && (
            <Link
              href="/live"
              onClick={() => setMobileMenuOpen(false)}
              className="flex items-center gap-2 bg-red-600 text-white font-bold px-3 py-2 rounded-lg mb-2 text-sm"
            >
              <Radio className="w-4 h-4 animate-pulse" />
              <span>LIVE MATCH MONITORING</span>
            </Link>
          )}

          {!isAdminRoute
            ? publicLinks.map((link) => {
                const Icon = link.icon;
                const isActive = pathname === link.href;
                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    onClick={() => setMobileMenuOpen(false)}
                    className={`flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-sm font-semibold ${
                      isActive ? 'bg-kolbak-yellow text-black' : 'text-zinc-300 hover:bg-zinc-900'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                    <span>{link.label}</span>
                  </Link>
                );
              })
            : adminLinks.map((link) => {
                const isActive = pathname === link.href;
                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    onClick={() => setMobileMenuOpen(false)}
                    className={`block px-3 py-2.5 rounded-lg text-sm font-semibold ${
                      isActive ? 'bg-kolbak-yellow text-black' : 'text-zinc-300 hover:bg-zinc-900'
                    }`}
                  >
                    {link.label}
                  </Link>
                );
              })}
        </div>
      )}
    </header>
  );
}
