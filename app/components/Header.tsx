'use client';
import React, { useState } from 'react';
import { Lang, User } from './types';
import { t } from './translations';

interface Props {
  currentUser: User | null;
  lang: Lang;
  setLang: (lang: Lang) => void;
  onLogout: () => void;
  onOpenLogin: () => void;
}

export function Header({ currentUser, lang, setLang, onLogout, onOpenLogin }: Props) {
  const currentLang = t[lang];
  const [logoError, setLogoError] = useState(false);

  return (
    <header className="bg-white/95 backdrop-blur-md border-b border-slate-200/80 shadow-sm sticky top-0 z-30 transition-all">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-2.5 flex justify-between items-center flex-wrap gap-3">
        {/* Brand Logo & Name */}
        <div className="flex items-center space-x-3.5">
          {/* SMIC Logo with Fallback Badge */}
          <div className="flex items-center justify-center">
            {!logoError ? (
              <img
                src="/smic-logo.png"
                alt="SMIC Logo"
                onError={() => setLogoError(true)}
                className="h-9 w-auto object-contain rounded shadow-sm"
              />
            ) : (
              <div className="h-9 px-2.5 rounded bg-[#0B2545] flex items-center justify-center text-white font-black text-sm tracking-wider shadow">
                SMIC
              </div>
            )}
          </div>
          <div>
            <h1 className="text-base sm:text-lg font-black text-[#0B2545] tracking-tight leading-tight">
              {currentLang.company}
            </h1>
            <p className="text-[11px] text-slate-500 font-semibold tracking-wide">
              {currentLang.subTitle}
            </p>
          </div>
        </div>

        {/* Right Section: Language Switcher (TH / EN) + User Info / Login */}
        <div className="flex items-center space-x-3">
          {/* Language Switcher Capsule: TH, EN, JP */}
          <div className="bg-slate-100 p-1 rounded-xl flex items-center space-x-1 text-xs font-bold border border-slate-200 shadow-inner">
            {(['TH', 'EN', 'JP'] as Lang[]).map((l) => (
              <button
                key={l}
                onClick={() => setLang(l)}
                className={`px-3 py-1 rounded-lg transition-all ${
                  lang === l
                    ? 'bg-[#0066CC] text-white shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {l}
              </button>
            ))}
          </div>

          {/* User Badge or Login Button */}
          {currentUser ? (
            <div className="flex items-center space-x-2.5 bg-slate-50 border border-slate-200/80 px-3 py-1 rounded-xl shadow-sm">
              <div className="text-right text-xs">
                <p className="font-bold text-slate-900 leading-tight">
                  {currentUser.full_name} {currentUser.nickname ? `(${currentUser.nickname})` : ''}
                </p>
                <p className="text-slate-500 text-[10px] font-medium">
                  {currentUser.department} •{' '}
                  <span
                    className={`font-bold px-1.5 py-0.2 rounded text-[9px] ${
                      currentUser.role === 'IT'
                        ? 'bg-purple-100 text-purple-700'
                        : currentUser.role === 'Admin'
                        ? 'bg-indigo-100 text-indigo-700'
                        : currentUser.role === 'Driver'
                        ? 'bg-amber-100 text-amber-800'
                        : 'bg-teal-100 text-teal-700'
                    }`}
                  >
                    {currentLang.roles[currentUser.role] || currentUser.role}
                  </span>
                </p>
              </div>
              <button
                onClick={onLogout}
                className="text-xs bg-slate-200 hover:bg-slate-300 text-slate-700 px-2.5 py-1 rounded-lg font-bold transition ml-1"
              >
                {currentLang.logout}
              </button>
            </div>
          ) : (
            <button
              onClick={onOpenLogin}
              className="bg-[#0066CC] hover:bg-[#0052A3] text-white text-xs font-bold px-4 py-2 rounded-xl shadow-md transition"
            >
              {currentLang.login}
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
