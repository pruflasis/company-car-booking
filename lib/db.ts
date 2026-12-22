import { supabase, isSupabaseConfigured } from './supabase';
import { User, Car, Booking, BookingWithDetails, Role } from '@/app/components/types';
import { localInputToBangkokISO } from './datetime';

export interface DbResult<T> {
  data: T | null;
  error: string | null;
}

export interface ConflictCheckParams {
  carId: string;
  driverId?: string | null;
  startDatetime: string;
  endDatetime: string;
  excludeBookingId?: string;
}

export interface ConflictCheckResult {
  hasConflict: boolean;
  conflicts: Booking[];
}

export const SEED_USERS: User[] = [
  {
    id: '11111111-1111-1111-1111-111111111111',
    employee_id: 'IT01',
    password: '1234',
    full_name: 'IT Support',
    nickname: 'IT',
    department: 'IT',
    phone: '081-000-0001',
    role: 'IT',
    is_active: true,
  },
  {
    id: '22222222-2222-2222-2222-222222222222',
    employee_id: 'ADMIN01',
    password: '1234',
    full_name: 'General Manager',
    nickname: 'ADMIN',
    department: 'Administration',
    phone: '081-000-0002',
    role: 'Admin',
    is_active: true,
  },
  {
    id: '33333333-3333-3333-3333-333333333333',
    employee_id: '0001',
    password: '1234',
    full_name: 'Mr. Somchai Prasert',
    nickname: 'CHAI',
    department: 'Sales',
    phone: '081-999-1111',
    role: 'Employee',
    is_active: true,
  },
  {
    id: '44444444-4444-4444-4444-444444444444',
    employee_id: '0004',
    password: '1234',
    full_name: 'Mr. Vorrarat Johnsuwan',
    nickname: 'OAK',
    department: 'Administration',
    phone: '081-809-0393',
    role: 'Driver',
    is_active: true,
  },
  {
    id: '55555555-5555-5555-5555-555555555555',
    employee_id: '0005',
    password: '1234',
    full_name: 'Mr. Weerasak Poddurng',
    nickname: 'TAI',
    department: 'Administration',
    phone: '086-507-7278',
    role: 'Driver',
    is_active: true,
  },
];

export const SEED_CARS: Car[] = [
  {
    id: 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa',
    name: 'รถตู้ 1 (Van 1 VIP)',
    license_plate: 'ฮง 1111',
    capacity: 7,
    assigned_driver_id: '44444444-4444-4444-4444-444444444444',
    status: 'Available',
    maintenance_note: 'ตรวจเช็คสภาพสม่ำเสมอ',
  },
  {
    id: 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb',
    name: 'รถตู้ 2 (Van 2 Standard)',
    license_plate: 'ฮง 2222',
    capacity: 7,
    assigned_driver_id: '55555555-5555-5555-5555-555555555555',
    status: 'Available',
    maintenance_note: 'พร้อมใช้งาน',
  },
];

export const SEED_BOOKINGS: Booking[] = [];

const getLocal = <T>(key: string, defaultValue: T): T => {
  if (typeof window === 'undefined') return defaultValue;
  try {
    const item = window.localStorage.getItem(key);
    return item ? JSON.parse(item) : defaultValue;
  } catch {
    return defaultValue;
  }
};

const setLocal = <T>(key: string, value: T): void => {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch (e) {
    console.error('LocalStorage write failed:', e);
  }
};

// ลบคีย์ที่มีค่าเป็น undefined ออกทั้งหมด เพื่อไม่ให้ส่งคอลัมน์ว่างไปชน UUID ของ Supabase
const cleanObject = <T extends Record<string, unknown>>(obj: T): Record<string, unknown> => {
  const cleaned: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(obj)) {
    if (value !== undefined) {
      cleaned[key] = value;
    }
  }
  return cleaned;
};

