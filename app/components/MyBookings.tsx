'use client';
import React, { useState } from 'react';
import { BookingWithDetails, Car, User, Lang, Category } from './types';
import { t } from './translations';

interface Props {
  bookings: BookingWithDetails[];
  cars: Car[];
  drivers: User[];
  currentUser: User | null;
  lang: Lang;
  onUpdateBooking: (id: string, updates: any) => Promise<boolean>;
  onDeleteBooking: (id: string) => Promise<boolean>;
  onCancelBooking: (id: string) => Promise<boolean>;
}

export function MyBookings({
  bookings,
  cars,
  drivers,
  currentUser,
  lang,
  onUpdateBooking,
  onDeleteBooking,
  onCancelBooking,
}: Props) {
  const currentLang = t[lang];
  const [editingBooking, setEditingBooking] = useState<BookingWithDetails | null>(null);

  // Edit form state
  const [editStart, setEditStart] = useState('');
  const [editEnd, setEditEnd] = useState('');
  const [editDestination, setEditDestination] = useState('');
  const [editPassengers, setEditPassengers] = useState(1);
  const [editCategory, setEditCategory] = useState<Category>('General Transfer');
  const [editFlightNo, setEditFlightNo] = useState('');
  const [editPurpose, setEditPurpose] = useState('');
  const [editCarId, setEditCarId] = useState('');

  // Filter strictly by user_id = currentUser.id
  const myBookings = bookings.filter((b) => b.user_id === currentUser?.id);

  const startEdit = (b: BookingWithDetails) => {
    setEditingBooking(b);
    setEditStart(b.start_datetime.slice(0, 16));
    setEditEnd(b.end_datetime.slice(0, 16));
    setEditDestination(b.destination);
    setEditPassengers(b.passenger_count);
    setEditCategory(b.category);
    setEditFlightNo(b.flight_number || '');
    setEditPurpose(b.purpose || '');
    setEditCarId(b.car_id);
  };

  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingBooking) return;

    // Spec 2A: If editing an Approved booking, reset status back to Pending!
    const newStatus = editingBooking.status === 'Approved' ? 'Pending' : editingBooking.status;

    const selectedCar = cars.find((c) => c.id === editCarId);
    const assignedDriverId = selectedCar?.assigned_driver_id || editingBooking.driver_id;

    await onUpdateBooking(editingBooking.id, {
      start_datetime: new Date(editStart).toISOString(),
      end_datetime: new Date(editEnd).toISOString(),
      destination: editDestination,
      passenger_count: editPassengers,
      category: editCategory,
      flight_number: editCategory === 'Airport Transfer' ? editFlightNo : null,
      purpose: editPurpose,
      car_id: editCarId,
      driver_id: assignedDriverId,
      status: newStatus,
    });

    setEditingBooking(null);
  };

  return (
    <div className="space-y-4">
      <div className="bg-white p-5 shadow-sm rounded-2xl border border-slate-200">
        <div className="flex justify-between items-center mb-4 pb-3 border-b border-slate-100">
          <div>
            <h2 className="text-base font-black text-[#0B2545] flex items-center">
              <span className="mr-2">📋</span> {currentLang.tabs.myBookings}
            </h2>
            <p className="text-xs text-slate-500 font-medium">
              แสดงเฉพาะรายการจองของคุณ ({currentUser?.full_name})
            </p>
          </div>
          <span className="text-xs font-bold text-slate-600 bg-slate-100 px-3 py-1 rounded-xl">
            Total: {myBookings.length}
          </span>
        </div>

        {myBookings.length === 0 ? (
          <div className="text-center py-10 text-slate-400 text-xs">
            คุณยังไม่มีรายการจองรถในระบบ
          </div>
        ) : (
          <div className="space-y-3">
            {myBookings.map((b) => {
              const driver = drivers.find((d) => d.id === b.driver_id);
              const isPending = b.status === 'Pending';
              const isApproved = b.status === 'Approved';
              const canEdit = isPending || isApproved;

              return (
                <div
                  key={b.id}
                  className="border border-slate-200/90 rounded-2xl p-4 bg-slate-50/50 hover:bg-slate-50 transition shadow-2xs flex flex-wrap justify-between items-center gap-3 text-xs"
                >
                  <div className="space-y-1.5 max-w-xl">
                    <div className="flex items-center space-x-2">
                      <span className="font-mono text-slate-500 font-bold text-[10px]">
                        #{b.id.slice(0, 8)}
                      </span>
                      <span
                        className={`text-[10px] font-extrabold px-2 py-0.5 rounded-full border ${
                          b.status === 'Approved'
                            ? 'bg-emerald-100 text-emerald-800 border-emerald-200'
                            : b.status === 'Pending'
                            ? 'bg-amber-100 text-amber-800 border-amber-200'
                            : b.status === 'Completed'
                            ? 'bg-blue-100 text-blue-800 border-blue-200'
                            : b.status === 'Rejected'
                            ? 'bg-rose-100 text-rose-800 border-rose-200'
                            : 'bg-slate-200 text-slate-600 border-slate-300'
                        }`}
                      >
                        {currentLang.statuses[b.status] || b.status}
                      </span>
                      <span className="font-bold text-slate-800">
                        {currentLang.categories[b.category] || b.category}
                      </span>
                    </div>

                    <p className="text-slate-700 font-semibold text-sm">
                      📍 {b.destination} ({b.passenger_count} passengers)
                    </p>

                    <p className="text-slate-600 text-[11px]">
                      ⏰ {new Date(b.start_datetime).toLocaleString()} ~ {new Date(b.end_datetime).toLocaleString()}
                    </p>

                    <p className="text-slate-600 text-[11px]">
                      🚗 <span className="font-bold">{b.car?.name} ({b.car?.license_plate})</span> • คนขับ: <span className="font-bold text-[#0B2545]">{driver ? `${driver.full_name} (${driver.nickname || ''})` : 'ไม่มีคนขับ'}</span>
                    </p>

                    <p className="text-slate-500 italic text-[11px]">
                      "{b.purpose}"
                    </p>
                  </div>

                  {/* Actions & Click-to-Call Driver */}
                  <div className="flex items-center flex-wrap gap-2">
                    {/* Click-to-Call Driver */}
                    {driver?.phone && (
                      <a
                        href={`tel:${driver.phone}`}
                        className="bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-300 px-3 py-1.5 rounded-xl font-bold text-xs flex items-center space-x-1 shadow-2xs transition"
                      >
                        <span>📞</span>
                        <span>{driver.nickname || driver.full_name.split(' ')[0]}: {driver.phone}</span>
                      </a>
                    )}

                    {canEdit && (
                      <button
                        onClick={() => startEdit(b)}
                        className="bg-slate-200 hover:bg-slate-300 text-slate-800 px-3 py-1.5 rounded-xl font-bold text-xs transition"
                      >
                        {currentLang.actions.edit}
                      </button>
                    )}

                    {isPending && (
                      <button
                        onClick={() => {
                          if (confirm('คุณต้องการลบคำขอนี้ถาวรหรือไม่?')) {
                            onDeleteBooking(b.id);
                          }
                        }}
                        className="bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 px-3 py-1.5 rounded-xl font-bold text-xs transition"
                      >
                        {currentLang.actions.delete}
                      </button>
                    )}

                    {isApproved && (
                      <button
                        onClick={() => {
                          if (confirm('คุณต้องการยกเลิกการจองนี้หรือไม่? (สถานะจะเปลี่ยนเป็น Cancelled)')) {
                            onCancelBooking(b.id);
                          }
                        }}
                        className="bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 px-3 py-1.5 rounded-xl font-bold text-xs transition"
                      >
                        {currentLang.actions.cancelBooking}
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Edit Booking Modal */}
      {editingBooking && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-xl max-w-lg w-full p-6 border border-slate-200 text-xs animate-in fade-in zoom-in duration-150">
            <h3 className="font-black text-sm text-[#0B2545] mb-2">
              ✏️ แก้ไขข้อมูลการจอง (#{editingBooking.id.slice(0, 8)})
            </h3>

            {/* Spec 2A Notice */}
            {editingBooking.status === 'Approved' && (
              <div className="bg-amber-50 border border-amber-300 text-amber-900 p-3 rounded-xl mb-4 font-semibold text-[11px]">
                {currentLang.messages.approvedWarningEdit}
              </div>
            )}

            <form onSubmit={handleSaveEdit} className="space-y-3 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Start Time</label>
                  <input
                    type="datetime-local"
                    value={editStart}
                    onChange={(e) => setEditStart(e.target.value)}
                    className="w-full border rounded-xl p-2 bg-white"
                    required
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">End Time</label>
                  <input
                    type="datetime-local"
                    value={editEnd}
                    onChange={(e) => setEditEnd(e.target.value)}
                    className="w-full border rounded-xl p-2 bg-white"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Vehicle</label>
                <select
                  value={editCarId}
                  onChange={(e) => setEditCarId(e.target.value)}
                  className="w-full border rounded-xl p-2 bg-white"
                >
                  {cars.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name} ({c.license_plate})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Category</label>
                <select
                  value={editCategory}
                  onChange={(e) => setEditCategory(e.target.value as Category)}
                  className="w-full border rounded-xl p-2 bg-white"
                >
                  {(Object.keys(currentLang.categories) as Category[]).map((cat) => (
                    <option key={cat} value={cat}>
                      {currentLang.categories[cat]}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Destination</label>
                  <input
                    type="text"
                    value={editDestination}
                    onChange={(e) => setEditDestination(e.target.value)}
                    className="w-full border rounded-xl p-2 bg-white"
                    required
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Passengers</label>
                  <input
                    type="number"
                    min={1}
                    max={10}
                    value={editPassengers}
                    onChange={(e) => setEditPassengers(parseInt(e.target.value) || 1)}
                    className="w-full border rounded-xl p-2 bg-white"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Purpose</label>
                <textarea
                  value={editPurpose}
                  onChange={(e) => setEditPurpose(e.target.value)}
                  rows={2}
                  className="w-full border rounded-xl p-2 bg-white"
                  required
                />
              </div>

              <div className="flex space-x-2 pt-2">
                <button
                  type="submit"
                  className="flex-1 bg-[#0066CC] hover:bg-[#0052A3] text-white font-bold py-2 rounded-xl transition"
                >
                  {currentLang.actions.save}
                </button>
                <button
                  type="button"
                  onClick={() => setEditingBooking(null)}
                  className="flex-1 bg-slate-200 hover:bg-slate-300 text-slate-700 font-bold py-2 rounded-xl transition"
                >
                  {currentLang.actions.cancel}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
