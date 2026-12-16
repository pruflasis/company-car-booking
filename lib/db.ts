import { supabase, isSupabaseConfigured } from './supabase';
import { User, Car, Booking, BookingWithDetails, Role } from '@/app/components/types';

// Initial Mandatory Seed Data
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

export const SEED_BOOKINGS: Booking[] = [
  {
    id: 'c1111111-1111-1111-1111-111111111111',
    user_id: '33333333-3333-3333-3333-333333333333',
    car_id: 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa',
    driver_id: '44444444-4444-4444-4444-444444444444',
    start_datetime: new Date(Date.now() + 86400000).toISOString(),
    end_datetime: new Date(Date.now() + 86400000 + 14400000).toISOString(),
    category: 'Customer Visit',
    destination: 'อมตะซิตี้ ชลบุรี (Amata City)',
    passenger_count: 4,
    purpose: 'ประชุมความร่วมมือทางเทคนิคกับลูกค้า',
    status: 'Approved',
  },
  {
    id: 'c2222222-2222-2222-2222-222222222222',
    user_id: '33333333-3333-3333-3333-333333333333',
    car_id: 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb',
    driver_id: '55555555-5555-5555-5555-555555555555',
    start_datetime: new Date(Date.now() + 172800000).toISOString(),
    end_datetime: new Date(Date.now() + 172800000 + 14400000).toISOString(),
    category: 'Airport Transfer',
    destination: 'สนามบินสุวรรณภูมิ (BKK)',
    passenger_count: 2,
    flight_number: 'TG643',
    purpose: 'รับวิศวกรผู้เชี่ยวชาญจากประเทศญี่ปุ่น',
    status: 'Pending',
  },
];

// Helper to access LocalStorage cache safely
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

// ==========================================
// USERS API
// ==========================================
export async function fetchUsers(): Promise<User[]> {
  if (isSupabaseConfigured()) {
    try {
      const { data, error } = await supabase
        .from('users')
        .select('*')
        .order('employee_id', { ascending: true });
      if (!error && data && data.length > 0) {
        setLocal('senju_users', data);
        return data as User[];
      }
    } catch (e) {
      console.warn('Supabase fetchUsers fallback to local cache:', e);
    }
  }
  return getLocal<User[]>('senju_users', SEED_USERS);
}

export async function saveUser(user: Partial<User> & { employee_id: string }): Promise<User> {
  const isUpdate = Boolean(user.id);
  const now = new Date().toISOString();

  if (isSupabaseConfigured()) {
    try {
      if (isUpdate) {
        const { data, error } = await supabase
          .from('users')
          .update({ ...user, updated_at: now })
          .eq('id', user.id)
          .select()
          .single();
        if (!error && data) {
          await fetchUsers();
          return data as User;
        }
      } else {
        const { data, error } = await supabase
          .from('users')
          .insert([{ ...user, created_at: now, updated_at: now }])
          .select()
          .single();
        if (!error && data) {
          await fetchUsers();
          return data as User;
        }
      }
    } catch (e) {
      console.error('Supabase saveUser error:', e);
    }
  }

  // Local fallback
  const current = getLocal<User[]>('senju_users', SEED_USERS);
  let saved: User;
  if (isUpdate) {
    saved = { ...current.find(u => u.id === user.id)!, ...user, updated_at: now } as User;
    setLocal('senju_users', current.map(u => (u.id === user.id ? saved : u)));
  } else {
    saved = {
      id: crypto.randomUUID(),
      employee_id: user.employee_id,
      password: user.password || '1234',
      full_name: user.full_name || '',
      nickname: user.nickname || '',
      department: user.department || 'Sales',
      phone: user.phone || '',
      role: (user.role as Role) || 'Employee',
      is_active: user.is_active ?? true,
      created_at: now,
      updated_at: now,
    };
    setLocal('senju_users', [...current, saved]);
  }
  return saved;
}

export async function deleteUser(id: string): Promise<boolean> {
  if (isSupabaseConfigured()) {
    try {
      const { error } = await supabase.from('users').delete().eq('id', id);
      if (!error) {
        await fetchUsers();
        return true;
      }
    } catch (e) {
      console.error('Supabase deleteUser error:', e);
    }
  }
  const current = getLocal<User[]>('senju_users', SEED_USERS);
  setLocal('senju_users', current.filter(u => u.id !== id));
  return true;
}

// ==========================================
// CARS API
// ==========================================
export async function fetchCars(): Promise<Car[]> {
  if (isSupabaseConfigured()) {
    try {
      const { data, error } = await supabase
        .from('cars')
        .select('*')
        .order('name', { ascending: true });
      if (!error && data && data.length > 0) {
        setLocal('senju_cars', data);
        return data as Car[];
      }
    } catch (e) {
      console.warn('Supabase fetchCars fallback:', e);
    }
  }
  return getLocal<Car[]>('senju_cars', SEED_CARS);
}

