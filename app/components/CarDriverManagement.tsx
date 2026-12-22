'use client';
import React, { useState } from 'react';
import { Car, User, CarStatus, Lang } from './types';
import { t } from './translations';

interface Props {
  cars: Car[];
  drivers: User[];
  lang: Lang;
  onSaveCar: (carData: Partial<Car>) => Promise<boolean>;
  onDeleteCar: (id: string) => Promise<boolean>;
}

export function CarDriverManagement({ cars, drivers, lang, onSaveCar, onDeleteCar }: Props) {
  const currentLang = t[lang];

  const [editingCarId, setEditingCarId] = useState<string | null>(null);
  const [name, setName] = useState('');
  const [licensePlate, setLicensePlate] = useState('');
  const [capacity, setCapacity] = useState<number>(7);
  const [assignedDriverId, setAssignedDriverId] = useState<string>('');
  const [status, setStatus] = useState<CarStatus>('Available');
  const [maintenanceNote, setMaintenanceNote] = useState('');

  const resetForm = () => {
    setEditingCarId(null);
    setName('');
    setLicensePlate('');
    setCapacity(7);
    setAssignedDriverId('');
    setStatus('Available');
    setMaintenanceNote('');
  };

  const handleEditCar = (c: Car) => {
    setEditingCarId(c.id);
    setName(c.name);
    setLicensePlate(c.license_plate);
    setCapacity(c.capacity);
    setAssignedDriverId(c.assigned_driver_id || '');
    setStatus(c.status);
    setMaintenanceNote(c.maintenance_note || '');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !licensePlate.trim()) return;

    await onSaveCar({
      id: editingCarId || undefined,
      name: name.trim(),
      license_plate: licensePlate.trim(),
      capacity,
      assigned_driver_id: assignedDriverId || null,
      status,
      maintenance_note: status === 'Maintenance' ? maintenanceNote.trim() : null,
    });

    resetForm();
  };

  // Only active drivers
  const activeDrivers = drivers.filter((d) => d.role === 'Driver' && d.is_active);

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Car Form (Add / Edit) */}
        <div className="lg:col-span-1 bg-white p-5 shadow-sm rounded-2xl border border-slate-200 text-xs">
          <h3 className="font-black text-sm text-[#0B2545] mb-3">
            {editingCarId ? '✏️ แก้ไขข้อมูลรถตู้' : '➕ เพิ่มรถตู้ใหม่'}
          </h3>

          <form onSubmit={handleSubmit} className="space-y-3">
            <div>
              <label className="block font-bold text-slate-700 mb-1">
                ชื่อรถตู้ (Car Name) *
              </label>
              <input
                type="text"
                placeholder="e.g. รถตู้ 1 (Van 1 VIP)"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full border border-slate-300 rounded-xl p-2 bg-white font-medium"
                required
              />
            </div>

            <div>
              <label className="block font-bold text-slate-700 mb-1">
                ทะเบียนรถ (License Plate) *
              </label>
              <input
                type="text"
                placeholder="e.g. ฮง 1111"
                value={licensePlate}
                onChange={(e) => setLicensePlate(e.target.value)}
                className="w-full border border-slate-300 rounded-xl p-2 bg-white font-mono font-bold"
                required
              />
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  ความจุที่นั่ง
                </label>
                <input
                  type="number"
                  min={1}
                  max={20}
                  value={capacity}
                  onChange={(e) => setCapacity(parseInt(e.target.value) || 7)}
                  className="w-full border border-slate-300 rounded-xl p-2 bg-white font-medium"
                  required
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  สถานะรถ
                </label>
                <select
                  value={status}
                  onChange={(e) => setStatus(e.target.value as CarStatus)}
                  className="w-full border border-slate-300 rounded-xl p-2 bg-white font-bold text-[#0066CC]"
                >
                  <option value="Available">พร้อมใช้งาน (Available)</option>
                  <option value="Maintenance">ซ่อมบำรุง (Maintenance)</option>
                  <option value="Inactive">ระงับใช้งาน (Inactive)</option>
                </select>
              </div>
            </div>

            {/* Dynamic Driver Pairing Dropdown */}
            <div>
              <label className="block font-bold text-slate-700 mb-1">
                มอบหมายคนขับประจำรถ (Assigned Driver)
              </label>
              <select
                value={assignedDriverId}
                onChange={(e) => setAssignedDriverId(e.target.value)}
                className="w-full border border-slate-300 rounded-xl p-2 bg-white font-medium"
              >
                <option value="">-- ไม่ระบุคนขับประจำ --</option>
                {activeDrivers.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.full_name} ({d.nickname || ''}) • {d.phone}
                  </option>
                ))}
              </select>
            </div>

            {status === 'Maintenance' && (
              <div>
                <label className="block font-bold text-amber-800 mb-1">
                  หมายเหตุการซ่อมบำรุง (Maintenance Note)
                </label>
                <textarea
                  placeholder="ระบุอาการซ่อม หรือกำหนดเสร็จ..."
                  value={maintenanceNote}
                  onChange={(e) => setMaintenanceNote(e.target.value)}
                  rows={2}
                  className="w-full border border-amber-300 rounded-xl p-2 bg-amber-50/50 text-amber-900"
                />
              </div>
            )}

            <div className="flex space-x-2 pt-2">
              <button
                type="submit"
                className="flex-1 bg-[#0066CC] hover:bg-[#0052A3] text-white font-bold py-2 rounded-xl transition"
              >
                {editingCarId ? 'บันทึกแก้ไข' : 'บันทึกรถใหม่'}
              </button>
              {editingCarId && (
                <button
                  type="button"
                  onClick={resetForm}
                  className="bg-slate-200 hover:bg-slate-300 text-slate-700 font-bold px-3 py-2 rounded-xl transition"
                >
                  ยกเลิก
                </button>
              )}
            </div>
          </form>
        </div>

        {/* Cars Fleet List (Middle/Right) */}
        <div className="lg:col-span-2 bg-white p-5 shadow-sm rounded-2xl border border-slate-200 text-xs space-y-4">
          <div className="flex justify-between items-center pb-2 border-b border-slate-100">
            <h3 className="font-black text-sm text-[#0B2545]">
              🚙 ข้อมูลรถตู้บริษัท (Company Vehicles)
            </h3>
            <span className="text-xs font-bold text-slate-500">
              Total Cars: {cars.length}
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            {cars.map((c) => {
              const driver = drivers.find((d) => d.id === c.assigned_driver_id);
              return (
                <div
                  key={c.id}
                  className="border border-slate-200 rounded-2xl p-4 bg-slate-50/50 hover:bg-slate-50 transition shadow-2xs space-y-2 flex flex-col justify-between"
                >
                  <div>
                    <div className="flex justify-between items-start mb-1.5">
                      <p className="font-bold text-slate-900 text-sm">
                        🚐 {c.name}
                      </p>
                      <span
                        className={`text-[9px] font-extrabold px-2 py-0.5 rounded-full border ${
                          c.status === 'Available'
                            ? 'bg-emerald-100 text-emerald-800 border-emerald-200'
                            : c.status === 'Maintenance'
                            ? 'bg-amber-100 text-amber-800 border-amber-200'
                            : 'bg-rose-100 text-rose-800 border-rose-200'
                        }`}
                      >
                        {currentLang.carStatuses[c.status] || c.status}
                      </span>
                    </div>

                    <p className="font-mono text-slate-700 font-bold text-xs">
                      ทะเบียน: <span className="text-[#0B2545]">{c.license_plate}</span> ({c.capacity} ที่นั่ง)
                    </p>

                    <div className="border-t border-slate-200/80 pt-1.5 mt-1.5">
                      <p className="text-slate-500 font-medium">
                        คนขับประจำ: <span className="font-bold text-slate-800">{driver ? `${driver.full_name} (${driver.nickname || ''})` : 'ไม่มีคนขับประจำ'}</span>
                      </p>
                      {driver?.phone && (
                        <p className="text-slate-500 font-mono text-[10px]">
                          📞 {driver.phone}
                        </p>
                      )}
                    </div>

                    {c.maintenance_note && (
                      <p className="text-[10px] text-amber-900 bg-amber-50 rounded-lg p-1.5 mt-2 font-medium">
                        ⚠️ ซ่อมบำรุง: {c.maintenance_note}
                      </p>
                    )}
                  </div>

                  <div className="flex justify-end space-x-2 pt-2 border-t border-slate-200/70">
                    <button
                      onClick={() => handleEditCar(c)}
                      className="bg-slate-200 hover:bg-slate-300 text-slate-800 font-bold px-2.5 py-1 rounded-lg text-[10px]"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => {
                        if (confirm(`คุณต้องการลบรถ ${c.name} หรือไม่?`)) {
                          onDeleteCar(c.id);
                        }
                      }}
                      className="bg-rose-50 hover:bg-rose-100 text-rose-700 font-bold px-2.5 py-1 rounded-lg text-[10px]"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Summary List of Drivers Linked with Click-to-Call */}
      <div className="bg-white p-5 shadow-sm rounded-2xl border border-slate-200 text-xs">
        <h3 className="font-black text-sm text-[#0B2545] mb-3">
          👨‍✈️ รายชื่อพนักงานขับรถของบริษัท (Company Drivers Summary)
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
          {activeDrivers.map((d) => {
            const pairedCar = cars.find((c) => c.assigned_driver_id === d.id);
            return (
              <div
                key={d.id}
                className="border border-slate-200 rounded-xl p-3 bg-slate-50 flex justify-between items-center"
              >
                <div>
                  <p className="font-bold text-slate-900 text-xs">
                    {d.full_name} {d.nickname ? `(${d.nickname})` : ''}
                  </p>
                  <p className="text-[10px] text-slate-500">
                    รถประจำ: <span className="font-semibold text-[#0066CC]">{pairedCar?.name || 'ไม่มี'}</span>
                  </p>
                </div>
                {d.phone && (
                  <a
                    href={`tel:${d.phone}`}
                    className="bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-300 px-2.5 py-1 rounded-lg font-mono font-bold text-[11px] flex items-center space-x-1"
                  >
                    <span>📞</span>
                    <span>{d.phone}</span>
                  </a>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