// ==========================================
// CONFLICT CHECK API (Soft Warning)
// ==========================================
export async function checkBookingConflict(params: ConflictCheckParams): Promise<ConflictCheckResult> {
  const { carId, driverId, startDatetime, endDatetime, excludeBookingId } = params;

  if (!carId || !startDatetime || !endDatetime) {
    return { hasConflict: false, conflicts: [] };
  }

  const startISO = startDatetime.includes('Z') || /[+-]\d{2}/.test(startDatetime)
    ? new Date(startDatetime).toISOString()
    : localInputToBangkokISO(startDatetime);

  const endISO = endDatetime.includes('Z') || /[+-]\d{2}/.test(endDatetime)
    ? new Date(endDatetime).toISOString()
    : localInputToBangkokISO(endDatetime);

  if (isSupabaseConfigured()) {
    try {
      let query = supabase
        .from('bookings')
        .select('*')
        .in('status', ['Pending', 'Approved'])
        .lt('start_datetime', endISO)
        .gt('end_datetime', startISO);

      if (excludeBookingId) {
        query = query.neq('id', excludeBookingId);
      }

      if (driverId) {
        query = query.or(`car_id.eq.${carId},driver_id.eq.${driverId}`);
      } else {
        query = query.eq('car_id', carId);
      }

      const { data, error } = await query;
      if (!error && data) {
        return {
          hasConflict: data.length > 0,
          conflicts: data as Booking[],
        };
      }
      if (error) {
        console.error('Supabase checkBookingConflict error:', error.message);
      }
    } catch (e) {
      console.error('Supabase checkBookingConflict exception:', e);
    }
  }

  // LocalStorage Fallback
  const current = getLocal<Booking[]>('senju_bookings', SEED_BOOKINGS);
  const conflicts = current.filter((b) => {
    if (excludeBookingId && b.id === excludeBookingId) return false;
    if (b.status !== 'Pending' && b.status !== 'Approved') return false;
    const isOverlap = b.start_datetime < endISO && b.end_datetime > startISO;
    if (!isOverlap) return false;
    const sameCar = b.car_id === carId;
    const sameDriver = Boolean(driverId && b.driver_id === driverId);
    return sameCar || sameDriver;
  });

  return {
    hasConflict: conflicts.length > 0,
    conflicts,
  };
}

// ==========================================
// USERS API
// ==========================================
export async function fetchUsers(): Promise<User[]> {
  if (isSupabaseConfigured()) {
    const { data, error } = await supabase
      .from('users')
      .select('*')
      .order('employee_id', { ascending: true });
    if (!error && data) {
      setLocal('senju_users', data);
      return data as User[];
    }
    if (error) console.error('Supabase fetchUsers error:', error.message);
  }
  return getLocal<User[]>('senju_users', SEED_USERS);
}

export async function saveUser(
  user: Partial<User> & { employee_id: string }
): Promise<DbResult<User>> {
  const { id, created_at: _c, updated_at: _u, ...rest } = user;
  const isUpdate = Boolean(id);
  const now = new Date().toISOString();
  const payload = cleanObject(rest);

  if (isUpdate && payload.password === '') {
    delete payload.password;
  }

  if (isSupabaseConfigured()) {
    if (isUpdate) {
      const { data, error } = await supabase
        .from('users')
        .update({ ...payload, updated_at: now })
        .eq('id', id)
        .select()
        .single();
      if (error) {
        console.error('Supabase saveUser error:', error.message);
        return { data: null, error: error.message };
      }
      return { data: data as User, error: null };
    } else {
      const { data, error } = await supabase
        .from('users')
        .insert({ ...payload, created_at: now, updated_at: now })
        .select()
        .single();
      if (error) {
        console.error('Supabase saveUser error:', error.message);
        return { data: null, error: error.message };
      }
      return { data: data as User, error: null };
    }
  }

  const current = getLocal<User[]>('senju_users', SEED_USERS);
  let saved: User;
  if (isUpdate) {
    saved = { ...current.find((u) => u.id === id)!, ...user, id: id!, updated_at: now } as User;
    setLocal('senju_users', current.map((u) => (u.id === id ? saved : u)));
  } else {
    saved = {
      id: crypto.randomUUID(),
      employee_id: user.employee_id,
      password: user.password || '1234',
      full_name: user.full_name || '',
      nickname: user.nickname || null,
      department: user.department || 'Sales',
      phone: user.phone || null,
      role: (user.role as Role) || 'Employee',
      is_active: user.is_active ?? true,
      created_at: now,
      updated_at: now,
    };
    setLocal('senju_users', [...current, saved]);
  }
  return { data: saved, error: null };
}

