'use client';
import React, { useState } from 'react';
import { Car, User, BookingWithDetails, Lang, Category } from './types';
import { t } from './translations';

interface Props {
  cars: Car[];
  drivers: User[];
  bookings: BookingWithDetails[];
  currentUser: User | null;
  lang: Lang;
  onSubmitBooking: (bookingData: any) => Promise<boolean>;
}

export function RequestBookingForm({
  cars,
  drivers,
  bookings,
  currentUser,
  lang,
  onSubmitBooking,
}: Props) {
  const currentLang = t[lang];

  // Helper for ISO local date string
  const getTomorrowDefault = (hour: number) => {
    const d = new Date();
    d.setDate(d.getDate() + 1);
    d.setHours(hour, 0, 0, 0);
    return d.toISOString().slice(0, 16);
  };

  const [startDatetime, setStartDatetime] = useState(getTomorrowDefault(9));
  const [endDatetime, setEndDatetime] = useState(getTomorrowDefault(17));
  const [selectedCarId, setSelectedCarId] = useState<string>(
    cars.find(c => c.status === 'Available')?.id || cars[0]?.id || ''
  );
  const [category, setCategory] = useState<Category>('General Transfer');
  const [destination, setDestination] = useState('');
  const [passengerCount, setPassengerCount] = useState<number>(1);
  const [flightNumber, setFlightNumber] = useState('');
  const [purpose, setPurpose] = useState('');

  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [loading, setLoading] = useState(false);

  // Check overlap helper
  const isOverlapping = (s1: string, e1: string, s2: string, e2: string) => {
    return new Date(s1) < new Date(e2) && new Date(s2) < new Date(e1);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');

    if (!startDatetime || !endDatetime || !destination.trim() || !purpose.trim()) {
      setErrorMsg(currentLang.messages.requiredError);
      return;
    }

    if (new Date(endDatetime) <= new Date(startDatetime)) {
      setErrorMsg(currentLang.messages.timeError);
      return;
    }

    const selectedCar = cars.find((c) => c.id === selectedCarId);
    if (!selectedCar || selectedCar.status !== 'Available') {
      setErrorMsg(currentLang.messages.maintenanceCar);
      return;
    }

    const assignedDriverId = selectedCar.assigned_driver_id;

    // Check conflict against existing Approved bookings
    const conflict = bookings.find((b) => {
      if (b.status !== 'Approved' && b.status !== 'Pending') return false;
      const overlap = isOverlapping(startDatetime, endDatetime, b.start_datetime, b.end_datetime);
      if (!overlap) return false;
      const sameCar = b.car_id === selectedCarId;
      const sameDriver = assignedDriverId && b.driver_id === assignedDriverId;
      return sameCar || sameDriver;
    });

    if (conflict) {
      setErrorMsg(currentLang.messages.conflict);
      return;
    }

    setLoading(true);
    const success = await onSubmitBooking({
      user_id: currentUser?.id,
      car_id: selectedCarId,
      driver_id: assignedDriverId || null,
      start_datetime: new Date(startDatetime).toISOString(),
      end_datetime: new Date(endDatetime).toISOString(),
      category,
      destination,
      passenger_count: passengerCount,
      flight_number: category === 'Airport Transfer' ? flightNumber.trim() : null,
      purpose,
      status: 'Pending',
    });
    setLoading(false);

    if (success) {
      setSuccessMsg(currentLang.messages.requestSuccess);
      setDestination('');
      setPurpose('');
      setFlightNumber('');
    }
  };

  return (
    <div className="bg-white p-6 sm:p-7 shadow-sm rounded-2xl border border-slate-200 max-w-2xl mx-auto">
      <div className="mb-5 pb-3 border-b border-slate-100">
        <h2 className="text-base font-black text-[#0B2545] flex items-center">
          <span className="mr-2">📝</span> {currentLang.tabs.request}
        </h2>
        <p className="text-xs text-slate-500 font-medium">
          ส่งคำขอจองรถตู้พร้อมคนขับบริษัท Senju (Thailand) Co., Ltd.
        </p>
      </div>

      {errorMsg && (
        <div className="bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold p-3.5 rounded-xl mb-4">
          {errorMsg}
        </div>
      )}

      {successMsg && (
        <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold p-3.5 rounded-xl mb-4">
          {successMsg}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4 text-xs">
        {/* Date Time Range */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <div>
            <label className="block font-bold text-slate-700 mb-1">
              {currentLang.fields.startTime} *
            </label>
            <input
              type="datetime-local"
              value={startDatetime}
              onChange={(e) => setStartDatetime(e.target.value)}
              className="w-full border border-slate-300 rounded-xl p-2.5 bg-white font-medium focus:ring-2 focus:ring-[#0066CC] outline-none"
              required
            />
          </div>
          <div>
            <label className="block font-bold text-slate-700 mb-1">
              {currentLang.fields.endTime} *
            </label>
            <input
              type="datetime-local"
              value={endDatetime}
              onChange={(e) => setEndDatetime(e.target.value)}
              className="w-full border border-slate-300 rounded-xl p-2.5 bg-white font-medium focus:ring-2 focus:ring-[#0066CC] outline-none"
              required
            />
          </div>
        </div>

        {/* Combined Linked Car + Driver Selection Cards */}
        <div>
          <label className="block font-bold text-slate-700 mb-1.5">
            {currentLang.fields.carDriver} (เลือกรถตู้และคนขับประจำรถ) *
          </label>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {cars.map((car) => {
              const driver = drivers.find((d) => d.id === car.assigned_driver_id);
              const isSelected = selectedCarId === car.id;
              const isUnavailable = car.status !== 'Available';

              return (
                <div
                  key={car.id}
                  onClick={() => {
                    if (!isUnavailable) setSelectedCarId(car.id);
                  }}
                  className={`border-2 rounded-2xl p-3.5 transition cursor-pointer relative ${
                    isUnavailable
                      ? 'border-slate-200 bg-slate-100 opacity-60 cursor-not-allowed'
                      : isSelected
                      ? 'border-[#0066CC] bg-sky-50/50 shadow-sm'
                      : 'border-slate-200 hover:border-slate-300 bg-white'
                  }`}
                >
                  <div className="flex justify-between items-start mb-1.5">
                    <p className="font-bold text-slate-900 text-xs">
                      🚐 {car.name}
                    </p>
                    <span
                      className={`text-[9px] font-extrabold px-2 py-0.5 rounded-full ${
                        car.status === 'Available'
                          ? 'bg-emerald-100 text-emerald-800'
                          : 'bg-rose-100 text-rose-800'
                      }`}
                    >
                      {currentLang.carStatuses[car.status] || car.status}
                    </span>
                  </div>

                  <p className="text-[11px] font-mono text-slate-600 mb-1">
                    ทะเบียน: <span className="font-bold text-slate-900">{car.license_plate}</span> ({car.capacity} ที่นั่ง)
                  </p>

                  <div className="border-t border-slate-200/80 pt-1.5 mt-1.5 text-[11px]">
                    <p className="text-slate-500 font-medium">
                      คนขับประจำ: <span className="font-bold text-[#0B2545]">{driver ? `${driver.full_name} (${driver.nickname || ''})` : 'ไม่มีคนขับประจำ'}</span>
                    </p>
                    {driver?.phone && (
                      <p className="text-slate-500 font-mono text-[10px]">
                        📞 {driver.phone}
                      </p>
                    )}
                  </div>

                  {car.maintenance_note && (
                    <p className="text-[10px] text-amber-800 bg-amber-50 rounded p-1 mt-1.5">
                      ⚠️ {car.maintenance_note}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Category & Flight Number */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <div>
            <label className="block font-bold text-slate-700 mb-1">
              {currentLang.fields.category} *
            </label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value as Category)}
              className="w-full border border-slate-300 rounded-xl p-2.5 bg-white font-medium focus:ring-2 focus:ring-[#0066CC] outline-none"
            >
              {(Object.keys(currentLang.categories) as Category[]).map((cat) => (
                <option key={cat} value={cat}>
                  {currentLang.categories[cat]}
                </option>
              ))}
            </select>
          </div>

          {category === 'Airport Transfer' && (
            <div>
              <label className="block font-bold text-slate-700 mb-1">
                {currentLang.fields.flightNo}
              </label>
              <input
                type="text"
                placeholder="e.g. TG643, JL707, NH847"
                value={flightNumber}
                onChange={(e) => setFlightNumber(e.target.value)}
                className="w-full border border-slate-300 rounded-xl p-2.5 bg-white font-medium focus:ring-2 focus:ring-[#0066CC] outline-none"
              />
            </div>
          )}
        </div>

        {/* Destination & Passenger Count */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
          <div className="sm:col-span-2">
            <label className="block font-bold text-slate-700 mb-1">
              {currentLang.fields.destination} *
            </label>
            <input
              type="text"
              placeholder="เช่น อมตะซิตี้ ชลบุรี, สนามบินสุวรรณภูมิ"
              value={destination}
              onChange={(e) => setDestination(e.target.value)}
              className="w-full border border-slate-300 rounded-xl p-2.5 bg-white font-medium focus:ring-2 focus:ring-[#0066CC] outline-none"
              required
            />
          </div>
          <div>
            <label className="block font-bold text-slate-700 mb-1">
              {currentLang.fields.passengers} *
            </label>
            <input
              type="number"
              min={1}
              max={10}
              value={passengerCount}
              onChange={(e) => setPassengerCount(parseInt(e.target.value) || 1)}
              className="w-full border border-slate-300 rounded-xl p-2.5 bg-white font-medium focus:ring-2 focus:ring-[#0066CC] outline-none"
              required
            />
          </div>
        </div>

        {/* Purpose */}
        <div>
          <label className="block font-bold text-slate-700 mb-1">
            {currentLang.fields.purpose} *
          </label>
          <textarea
            value={purpose}
            onChange={(e) => setPurpose(e.target.value)}
            rows={2}
            placeholder="ระบุจุดประสงค์การเดินทาง และรายละเอียดที่เกี่ยวข้อง..."
            className="w-full border border-slate-300 rounded-xl p-2.5 bg-white font-medium focus:ring-2 focus:ring-[#0066CC] outline-none"
            required
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full bg-[#0066CC] hover:bg-[#0052A3] text-white font-bold py-3 rounded-xl shadow-md transition text-xs mt-2 disabled:opacity-50"
        >
          {loading ? 'Submitting...' : 'ส่งคำขอจองรถ (Submit Booking Request)'}
        </button>
      </form>
    </div>
  );
}