export async function saveCar(car: Partial<Car>): Promise<Car> {
  const isUpdate = Boolean(car.id);
  const now = new Date().toISOString();

  if (isSupabaseConfigured()) {
    try {
      if (isUpdate) {
        const { data, error } = await supabase
          .from('cars')
          .update({ ...car, updated_at: now })
          .eq('id', car.id)
          .select()
          .single();
        if (!error && data) {
          await fetchCars();
          return data as Car;
        }
      } else {
        const { data, error } = await supabase
          .from('cars')
          .insert([{ ...car, created_at: now, updated_at: now }])
          .select()
          .single();
        if (!error && data) {
          await fetchCars();
          return data as Car;
        }
      }
    } catch (e) {
      console.error('Supabase saveCar error:', e);
    }
  }

  const current = getLocal<Car[]>('senju_cars', SEED_CARS);
  let saved: Car;
  if (isUpdate) {
    saved = { ...current.find(c => c.id === car.id)!, ...car, updated_at: now } as Car;
    setLocal('senju_cars', current.map(c => (c.id === car.id ? saved : c)));
  } else {
    saved = {
      id: crypto.randomUUID(),
      name: car.name || '',
      license_plate: car.license_plate || '',
      capacity: car.capacity || 7,
      assigned_driver_id: car.assigned_driver_id || null,
      status: car.status || 'Available',
      maintenance_note: car.maintenance_note || '',
      created_at: now,
      updated_at: now,
    };
    setLocal('senju_cars', [...current, saved]);
  }
  return saved;
}

export async function deleteCar(id: string): Promise<boolean> {
  if (isSupabaseConfigured()) {
    try {
      const { error } = await supabase.from('cars').delete().eq('id', id);
      if (!error) {
        await fetchCars();
        return true;
      }
    } catch (e) {
      console.error('Supabase deleteCar error:', e);
    }
  }
  const current = getLocal<Car[]>('senju_cars', SEED_CARS);
  setLocal('senju_cars', current.filter(c => c.id !== id));
  return true;
}

// ==========================================
// BOOKINGS API
// ==========================================
export async function fetchBookings(): Promise<BookingWithDetails[]> {
  const users = await fetchUsers();
  const cars = await fetchCars();

  if (isSupabaseConfigured()) {
    try {
      const { data, error } = await supabase
        .from('bookings')
        .select('*')
        .order('start_datetime', { ascending: false });
      if (!error && data) {
        const joined: BookingWithDetails[] = data.map((b: Booking) => ({
          ...b,
          user: users.find(u => u.id === b.user_id),
          car: cars.find(c => c.id === b.car_id),
          driver: users.find(u => u.id === b.driver_id),
        }));
        setLocal('senju_bookings', data);
        return joined;
      }
    } catch (e) {
      console.warn('Supabase fetchBookings fallback:', e);
    }
  }

  const localBookings = getLocal<Booking[]>('senju_bookings', SEED_BOOKINGS);
  return localBookings.map((b: Booking) => ({
    ...b,
    user: users.find(u => u.id === b.user_id),
    car: cars.find(c => c.id === b.car_id),
    driver: users.find(u => u.id === b.driver_id),
  }));
}

export async function saveBooking(booking: Partial<Booking>): Promise<Booking> {
  const isUpdate = Boolean(booking.id);
  const now = new Date().toISOString();

  if (isSupabaseConfigured()) {
    try {
      if (isUpdate) {
        const { data, error } = await supabase
          .from('bookings')
          .update({ ...booking, updated_at: now })
          .eq('id', booking.id)
          .select()
          .single();
        if (!error && data) {
          await fetchBookings();
          return data as Booking;
        }
      } else {
        const { data, error } = await supabase
          .from('bookings')
          .insert([{ ...booking, created_at: now, updated_at: now }])
          .select()
          .single();
        if (!error && data) {
          await fetchBookings();
          return data as Booking;
        }
      }
    } catch (e) {
      console.error('Supabase saveBooking error:', e);
    }
  }

  const current = getLocal<Booking[]>('senju_bookings', SEED_BOOKINGS);
  let saved: Booking;
  if (isUpdate) {
    saved = { ...current.find(b => b.id === booking.id)!, ...booking, updated_at: now } as Booking;
    setLocal('senju_bookings', current.map(b => (b.id === booking.id ? saved : b)));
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
  return saved;
}

export async function deleteBooking(id: string): Promise<boolean> {
  if (isSupabaseConfigured()) {
    try {
      const { error } = await supabase.from('bookings').delete().eq('id', id);
      if (!error) {
        await fetchBookings();
        return true;
      }
    } catch (e) {
      console.error('Supabase deleteBooking error:', e);
    }
  }
  const current = getLocal<Booking[]>('senju_bookings', SEED_BOOKINGS);
  setLocal('senju_bookings', current.filter(b => b.id !== id));
  return true;
}
