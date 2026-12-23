'use client';
import React, { useState, useEffect } from 'react';
import { Lang, User, Car, BookingWithDetails, Role } from './types';
import { t } from './translations';
import {
  fetchUsers,
  fetchCars,
  fetchBookings,
  saveBooking,
  deleteBooking,
  saveUser,
  deleteUser,
  saveCar,
  deleteCar,
} from '@/lib/db';

import { Header } from './Header';
import { MobileNav } from './MobileNav';
import { LoginModal } from './LoginModal';
import { OverviewCalendar } from './OverviewCalendar';
import { RequestBookingForm } from './RequestBookingForm';
import { MyBookings } from './MyBookings';
import { DriverWorkCalendar } from './DriverWorkCalendar';
import { ApprovalCenter } from './ApprovalCenter';
import { UserManagement } from './UserManagement';
import { CarDriverManagement } from './CarDriverManagement';
import { ReportsAnalytics } from './ReportsAnalytics';
import { DatabaseInspector } from './DatabaseInspector';
import { Toast, ToastMessage } from './Toast';

export default function CarBookingApp() {
  const [lang, setLang] = useState<Lang>('TH');
  const [activeTab, setActiveTab] = useState<string>('calendar');
  const [showLoginModal, setShowLoginModal] = useState<boolean>(false);
  const [toast, setToast] = useState<ToastMessage | null>(null);

  const showToast = (message: string, type: 'success' | 'error' | 'warning' | 'info' = 'success') => {
    setToast({ message, type });
  };

  // Database State
  const [users, setUsers] = useState<User[]>([]);
  const [cars, setCars] = useState<Car[]>([]);
  const [bookings, setBookings] = useState<BookingWithDetails[]>([]);
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [isInitializing, setIsInitializing] = useState<boolean>(true);

  const currentLang = t[lang];

  // Load Database and Session on Mount
  const loadDatabase = async () => {
    try {
      const [loadedUsers, loadedCars] = await Promise.all([
        fetchUsers(),
        fetchCars(),
      ]);
      const loadedBookings = await fetchBookings(loadedUsers, loadedCars);
      setUsers(loadedUsers);
      setCars(loadedCars);
      setBookings(loadedBookings);

      // Check persistent session in localStorage
      if (typeof window !== 'undefined') {
        const savedSession = window.localStorage.getItem('senju_session_user');
        if (savedSession) {
          try {
            const parsed = JSON.parse(savedSession);
            const found = loadedUsers.find(
              (u) => u.id === parsed.id && u.is_active
            );
            if (found) {
              setCurrentUser(found);
              // Role-based landing
              if (found.role === 'Driver') {
                setActiveTab('driverWork');
              }
            } else {
              window.localStorage.removeItem('senju_session_user');
            }
          } catch {
            window.localStorage.removeItem('senju_session_user');
          }
        }
      }
    } catch (e) {
      console.error('Database initialization error:', e);
    } finally {
      setIsInitializing(false);
    }
  };

  useEffect(() => {
    loadDatabase();
  }, []);

  // Handle Login
  const handleLogin = (user: User) => {
    setCurrentUser(user);
    if (typeof window !== 'undefined') {
      window.localStorage.setItem('senju_session_user', JSON.stringify(user));
    }
    setShowLoginModal(false);

    // Route Guard & Role-based Landing
    if (user.role === 'Driver') {
      setActiveTab('driverWork');
    } else {
      setActiveTab('calendar');
    }
  };

  // Handle Logout
  const handleLogout = () => {
    setCurrentUser(null);
    if (typeof window !== 'undefined') {
      window.localStorage.removeItem('senju_session_user');
    }
    setActiveTab('calendar');
    setShowLoginModal(true);
  };

  // Booking Actions
  const handleCreateBooking = async (data: any): Promise<boolean> => {
    const { error } = await saveBooking(data);
    if (error) {
      showToast(error, 'error');
      return false;
    }
    showToast(currentLang.messages.requestSuccess, 'success');
    const updated = await fetchBookings(users, cars);
    setBookings(updated);
    setActiveTab('myBookings');
    return true;
  };

  const handleUpdateBooking = async (id: string, updates: any): Promise<boolean> => {
    const { error } = await saveBooking({ id, ...updates });
    if (error) {
      showToast(error, 'error');
      return false;
    }
    showToast(currentLang.messages.updateSuccess, 'success');
    const updated = await fetchBookings(users, cars);
    setBookings(updated);
    return true;
  };

  const handleDeleteBooking = async (id: string): Promise<boolean> => {
    const { error } = await deleteBooking(id);
    if (error) {
      showToast(error, 'error');
      return false;
    }
    showToast(currentLang.messages.deleteSuccess, 'success');
    const updated = await fetchBookings(users, cars);
    setBookings(updated);
    return true;
  };

  const handleCancelBooking = async (id: string): Promise<boolean> => {
    const { error } = await saveBooking({ id, status: 'Cancelled' });
    if (error) {
      showToast(error, 'error');
      return false;
    }
    showToast(currentLang.messages.updateSuccess, 'success');
    const updated = await fetchBookings(users, cars);
    setBookings(updated);
    return true;
  };

  const handleApproveBooking = async (id: string): Promise<boolean> => {
    const { error } = await saveBooking({ id, status: 'Approved' });
    if (error) {
      showToast(error, 'error');
      return false;
    }
    showToast(currentLang.messages.updateSuccess, 'success');
    const updated = await fetchBookings(users, cars);
    setBookings(updated);
    return true;
  };

const handleRejectBooking = async (id: string, reason?: string): Promise<boolean> => {
  const target = bookings.find((b) => b.id === id);
  const cleanReason = reason?.trim();
  const updatedPurpose = cleanReason
    ? `${(target?.purpose || '').replace(/\s*\[Rejected:.*?\]/g, '').trim()} [Rejected: ${cleanReason}]`.trim()
    : target?.purpose;

  const { error } = await saveBooking({
    id,
    status: 'Rejected',
    ...(updatedPurpose !== undefined ? { purpose: updatedPurpose } : {}),
  });
  if (error) {
    showToast(error, 'error');
    return false;
  }
  showToast(currentLang.messages.updateSuccess, 'success');
  const updated = await fetchBookings(users, cars);
  setBookings(updated);
  return true;
};

  const handleOverrideBooking = async (
    bookingId: string,
    carId: string,
    driverId: string | null,
    startDatetime?: string,
    endDatetime?: string
  ): Promise<boolean> => {
    const payload: any = { id: bookingId, car_id: carId, driver_id: driverId };
    if (startDatetime) payload.start_datetime = startDatetime;
    if (endDatetime) payload.end_datetime = endDatetime;

    const { error } = await saveBooking(payload);
    if (error) {
      showToast(error, 'error');
      return false;
    }
    showToast(currentLang.messages.updateSuccess, 'success');
    const updated = await fetchBookings(users, cars);
    setBookings(updated);
    return true;
  };

  const handleCompleteJob = async (id: string): Promise<boolean> => {
    const { error } = await saveBooking({
      id,
      status: 'Completed',
      completed_at: new Date().toISOString(),
    });
    if (error) {
      showToast(error, 'error');
      return false;
    }
    showToast(currentLang.messages.completedSuccess, 'success');
    const updated = await fetchBookings(users, cars);
    setBookings(updated);
    return true;
  };

  // User Actions (Lock IT Role: only IT can create/edit/delete IT users)
  const handleSaveUser = async (userData: any): Promise<boolean> => {
    const isActorIT = currentUser?.role === 'IT';
    const existingTarget = userData.id ? users.find((u) => u.id === userData.id) : null;
    if (!isActorIT && (userData.role === 'IT' || existingTarget?.role === 'IT')) {
      showToast(
        lang === 'TH'
          ? '⛔ เฉพาะสิทธิ์ IT เท่านั้นที่สามารถเพิ่มหรือแก้ไขบัญชี Role IT ได้'
          : lang === 'JP'
          ? '⛔ ITアカウントの作成・変更はIT権限のみ可能です。'
          : '⛔ Only IT role can create or modify IT accounts.',
        'error'
      );
      return false;
    }
    const { error } = await saveUser(userData);
    if (error) {
      showToast(error, 'error');
      return false;
    }
    showToast(currentLang.messages.updateSuccess, 'success');
    const updated = await fetchUsers();
    setUsers(updated);
    return true;
  };

  const handleDeleteUser = async (id: string): Promise<boolean> => {
    const isActorIT = currentUser?.role === 'IT';
    const target = users.find((u) => u.id === id);
    if (currentUser?.id === id) {
      showToast(
        lang === 'TH'
          ? '⛔ ไม่สามารถลบบัญชีที่กำลังใช้งานอยู่ได้'
          : lang === 'JP'
          ? '⛔ 現在ログイン中のアカウントは削除できません。'
          : '⛔ You cannot delete your own active account.',
        'error'
      );
      return false;
    }
    if (!isActorIT && target?.role === 'IT') {
      showToast(
        lang === 'TH'
          ? '⛔ เฉพาะสิทธิ์ IT เท่านั้นที่สามารถลบบัญชี Role IT ได้'
          : lang === 'JP'
          ? '⛔ ITアカウントの削除はIT権限のみ可能です。'
          : '⛔ Only IT role can delete IT accounts.',
        'error'
      );
      return false;
    }
    const { error } = await deleteUser(id);
    if (error) {
      showToast(error, 'error');
      return false;
    }
    showToast(currentLang.messages.deleteSuccess, 'success');
    const updated = await fetchUsers();
    setUsers(updated);
    return true;
  };

  // Car Actions
  const handleSaveCar = async (carData: any): Promise<boolean> => {
    const { error } = await saveCar(carData);
    if (error) {
      showToast(error, 'error');
      return false;
    }
    showToast(currentLang.messages.updateSuccess, 'success');
    const updated = await fetchCars();
    setCars(updated);
    return true;
  };

  const handleDeleteCar = async (id: string): Promise<boolean> => {
    const { error } = await deleteCar(id);
    if (error) {
      showToast(error, 'error');
      return false;
    }
    showToast(currentLang.messages.deleteSuccess, 'success');
    const updated = await fetchCars();
    setCars(updated);
    return true;
  };

  const activeDrivers = users.filter((u) => u.role === 'Driver');

  const role = currentUser?.role || 'Guest';
  const isDriver = role === 'Driver';
  const isAdmin = role === 'Admin';
  const isIT = role === 'IT';
  const isAdminOrIT = isAdmin || isIT;

  if (isInitializing) {
    return (
      <div className="min-h-screen bg-slate-100 flex items-center justify-center p-4">
        <div className="text-center space-y-3">
          <div className="w-12 h-12 border-4 border-[#0066CC] border-t-transparent rounded-full animate-spin mx-auto"></div>
          <p className="text-xs font-bold text-[#0B2545]">
            Loading Senju Company Car Booking System...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-100 text-slate-900 pb-20 md:pb-10 font-sans">
      <Header
        currentUser={currentUser}
        lang={lang}
        setLang={setLang}
        onLogout={handleLogout}
        onOpenLogin={() => setShowLoginModal(true)}
      />

      <Toast toast={toast} onClose={() => setToast(null)} />

      {showLoginModal && (
        <LoginModal
          users={users}
          onLogin={handleLogin}
          lang={lang}
          onClose={() => setShowLoginModal(false)}
        />
      )}

      {/* Main Container */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 pt-5">
        {/* Navigation Tabs (Desktop & Tablet) */}
        {currentUser && (
          <div className="hidden md:flex space-x-2 border-b border-slate-200/90 pb-3 mb-6 flex-wrap gap-y-2">
            {/* Driver Role: ONLY My Work Calendar */}
            {isDriver ? (
              <button
                onClick={() => setActiveTab('driverWork')}
                className="px-4 py-2 rounded-xl font-bold text-xs bg-[#0066CC] text-white shadow-sm flex items-center space-x-1.5"
              >
                <span>🚗</span>
                <span>{currentLang.tabs.driverWork}</span>
              </button>
            ) : (
              <>
                {/* Employee / Admin / IT Base Tabs */}
                <button
                  onClick={() => setActiveTab('calendar')}
                  className={`px-3.5 py-2 rounded-xl font-bold text-xs transition shadow-2xs ${
                    activeTab === 'calendar'
                      ? 'bg-[#0066CC] text-white shadow-sm'
                      : 'bg-white text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  📅 {currentLang.tabs.calendar}
                </button>

                <button
                  onClick={() => setActiveTab('request')}
                  className={`px-3.5 py-2 rounded-xl font-bold text-xs transition shadow-2xs ${
                    activeTab === 'request'
                      ? 'bg-[#0066CC] text-white shadow-sm'
                      : 'bg-white text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  📝 {currentLang.tabs.request}
                </button>

                <button
                  onClick={() => setActiveTab('myBookings')}
                  className={`px-3.5 py-2 rounded-xl font-bold text-xs transition shadow-2xs ${
                    activeTab === 'myBookings'
                      ? 'bg-[#0066CC] text-white shadow-sm'
                      : 'bg-white text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  📋 {currentLang.tabs.myBookings}
                </button>

                {/* Admin & IT Tabs */}
                {isAdminOrIT && (
                  <>
                    <span className="text-slate-300 self-center font-light">|</span>

                    <button
                      onClick={() => setActiveTab('approval')}
                      className={`px-3.5 py-2 rounded-xl font-bold text-xs transition shadow-2xs ${
                        activeTab === 'approval'
                          ? 'bg-indigo-600 text-white shadow-sm'
                          : 'bg-white text-indigo-700 hover:bg-indigo-50 border border-indigo-200'
                      }`}
                    >
                      ⚙️ {currentLang.tabs.approval}
                    </button>

                    <button
                      onClick={() => setActiveTab('users')}
                      className={`px-3.5 py-2 rounded-xl font-bold text-xs transition shadow-2xs ${
                        activeTab === 'users'
                          ? 'bg-indigo-600 text-white shadow-sm'
                          : 'bg-white text-indigo-700 hover:bg-indigo-50 border border-indigo-200'
                      }`}
                    >
                      👥 {currentLang.tabs.users}
                    </button>

                    <button
                      onClick={() => setActiveTab('fleet')}
                      className={`px-3.5 py-2 rounded-xl font-bold text-xs transition shadow-2xs ${
                        activeTab === 'fleet'
                          ? 'bg-indigo-600 text-white shadow-sm'
                          : 'bg-white text-indigo-700 hover:bg-indigo-50 border border-indigo-200'
                      }`}
                    >
                      🚙 {currentLang.tabs.fleet}
                    </button>

                    <button
                      onClick={() => setActiveTab('reports')}
                      className={`px-3.5 py-2 rounded-xl font-bold text-xs transition shadow-2xs ${
                        activeTab === 'reports'
                          ? 'bg-indigo-600 text-white shadow-sm'
                          : 'bg-white text-indigo-700 hover:bg-indigo-50 border border-indigo-200'
                      }`}
                    >
                      📊 {currentLang.tabs.reports}
                    </button>
                  </>
                )}

                {/* IT Exclusive Tab: Database Inspector */}
                {isIT && (
                  <button
                    onClick={() => setActiveTab('database')}
                    className={`px-3.5 py-2 rounded-xl font-bold text-xs transition shadow-2xs ${
                      activeTab === 'database'
                        ? 'bg-purple-700 text-white shadow-sm'
                        : 'bg-white text-purple-700 hover:bg-purple-50 border border-purple-300'
                    }`}
                  >
                    🛠️ {currentLang.tabs.database}
                  </button>
                )}
              </>
            )}
          </div>
        )}

        {/* Content Views */}
        {isDriver ? (
          <DriverWorkCalendar
            bookings={bookings}
            currentUser={currentUser}
            lang={lang}
            onCompleteJob={handleCompleteJob}
          />
        ) : (
          <>
            {activeTab === 'calendar' && (
              <OverviewCalendar
                bookings={bookings}
                cars={cars}
                drivers={activeDrivers}
                lang={lang}
                currentUser={currentUser}
                onCompleteBooking={handleCompleteJob}
              />
            )}

            {activeTab === 'request' && (
              <RequestBookingForm
                cars={cars}
                drivers={activeDrivers}
                bookings={bookings}
                currentUser={currentUser}
                lang={lang}
                onSubmitBooking={handleCreateBooking}
              />
            )}

            {activeTab === 'myBookings' && (
              <MyBookings
                bookings={bookings}
                cars={cars}
                drivers={activeDrivers}
                currentUser={currentUser}
                lang={lang}
                onUpdateBooking={handleUpdateBooking}
                onDeleteBooking={handleDeleteBooking}
                onCancelBooking={handleCancelBooking}
              />
            )}

            {isAdminOrIT && activeTab === 'approval' && (
              <ApprovalCenter
                bookings={bookings}
                cars={cars}
                drivers={activeDrivers}
                lang={lang}
                onApprove={handleApproveBooking}
                onReject={handleRejectBooking}
                onOverride={handleOverrideBooking}
                onComplete={handleCompleteJob}
              />
            )}

            {isAdminOrIT && activeTab === 'users' && (
              <UserManagement
                users={users}
                currentUser={currentUser}
                lang={lang}
                onSaveUser={handleSaveUser}
                onDeleteUser={handleDeleteUser}
              />
            )}

            {isAdminOrIT && activeTab === 'fleet' && (
              <CarDriverManagement
                cars={cars}
                drivers={activeDrivers}
                lang={lang}
                onSaveCar={handleSaveCar}
                onDeleteCar={handleDeleteCar}
              />
            )}

            {isAdminOrIT && activeTab === 'reports' && (
              <ReportsAnalytics
                bookings={bookings}
                cars={cars}
                drivers={activeDrivers}
                lang={lang}
              />
            )}

            {isIT && activeTab === 'database' && (
              <DatabaseInspector
                users={users}
                cars={cars}
                bookings={bookings}
                lang={lang}
                onRefresh={loadDatabase}
              />
            )}
          </>
        )}
      </main>

      {/* Mobile Navigation */}
      <MobileNav
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        lang={lang}
        currentUser={currentUser}
      />
    </div>
  );
}
