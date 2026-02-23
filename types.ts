
export enum VehicleStatus {
  IN_TRANSIT = 'กำลังขนส่ง',
  IDLE = 'ว่าง',
  MAINTENANCE = 'ซ่อมบำรุง',
  OFFLINE = 'ออฟไลน์'
}

export enum UserRole {
  ADMIN = 'ADMIN',
  DRIVER = 'DRIVER'
}

export enum TaskStatus {
  PENDING = 'รอดำเนินการ',
  IN_PROGRESS = 'กำลังไปส่ง',
  ARRIVED = 'ถึงจุดหมาย',
  COMPLETED = 'ส่งสำเร็จ'
}

export interface User {
  id: string;
  name: string;
  role: UserRole;
  username?: string;
  password?: string;
  avatar?: string;
  isOnline?: boolean;
  lastActive?: string;
}

export interface Geofence {
  id: string;
  name: string;
  lat: number;
  lng: number;
  radius: number; // in meters
  type: 'SAFE' | 'RESTRICTED' | 'WAREHOUSE';
  shapeType?: 'CIRCLE' | 'ADMIN_AREA';
  province?: string;
  district?: string;
  subDistrict?: string;
  assignedVehicleIds?: string[];
}

export interface DeliveryTask {
  id: string;
  vehicleId: string;
  title: string;
  location: Location;
  status: TaskStatus;
  checkInTime?: string;
  completedTime?: string;
  notes?: string;
}

export interface DriverHistoryLog {
  id: string;
  vehicleId: string;
  vehiclePlate: string;
  action: 'ASSIGNED' | 'UNASSIGNED';
  timestamp: string;
  note?: string;
}

export interface Driver {
  id: string;
  name: string;
  phone: string;
  status: 'ACTIVE' | 'INACTIVE';
  assignedVehicleId?: string | null;
  userId?: string | null;
  history?: DriverHistoryLog[];
  score?: number; // 0-100 safety score
  // Performance Metrics
  totalDistance?: number; // km
  totalHours?: number;
  completedTrips?: number;
  onTimeRate?: number; // percentage
  safetyIncidents?: number;
}

export interface Location {
  lat: number;
  lng: number;
  name: string;
  timestamp?: number;
  speed?: number;
}

export interface Alert {
  id: string;
  vehicleId: string;
  type: 'FUEL' | 'SPEED' | 'OFF_ROUTE' | 'MAINTENANCE' | 'GEOFENCE';
  message: string;
  timestamp: string;
  severity: 'low' | 'medium' | 'high';
}

export interface Vehicle {
  id: string;
  plate: string;
  type: string;
  status: VehicleStatus;
  driverName: string;
  currentLocation: Location;
  destination: Location;
  fuelLevel: number;
  speed: number;
  heading: number;
  lastUpdate: string;
  routeHistory: Location[];
  loadCapacity?: string;
  isMobileTracked?: boolean;
  // New Fields for Mileage & Fuel
  mileage: number; // Current trip distance in km
  fuelConsumptionRate: number; // km per liter
  currentFuelPrice?: number; // Price per liter
}
