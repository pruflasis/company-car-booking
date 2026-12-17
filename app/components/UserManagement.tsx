'use client';
import React, { useState } from 'react';
import { User, Role, Lang } from './types';
import { t } from './translations';

const DEPARTMENTS = [
  'Manager',
  'Accounting (AC)',
  'Sales Admin',
  'Sales',
  'Purchase',
  'Human Resources (HR)',
  'Information Technology (IT)',
  'Warehouse (WH)',
  'Production (PD)',
  'ทีมช่าง (FA)',
  'Interpreter',
] as const;

interface Props {
  users: User[];
  currentUser: User | null;
  lang: Lang;
  onSaveUser: (userData: Partial<User> & { employee_id: string }) => Promise<boolean>;
  onDeleteUser: (id: string) => Promise<boolean>;
}

export function UserManagement({ users, currentUser, lang, onSaveUser, onDeleteUser }: Props) {
  const currentLang = t[lang];
  const isCurrentUserIT = currentUser?.role === 'IT';

  const [editingUserId, setEditingUserId] = useState<string | null>(null);
  const [employeeId, setEmployeeId] = useState('');
  const [password, setPassword] = useState('1234');
  const [fullName, setFullName] = useState('');
  const [nickname, setNickname] = useState('');
  const [department, setDepartment] = useState<string>('Sales');
  const [role, setRole] = useState<Role>('Employee');
  const [phone, setPhone] = useState('');
  const [isActive, setIsActive] = useState(true);

  const [showPassword, setShowPassword] = useState(false);
  const [filterRole, setFilterRole] = useState<string>('all');
  const [search, setSearch] = useState('');

  const resetForm = () => {
    setEditingUserId(null);
    setEmployeeId('');
    setPassword('1234');
    setFullName('');
    setNickname('');
    setDepartment('Sales');
    setRole('Employee');
    setPhone('');
    setIsActive(true);
  };

  const handleEdit = (u: User) => {
    if (u.role === 'IT' && !isCurrentUserIT) return;
    setEditingUserId(u.id);
    setEmployeeId(u.employee_id);
    setPassword(u.password || '1234');
    setFullName(u.full_name);
    setNickname(u.nickname || '');
    setDepartment(u.department);
    setRole(u.role);
    setPhone(u.phone || '');
    setIsActive(u.is_active);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!employeeId || !fullName) return;

    if (!isCurrentUserIT && role === 'IT') {
      alert(lang === 'TH' ? '⛔ เฉพาะสิทธิ์ IT เท่านั้นที่จัดการบัญชี IT ได้' : '⛔ Only IT can manage IT accounts.');
      return;
    }

    const ok = await onSaveUser({
      id: editingUserId || undefined,
      employee_id: employeeId.trim(),
      password: password.trim(),
      full_name: fullName.trim(),
      nickname: nickname.trim() || null,
      department,
      role,
      phone: phone.trim() || null,
      is_active: isActive,
    });

    if (ok) resetForm();
  };

  const isLegacyDepartment =
    department !== '' && !(DEPARTMENTS as readonly string[]).includes(department);

  const filteredUsers = users.filter((u) => {
    if (filterRole !== 'all' && u.role !== filterRole) return false;
    if (search.trim()) {
      const q = search.toLowerCase();
      const matchName = u.full_name.toLowerCase().includes(q);
      const matchNick = (u.nickname || '').toLowerCase().includes(q);
      const matchId = u.employee_id.toLowerCase().includes(q);
      const matchDept = u.department.toLowerCase().includes(q);
      if (!matchName && !matchNick && !matchId && !matchDept) return false;
    }
    return true;
  });

  return (
    <div className="space-y-4">
      <div className="bg-white p-5 shadow-sm rounded-2xl border border-slate-200">
        <div className="flex justify-between items-center mb-4 pb-3 border-b border-slate-100 flex-wrap gap-2">
          <div>
            <h2 className="text-base font-black text-[#0B2545] flex items-center">
              <span className="mr-2">👥</span> {currentLang.tabs.users}
            </h2>
            <p className="text-xs text-slate-500 font-medium">
              จัดการข้อมูลพนักงานและคนขับรถ Senju (Thailand) Co., Ltd.
            </p>
          </div>
          <span className="text-xs font-bold text-slate-600 bg-slate-100 px-3 py-1 rounded-xl">
            Total Users: {users.length}
          </span>
        </div>

        <form onSubmit={handleSubmit} className="bg-slate-50 border border-slate-200/90 p-4 sm:p-5 rounded-2xl mb-6 text-xs space-y-3.5 shadow-xs">
          <h3 className="font-black text-sm text-[#0B2545]">
            {editingUserId ? '✏️ แก้ไขข้อมูลผู้ใช้งาน' : '➕ เพิ่มผู้ใช้งานใหม่'}
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3">
            <div>
              <label className="block font-bold text-slate-700 mb-1">
                {currentLang.username} *
              </label>
              <input
                type="text"
                placeholder="e.g. 0001, 0004"
                value={employeeId}
                onChange={(e) => setEmployeeId(e.target.value)}
                className="w-full border border-slate-300 rounded-xl p-2 bg-white font-mono font-bold"
                required
              />
            </div>

            <div>
              <div className="flex justify-between items-center mb-1">
                <label className="font-bold text-slate-700">
                  {currentLang.password} *
                </label>
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="text-[10px] text-[#0066CC] font-bold"
                >
                  {showPassword ? 'Hide' : 'Show'}
                </button>
              </div>
              <input
                type={showPassword ? 'text' : 'password'}
                placeholder="Password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full border border-slate-300 rounded-xl p-2 bg-white font-mono"
                required
              />
            </div>

            <div>
              <label className="block font-bold text-slate-700 mb-1">
                {currentLang.fields.fullName} *
              </label>
              <input
                type="text"
                placeholder="e.g. Mr. Somchai Prasert"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="w-full border border-slate-300 rounded-xl p-2 bg-white font-medium"
                required
              />
            </div>

            <div>
              <label className="block font-bold text-slate-700 mb-1">
                {currentLang.fields.nickname}
              </label>
              <input
                type="text"
                placeholder="e.g. CHAI, OAK, TAI"
                value={nickname}
                onChange={(e) => setNickname(e.target.value)}
                className="w-full border border-slate-300 rounded-xl p-2 bg-white font-medium"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3">
            <div>
              <label className="block font-bold text-slate-700 mb-1">
                {currentLang.fields.department} *
              </label>
              <select
                value={department}
                onChange={(e) => setDepartment(e.target.value)}
                className="w-full border border-slate-300 rounded-xl p-2 bg-white font-medium"
              >
                {isLegacyDepartment && (
                  <option value={department}>{department} (แผนกเดิม / Legacy)</option>
                )}
                {DEPARTMENTS.map((dept) => (
                  <option key={dept} value={dept}>
                    {dept}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block font-bold text-slate-700 mb-1">
                {currentLang.fields.role} *
              </label>
              <select
                value={role}
                onChange={(e) => setRole(e.target.value as Role)}
                className="w-full border border-slate-300 rounded-xl p-2 bg-white font-bold text-[#0066CC]"
              >
                <option value="Employee">Employee (พนักงานทั่วไป)</option>
                <option value="Driver">Driver (พนักงานขับรถ)</option>
                <option value="Admin">Admin (ผู้ดูแลระบบ)</option>
                {isCurrentUserIT && <option value="IT">IT Support (จัดการระบบ)</option>}
              </select>
            </div>

            <div>
              <label className="block font-bold text-slate-700 mb-1">
                {currentLang.fields.phone}
              </label>
              <input
                type="text"
                placeholder="081-xxx-xxxx"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full border border-slate-300 rounded-xl p-2 bg-white font-mono"
              />
            </div>

            <div className="flex items-center space-x-2 pt-6">
              <input
                type="checkbox"
                id="is_active_cb"
                checked={isActive}
                onChange={(e) => setIsActive(e.target.checked)}
                className="h-4 w-4 text-[#0066CC] rounded border-slate-300 focus:ring-[#0066CC]"
              />
              <label htmlFor="is_active_cb" className="font-bold text-slate-700">
                Active Account (เปิดใช้งาน)
              </label>
            </div>
          </div>

          <div className="flex space-x-2 pt-2">
            <button
              type="submit"
              className="bg-[#0066CC] hover:bg-[#0052A3] text-white font-bold px-4 py-2 rounded-xl text-xs shadow-sm transition"
            >
              {editingUserId ? currentLang.actions.save : 'เพิ่มพนักงาน (Add User)'}
            </button>
            {editingUserId && (
              <button
                type="button"
                onClick={resetForm}
                className="bg-slate-200 hover:bg-slate-300 text-slate-700 font-bold px-3 py-2 rounded-xl text-xs transition"
              >
                {currentLang.actions.cancel}
              </button>
            )}
          </div>
        </form>

        <div className="flex justify-between items-center flex-wrap gap-2 mb-4 text-xs">
          <div className="flex items-center space-x-2">
            <label className="font-bold text-slate-600">Filter Role:</label>
            <select
              value={filterRole}
              onChange={(e) => setFilterRole(e.target.value)}
              className="border border-slate-200 rounded-xl p-1.5 bg-slate-50 font-medium"
            >
              <option value="all">All Roles (ทุกบทบาท)</option>
              <option value="Employee">Employee</option>
              <option value="Driver">Driver</option>
              <option value="Admin">Admin</option>
              <option value="IT">IT Support</option>
            </select>
          </div>

          <div>
            <input
              type="text"
              placeholder="ค้นหาชื่อ, รหัส, แผนก..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="border border-slate-200 rounded-xl p-1.5 px-3 bg-slate-50 font-medium"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-slate-100 border-b border-slate-200 text-slate-700 font-bold">
                <th className="p-3">Employee ID</th>
                <th className="p-3">Full Name & Nickname</th>
                <th className="p-3">Department</th>
                <th className="p-3">Role</th>
                <th className="p-3">Phone (Click-to-Call)</th>
                <th className="p-3">Status</th>
                <th className="p-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredUsers.map((u) => {
                const isProtectedIT = u.role === 'IT' && !isCurrentUserIT;
                const isSelf = currentUser?.id === u.id;
                return (
                  <tr key={u.id} className="border-b border-slate-100 hover:bg-slate-50 transition">
                    <td className="p-3 font-mono font-bold text-slate-900">{u.employee_id}</td>
                    <td className="p-3">
                      <span className="font-bold text-slate-900">{u.full_name}</span>
                      {u.nickname && <span className="text-slate-500 ml-1">({u.nickname})</span>}
                    </td>
                    <td className="p-3 text-slate-700 font-medium">{u.department}</td>
                    <td className="p-3">
                      <span
                        className={`text-[9px] font-extrabold px-2 py-0.5 rounded-full ${
                          u.role === 'IT'
                            ? 'bg-purple-100 text-purple-700'
                            : u.role === 'Admin'
                            ? 'bg-indigo-100 text-indigo-700'
                            : u.role === 'Driver'
                            ? 'bg-amber-100 text-amber-800'
                            : 'bg-teal-100 text-teal-700'
                        }`}
                      >
                        {u.role}
                      </span>
                    </td>
                    <td className="p-3">
                      {u.phone ? (
                        <a
                          href={`tel:${u.phone}`}
                          className="bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200 px-2.5 py-1 rounded-lg font-mono font-bold text-[11px] inline-flex items-center space-x-1"
                        >
                          <span>📞</span>
                          <span>{u.phone}</span>
                        </a>
                      ) : (
                        <span className="text-slate-400">-</span>
                      )}
                    </td>
                    <td className="p-3">
                      <span
                        className={`text-[9px] font-bold px-2 py-0.5 rounded ${
                          u.is_active ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-200 text-slate-600'
                        }`}
                      >
                        {u.is_active ? 'Active' : 'Inactive'}
                      </span>
                    </td>
                    <td className="p-3 text-right space-x-1.5">
                      {isProtectedIT ? (
                        <span className="text-[10px] font-bold text-purple-600 bg-purple-50 border border-purple-200 px-2.5 py-1 rounded-lg inline-block">
                          🔒 {lang === 'TH' ? 'เฉพาะ IT' : 'IT Only'}
                        </span>
                      ) : (
                        <>
                          <button
                            type="button"
                            onClick={() => handleEdit(u)}
                            className="bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold px-2.5 py-1 rounded-lg text-[10px]"
                          >
                            Edit
                          </button>
                          {!isSelf && (
                            <button
                              type="button"
                              onClick={() => {
                                if (confirm(`คุณต้องการลบผู้ใช้งาน ${u.full_name} หรือไม่?`)) {
                                  onDeleteUser(u.id);
                                }
                              }}
                              className="bg-rose-50 hover:bg-rose-100 text-rose-700 font-bold px-2.5 py-1 rounded-lg text-[10px]"
                            >
                              Delete
                            </button>
                          )}
                        </>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