export async function deleteUser(id: string): Promise<DbResult<boolean>> {
  if (isSupabaseConfigured()) {
    const { error } = await supabase.from('users').delete().eq('id', id);
    if (error) {
      console.error('Supabase deleteUser error:', error.message);
      return { data: null, error: error.message };
    }
    return { data: true, error: null };
  }
  const current = getLocal<User[]>('senju_users', SEED_USERS);
  setLocal('senju_users', current.filter((u) => u.id !== id));
  return { data: true, error: null };
}

// ==========================================
// CARS API
// ==========================================
export async function fetchCars(): Promise<Car[]> {
  if (isSupabaseConfigured()) {
    const { data, error } = await supabase
      .from('cars')
      .select('*')
      .order('name', { ascending: true });
    if (!error && data) {
      setLocal('senju_cars', data);
      return data as Car[];
    }
    if (error) console.error('Supabase fetchCars error:', error.message);
  }
  return getLocal<Car[]>('senju_cars', SEED_CARS);
}

export async function saveCar(car: Partial<Car>): Promise<DbResult<Car>> {
  const { id, created_at: _c, updated_at: _u, ...rest } = car;
  const isUpdate = Boolean(id);
  const now = new Date().toISOString();
  const payload = cleanObject(rest);

  if (isSupabaseConfigured()) {
    if (isUpdate) {
      const { data, error } = await supabase
        .from('cars')
        .update({ ...payload, updated_at: now })
        .eq('id', id)
        .select()
        .single();
      if (error) {
        console.error('Supabase saveCar error:', error.message);
        return { data: null, error: error.message };
      }
      return { data: data as Car, error: null };
    } else {
      const { data, error } = await supabase
        .from('cars')
        .insert({ ...payload, created_at: now, updated_at: now })
        .select()
        .single();
      if (error) {
        console.error('Supabase saveCar error:', error.message);
        return { data: null, error: error.message };
      }
      return { data: data as Car, error: null };
    }
  }

  const current = getLocal<Car[]>('senju_cars', SEED_CARS);
  let saved: Car;
  if (isUpdate) {
    saved = { ...current.find((c) => c.id === id)!, ...car, id: id!, updated_at: now } as Car;
    setLocal('senju_cars', current.map((c) => (c.id === id ? saved : c)));
  } else {
    saved = {
      id: crypto.randomUUID(),
      name: car.name || '',
      license_plate: car.license_plate || '',
      capacity: car.capacity || 7,
      assigned_driver_id: car.assigned_driver_id || null,
      status: car.status || 'Available',
      maintenance_note: car.maintenance_note || null,
      created_at: now,
      updated_at: now,
    };
    setLocal('senju_cars', [...current, saved]);
  }
  return { data: saved, error: null };
}

export async function deleteCar(id: string): Promise<DbResult<boolean>> {
  if (isSupabaseConfigured()) {
    const { error } = await supabase.from('cars').delete().eq('id', id);
    if (error) {
      console.error('Supabase deleteCar error:', error.message);
      return { data: null, error: error.message };
    }
    return { data: true, error: null };
  }
  const current = getLocal<Car[]>('senju_cars', SEED_CARS);
  setLocal('senju_cars', current.filter((c) => c.id !== id));
  return { data: true, error: null };
}

