'use client';

import React from 'react';
import Image from 'next/image';
import Link from 'next/link';

export function Footer() {
  return (
    <footer className="bg-black border-t border-kolbak-borderDark text-zinc-400 py-8 px-4 mt-auto">
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4 text-center md:text-left">
        <div className="flex items-center space-x-3">
          <div className="relative w-8 h-8 rounded-full overflow-hidden border border-kolbak-yellow">
            <Image src="/logo.jpg" alt="KOLBAK APPS" fill className="object-cover" />
          </div>
          <div>
            <span className="font-bold text-white tracking-wide text-sm block">KOLBAK APPS</span>
            <span className="text-xs text-zinc-500">Mini Soccer League & Real-Time Statistics</span>
          </div>
        </div>

        <div className="text-xs text-zinc-400">
          <span>&copy; {new Date().getFullYear()} KOLBAK APPS. All rights reserved.</span>
          <span className="block md:inline md:ml-2 mt-1 md:mt-0 font-medium">
            Copyright by{' '}
            <a
              href="https://github.com/KipeGithub"
              target="_blank"
              rel="noopener noreferrer"
              className="text-kolbak-yellow hover:underline font-bold transition-all"
            >
              Ikiwww Website Developer
            </a>
          </span>
        </div>
      </div>
    </footer>
  );
}
