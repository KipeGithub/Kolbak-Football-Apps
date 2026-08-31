'use client';

import React, { useState, useEffect } from 'react';
import { ClipboardCheck, ExternalLink, ShieldCheck } from 'lucide-react';

export default function AttendancePage() {
  const [attendance, setAttendance] = useState<any>(null);

  useEffect(() => {
    fetch('/api/attendance')
      .then((res) => res.json())
      .then((data) => setAttendance(data));
  }, []);

  return (
    <div className="max-w-2xl mx-auto my-8 space-y-6">
      <div className="bg-zinc-900 border border-zinc-800 rounded-3xl p-8 text-center space-y-6 shadow-2xl relative overflow-hidden">
        <div className="w-16 h-16 rounded-full bg-kolbak-yellow/10 border border-kolbak-yellow/30 text-kolbak-yellow flex items-center justify-center mx-auto shadow-inner">
          <ClipboardCheck className="w-8 h-8" />
        </div>

        <div className="space-y-2">
          <h1 className="text-3xl font-black text-white">ABSENSI PERTANDINGAN</h1>
          <p className="text-zinc-400 text-sm">
            {attendance?.description || 'Formulir konfirmasi kehadiran pertandingan mini soccer KOLBAK APPS.'}
          </p>
        </div>

        {attendance?.googleFormUrl ? (
          <div className="space-y-4 pt-2">
            <a
              href={attendance.googleFormUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-3 bg-kolbak-yellow hover:bg-kolbak-yellowHover text-black font-extrabold text-base px-8 py-4 rounded-2xl shadow-xl hover:shadow-kolbak-yellow/20 transition-all scale-105"
            >
              <span>BUKA GOOGLE FORM ABSENSI</span>
              <ExternalLink className="w-5 h-5" />
            </a>

            <div className="flex items-center justify-center gap-1.5 text-xs text-emerald-400 font-semibold pt-2">
              <ShieldCheck className="w-4 h-4" />
              <span>Link Resmi Google Form Terverifikasi Administrator</span>
            </div>
          </div>
        ) : (
          <div className="bg-zinc-950 p-4 rounded-xl text-zinc-500 text-xs">
            Link absensi Google Form belum dikonfigurasi oleh administrator.
          </div>
        )}
      </div>
    </div>
  );
}
