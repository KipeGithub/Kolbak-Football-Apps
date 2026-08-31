'use client';

import React, { useState, useEffect } from 'react';
import { ClipboardCheck, ExternalLink, Save } from 'lucide-react';

export default function AdminAttendancePage() {
  const [googleFormUrl, setGoogleFormUrl] = useState('');
  const [description, setDescription] = useState('');
  const [isActive, setIsActive] = useState(true);
  const [message, setMessage] = useState('');

  useEffect(() => {
    fetch('/api/attendance')
      .then((res) => res.json())
      .then((data) => {
        if (data) {
          setGoogleFormUrl(data.googleFormUrl || '');
          setDescription(data.description || '');
          setIsActive(data.isActive !== false);
        }
      });
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage('');

    const res = await fetch('/api/attendance', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ googleFormUrl, description, isActive }),
    });

    if (res.ok) {
      setMessage('Pengaturan link absensi berhasil disimpan!');
    }
  };

  return (
    <div className="max-w-xl mx-auto space-y-6">
      <div className="border-b border-zinc-800 pb-4">
        <h1 className="text-2xl font-black text-white flex items-center gap-2">
          <ClipboardCheck className="w-6 h-6 text-kolbak-yellow" />
          <span>PENGATURAN LINK ABSENSI</span>
        </h1>
        <p className="text-zinc-400 text-xs mt-1">
          Kelola URL Google Form absensi yang dapat diakses oleh pemain dan publik.
        </p>
      </div>

      <div className="bg-zinc-900 border border-zinc-800 rounded-3xl p-6 space-y-4 shadow-xl">
        {message && <p className="text-xs text-emerald-400 bg-emerald-950/80 p-3 rounded-xl">{message}</p>}

        <form onSubmit={handleSubmit} className="space-y-4 text-xs">
          <div>
            <label className="font-bold text-zinc-300 block mb-1">Google Form URL</label>
            <input
              type="url"
              required
              placeholder="https://forms.gle/..."
              value={googleFormUrl}
              onChange={(e) => setGoogleFormUrl(e.target.value)}
              className="bg-black border border-zinc-700 text-white rounded-xl p-3 w-full focus:outline-none focus:border-kolbak-yellow"
            />
          </div>

          <div>
            <label className="font-bold text-zinc-300 block mb-1">Deskripsi Absensi</label>
            <textarea
              rows={3}
              placeholder="Formulir Absensi Pertandingan KOLBAK Season 2026..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="bg-black border border-zinc-700 text-white rounded-xl p-3 w-full focus:outline-none focus:border-kolbak-yellow"
            />
          </div>

          <div className="flex items-center gap-2 pt-1">
            <input
              type="checkbox"
              id="activeCheck"
              checked={isActive}
              onChange={(e) => setIsActive(e.target.checked)}
              className="w-4 h-4 rounded text-kolbak-yellow bg-black border-zinc-700 focus:ring-0"
            />
            <label htmlFor="activeCheck" className="font-bold text-zinc-300 text-xs cursor-pointer">
              Aktifkan Tombol Absensi di Halaman Publik
            </label>
          </div>

          <button
            type="submit"
            className="w-full bg-kolbak-yellow hover:bg-kolbak-yellowHover text-black font-extrabold py-3.5 rounded-xl shadow-lg transition-all flex items-center justify-center gap-2"
          >
            <Save className="w-4 h-4" />
            <span>SIMPAN LINK ABSENSI</span>
          </button>
        </form>
      </div>
    </div>
  );
}
