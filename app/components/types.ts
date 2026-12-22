export type Lang = 'TH' | 'EN' | 'JP';
export type Role = 'IT' | 'Admin' | 'Employee' | 'Driver';
export type Status = 'Pending' | 'Approved' | 'Completed' | 'Rejected' | 'Cancelled';
export type CarStatus = 'Available' | 'Maintenance' | 'Inactive';

export type Category = 
  | 'General Transfer'
  | 'Airport Transfer'
  | 'Customer Visit'
  | 'Weekend Golf'
  | 'Corporate Documents'
  | 'Urgent Delivery'
  | 'Other';

export interface User {
  id: string;
  employee_id: string;
  password?: string;
  full_name: string;
  nickname?: string | null;
  department: string;
  phone?: string | null;
  role: Role;
  is_active: boolean;
  created_at?: string;
  updated_at?: string;
}

export interface Car {
  id: string;
  name: string;
  license_plate: string;
  capacity: number;
  assigned_driver_id?: string | null;
  status: CarStatus;
  maintenance_note?: string | null;
  created_at?: string;
  updated_at?: string;
}

export interface Booking {
  id: string;
  user_id: string;
  car_id: string;
  driver_id?: string | null;
  start_datetime: string;
  end_datetime: string;
  category: Category;
  destination: string;
  passenger_count: number;
  flight_number?: string | null;
  purpose?: string | null;
  status: Status;
  completed_at?: string | null;
  created_at?: string;
  updated_at?: string;
}

export interface BookingWithDetails extends Booking {
  user?: User;
  car?: Car;
  driver?: User;
}