// ==========================================
// BOOKINGS API
// ==========================================
export async function fetchBookings(
  cachedUsers?: User[],
  cachedCars?: Car[]
): Promise<BookingWithDetails[]> {
  const users = cachedUsers && cachedUsers.length > 0 ? cachedUsers : await fetchUsers();
  const cars = cachedCars && cachedCars.length > 0 ? cachedCars : await fetchCars();

  if (isSupabaseConfigured()) {
    const { data, error } = await supabase
      .from('bookings')
      .select('*')
      .order('start_datetime', { ascending: false });
    if (!error && data) {
      setLocal('senju_bookings', data);
      return data.map((b: Booking) => ({
        ...b,
        user: users.find((u) => u.id === b.user_id),
        car: cars.find((c) => c.id === b.car_id),
        driver: users.find((u) => u.id === b.driver_id),
      }));
    }
    if (error) console.error('Supabase fetchBookings error:', error.message);
  }

  const localBookings = getLocal<Booking[]>('senju_bookings', SEED_BOOKINGS);
  return localBookings.map((b: Booking) => ({
    ...b,
    user: users.find((u) => u.id === b.user_id),
    car: cars.find((c) => c.id === b.car_id),
    driver: users.find((u) => u.id === b.driver_id),
  }));
}

export async function saveBooking(
  booking: Partial<BookingWithDetails>
): Promise<DbResult<Booking>> {
  const { id, created_at: _c, updated_at: _u, user: _usr, car: _car, driver: _drv, ...rest } = booking;
  const isUpdate = Boolean(id);
  const now = new Date().toISOString();
  const payload = cleanObject(rest);

  if (isSupabaseConfigured()) {
    if (isUpdate) {
      const { data, error } = await supabase
        .from('bookings')
        .update({ ...payload, updated_at: now })
        .eq('id', id)
        .select()
        .single();
      if (error) {
        console.error('Supabase saveBooking update error:', error.message);
        return { data: null, error: error.message };
      }
      return { data: data as Booking, error: null };
    } else {
      const { data, error } = await supabase
        .from('bookings')
        .insert({ ...payload, created_at: now, updated_at: now })
        .select()
        .single();
      if (error) {
        console.error('Supabase saveBooking insert error:', error.message);
        return { data: null, error: error.message };
      }
      return { data: data as Booking, error: null };
    }
  }

  const current = getLocal<Booking[]>('senju_bookings', SEED_BOOKINGS);
  let saved: Booking;
  if (isUpdate) {
    saved = { ...current.find((b) => b.id === id)!, ...payload, id: id!, updated_at: now } as Booking;
    setLocal('senju_bookings', current.map((b) => (b.id === id ? saved : b)));
  } else {
    saved = {
      id: crypto.randomUUID(),
      user_id: booking.user_id!,
      car_id: booking.car_id!,
      driver_id: booking.driver_id || null,
      start_datetime: booking.start_datetime!,
      end_datetime: booking.end_datetime!,
      category: booking.category || 'General Transfer',
      destination: booking.destination || '',
      passenger_count: booking.passenger_count || 1,
      flight_number: booking.flight_number || null,
      purpose: booking.purpose || '',
      status: booking.status || 'Pending',
      created_at: now,
      updated_at: now,
    };
    setLocal('senju_bookings', [saved, ...current]);
  }
  return { data: saved, error: null };
}

export async function deleteBooking(id: string): Promise<DbResult<boolean>> {
  if (isSupabaseConfigured()) {
    const { error } = await supabase.from('bookings').delete().eq('id', id);
    if (error) {
      console.error('Supabase deleteBooking error:', error.message);
      return { data: null, error: error.message };
    }
    return { data: true, error: null };
  }
  const current = getLocal<Booking[]>('senju_bookings', SEED_BOOKINGS);
  setLocal('senju_bookings', current.filter((b) => b.id !== id));
  return { data: true, error: null };
}
