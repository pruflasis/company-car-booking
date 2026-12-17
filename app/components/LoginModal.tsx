'use client';
import React, { useState } from 'react';
import { Lang, User } from './types';
import { t } from './translations';

interface Props {
  users: User[];
  onLogin: (user: User) => void;
  lang: Lang;
}

export function LoginModal({ users, onLogin, lang }: Props) {
  const currentLang = t[lang];
  const [employeeId, setEmployeeId] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [logoError, setLogoError] = useState(false);

  // ควบคุมการแสดงผล Demo Quick Switch ผ่าน Vercel Env Vars (ซ่อน IT ถาวร)
  const showDemoQuickSwitch = process.env.NEXT_PUBLIC_SHOW_DEMO_LOGIN !== 'true';
  const showDemoAdmin = process.env.NEXT_PUBLIC_SHOW_DEMO_ADMIN !== 'true';
  const showDemoEmployee = process.env.NEXT_PUBLIC_SHOW_DEMO_EMPLOYEE !== 'true';
  const showDemoDriver = process.env.NEXT_PUBLIC_SHOW_DEMO_DRIVER !== 'true';

  const quickLoginUsers = users.filter((u) => {
    if (!u.is_active) return false;
    if (u.role === 'IT') return false;
    if (u.role === 'Admin') return showDemoAdmin;
    if (u.role === 'Employee') return showDemoEmployee;
    if (u.role === 'Driver') return showDemoDriver;
    return false;
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    const matched = users.find(
      (u) =>
        u.employee_id.trim().toLowerCase() === employeeId.trim().toLowerCase() &&
        u.password === password &&
        u.is_active
    );
    if (matched) {
      onLogin(matched);
    } else {
      setErrorMsg(currentLang.loginFailed);
    }
  };

  return (
    <div className="fixed inset-0 bg-slate-900/70 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-6 sm:p-7 border border-slate-200 animate-in fade-in zoom-in duration-200">
        <div className="text-center mb-5">
          <div className="flex justify-center mb-3">
            {!logoError ? (
              <img
                src="/smic-logo.png"
                alt="SMIC Logo"
                onError={() => setLogoError(true)}
                className="h-12 w-auto object-contain rounded shadow-sm"
              />
            ) : (
              <div className="h-12 px-4 rounded-xl bg-[#0B2545] flex items-center justify-center text-white font-black text-lg tracking-wider shadow">
                SMIC
              </div>
            )}
          </div>
          <h2 className="text-lg font-black text-[#0B2545] leading-tight">
            {currentLang.company}
          </h2>
          <p className="text-xs text-slate-500 font-semibold mt-0.5">
            {currentLang.subTitle}
          </p>
        </div>

        {errorMsg && (
          <div className="bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold p-3 rounded-xl mb-4 text-center">
            {errorMsg}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-3.5 mb-5 text-xs">
          <div>
            <label className="block font-bold text-slate-700 mb-1">
              {currentLang.username}
            </label>
            <input
              type="text"
              placeholder="e.g. 0001, 0004"
              value={employeeId}
              onChange={(e) => setEmployeeId(e.target.value)}
              className="w-full border border-slate-300 rounded-xl p-2.5 bg-white text-slate-800 font-medium focus:ring-2 focus:ring-[#0066CC] outline-none"
              required
            />
          </div>

          <div>
            <div className="flex justify-between items-center mb-1">
              <label className="font-bold text-slate-700">
                {currentLang.password}
              </label>
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="text-[10px] text-[#0066CC] font-bold hover:underline"
              >
                {showPassword ? currentLang.hidePassword : currentLang.showPassword}
              </button>
            </div>
            <input
              type={showPassword ? 'text' : 'password'}
              placeholder="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full border border-slate-300 rounded-xl p-2.5 bg-white text-slate-800 font-medium focus:ring-2 focus:ring-[#0066CC] outline-none"
              required
            />
          </div>

          <button
            type="submit"
            className="w-full bg-[#0066CC] hover:bg-[#0052A3] text-white font-bold py-2.5 rounded-xl shadow-md transition text-xs"
          >
            {currentLang.login}
          </button>
        </form>

        {showDemoQuickSwitch && quickLoginUsers.length > 0 && (
          <div className="border-t border-slate-200 pt-4">
            <p className="text-[11px] font-bold text-slate-600 mb-2.5 flex items-center">
              <span className="mr-1.5 text-amber-500">⚡</span> {currentLang.quickLogin}
            </p>
            <div className="grid grid-cols-1 gap-2 max-h-52 overflow-y-auto pr-1">
              {quickLoginUsers.map((u) => (
                <button
                  key={u.id}
                  type="button"
                  onClick={() => onLogin(u)}
                  className="text-left bg-slate-50 hover:bg-slate-100 border border-slate-200 p-2 rounded-xl flex justify-between items-center transition shadow-2xs group"
                >
                  <div>
                    <p className="text-xs font-bold text-slate-900 group-hover:text-[#0066CC]">
                      {u.full_name} {u.nickname ? `(${u.nickname})` : ''}
                    </p>
                    <p className="text-[10px] text-slate-500">
                      ID: <span className="font-mono font-semibold">{u.employee_id}</span> • {u.department}
                    </p>
                  </div>
                  <span
                    className={`text-[9px] font-extrabold px-2 py-0.5 rounded-md ${
                      u.role === 'Admin'
                        ? 'bg-indigo-100 text-indigo-700'
                        : u.role === 'Driver'
                        ? 'bg-amber-100 text-amber-800'
                        : 'bg-teal-100 text-teal-700'
                    }`}
                  >
                    {u.role}
                  </span>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
