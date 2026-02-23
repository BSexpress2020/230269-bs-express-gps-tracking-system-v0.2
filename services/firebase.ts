
import { initializeApp } from "firebase/app";
import { 
  getFirestore, 
  collection, 
  onSnapshot, 
  doc, 
  updateDoc, 
  deleteDoc, 
  setDoc,
  getDocs,
  getDoc,
  query,
  where,
  arrayUnion,
  FirestoreError,
  increment,
  orderBy,
  limit
} from "firebase/firestore";
import { Vehicle, Driver, VehicleStatus, User, Geofence, DeliveryTask, Alert, UserRole, TaskStatus } from "../types";

// Safe access to environment variables
const getEnvVar = (key: string, fallback: string) => {
  try {
    // @ts-ignore
    const env = import.meta.env || {};
    return env[key] || fallback;
  } catch (e) {
    return fallback;
  }
};

// Note: If you have your own Firebase project, replace these credentials.
// If the connection fails, the app will automatically switch to "Demo Mode" using Mock Data.
const firebaseConfig = {
  apiKey: getEnvVar('VITE_FIREBASE_API_KEY', "AIzaSyCzs6MiG188FXeHfYTYI1MKOEi3j7zIZic"),
  authDomain: "gps-tracking-1bcce.firebaseapp.com",
  projectId: "gps-tracking-1bcce",
  storageBucket: "gps-tracking-1bcce.firebasestorage.app",
  messagingSenderId: "919787692420",
  appId: "1:919787692420:web:d48951589dac7f37e4bdd1",
  measurementId: "G-SSHQWWP1HP"
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

const VEHICLES_COL = "vehicles";
const DRIVERS_COL = "drivers";
const USERS_COL = "users";
const GEOFENCES_COL = "geofences";
const TASKS_COL = "tasks";
const ALERTS_COL = "alerts";

// --- MOCK DATA FOR FALLBACK (DEMO MODE) ---
const MOCK_VEHICLES: Vehicle[] = [
  {
    id: 'V-101',
    plate: '70-1122',
    type: '6-Wheel Truck',
    status: VehicleStatus.IN_TRANSIT,
    driverName: 'Somchai P.',
    currentLocation: { lat: 13.7563, lng: 100.5018, name: 'Bangkok' },
    destination: { lat: 13.6899, lng: 100.7501, name: 'Suvarnabhumi' },
    fuelLevel: 75,
    speed: 65,
    heading: 90,
    lastUpdate: 'Now',
    routeHistory: [{lat: 13.7563, lng: 100.5018, name: 'Start'}],
    mileage: 450,
    fuelConsumptionRate: 12,
    currentFuelPrice: 35
  },
  {
    id: 'V-102',
    plate: '70-3344',
    type: '10-Wheel Truck',
    status: VehicleStatus.IDLE,
    driverName: 'Wichai S.',
    currentLocation: { lat: 14.9799, lng: 102.0978, name: 'Nakhon Ratchasima' },
    destination: { lat: 14.9799, lng: 102.0978, name: 'Nakhon Ratchasima' },
    fuelLevel: 40,
    speed: 0,
    heading: 0,
    lastUpdate: '10 min ago',
    routeHistory: [],
    mileage: 1200,
    fuelConsumptionRate: 8,
    currentFuelPrice: 35
  },
  {
    id: 'V-103',
    plate: '70-5566',
    type: '4-Wheel Pickup',
    status: VehicleStatus.MAINTENANCE,
    driverName: 'Mana J.',
    currentLocation: { lat: 13.8000, lng: 100.5500, name: 'Service Center' },
    destination: { lat: 13.8000, lng: 100.5500, name: 'Service Center' },
    fuelLevel: 10,
    speed: 0,
    heading: 0,
    lastUpdate: '2 hours ago',
    routeHistory: [],
    mileage: 2800,
    fuelConsumptionRate: 10,
    currentFuelPrice: 35
  }
];

const MOCK_DRIVERS: Driver[] = [
  { 
    id: 'D-001', 
    name: 'Somchai P.', 
    phone: '081-111-1111', 
    status: 'ACTIVE', 
    score: 95, 
    userId: 'U-002',
    totalDistance: 12500,
    totalHours: 320,
    completedTrips: 45,
    onTimeRate: 98,
    safetyIncidents: 0
  },
  { 
    id: 'D-002', 
    name: 'Wichai S.', 
    phone: '089-999-9999', 
    status: 'ACTIVE', 
    score: 88,
    totalDistance: 8900,
    totalHours: 210,
    completedTrips: 28,
    onTimeRate: 92,
    safetyIncidents: 1
  },
  { 
    id: 'D-003', 
    name: 'Mana J.', 
    phone: '086-666-6666', 
    status: 'INACTIVE', 
    score: 92,
    totalDistance: 5400,
    totalHours: 150,
    completedTrips: 15,
    onTimeRate: 95,
    safetyIncidents: 0
  }
];

const MOCK_USERS: User[] = [
  { id: 'U-001', name: 'Admin User', role: UserRole.ADMIN, username: 'admin', password: 'password', isOnline: true },
  { id: 'U-002', name: 'Driver User', role: UserRole.DRIVER, username: 'driver', password: 'password', isOnline: false }
];

const MOCK_TASKS: DeliveryTask[] = [
  { id: 'T-001', vehicleId: 'V-101', title: 'ส่งอะไหล่โรงงาน A', location: {lat: 13.6899, lng: 100.7501, name: 'Factory A'}, status: TaskStatus.IN_PROGRESS },
  { id: 'T-002', vehicleId: 'V-101', title: 'รับสินค้าโกดัง B', location: {lat: 13.7000, lng: 100.7000, name: 'Warehouse B'}, status: TaskStatus.PENDING }
];

const MOCK_ALERTS: Alert[] = [
  { id: 'A-001', vehicleId: 'V-103', type: 'MAINTENANCE', message: 'ถึงกำหนดถ่ายน้ำมันเครื่อง', timestamp: 'Today, 08:00', severity: 'medium' }
];

const MOCK_GEOFENCES: Geofence[] = [
  { id: 'G-001', name: 'Bangkok Hub', lat: 13.7563, lng: 100.5018, radius: 2000, type: 'SAFE' }
];

// Helper: Calculate distance in KM using Haversine formula
const calculateDistance = (lat1: number, lon1: number, lat2: number, lon2: number): number => {
  const R = 6371; // Earth's radius in km
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLon = (lon2 - lon1) * Math.PI / 180;
  const a = 
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * 
    Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
};

// Alert Logic: Check and trigger fuel alert
const checkVehicleAlerts = async (vehicle: Vehicle) => {
  try {
    if (vehicle.fuelLevel < 15) {
      const alertId = `ALT-FUEL-${vehicle.id}-${Date.now()}`;
      const newAlert: Alert = {
        id: alertId,
        vehicleId: vehicle.id,
        type: 'FUEL',
        message: `ระดับน้ำมันต่ำผิดปกติ (${vehicle.fuelLevel.toFixed(1)}%) สำหรับรถทะเบียน ${vehicle.plate}`,
        timestamp: new Date().toLocaleString('th-TH'),
        severity: 'high'
      };
      await setDoc(doc(db, ALERTS_COL, alertId), newAlert);
    }
  } catch (e) {
    console.warn("Cannot save alert (Mock Mode)");
  }
};

// --- Generic Fallback Wrapper ---
function createSafeSubscriber<T>(
  collectionName: string, 
  mockData: T[], 
  onData: (data: T[]) => void, 
  onError?: (error: FirestoreError) => void
) {
  try {
    return onSnapshot(collection(db, collectionName), (snapshot) => {
      // @ts-ignore
      onData(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as T)));
    }, (error) => {
      console.warn(`Firestore [${collectionName}] unavailable, switching to Demo Mode.`);
      onData(mockData);
      // We purposefully don't call onError to avoid UI error modals in demo mode
    });
  } catch (e) {
    console.warn(`Firestore init failed for [${collectionName}], using Mock Data.`);
    onData(mockData);
    return () => {};
  }
}

// --- Vehicle Services ---
export const subscribeToVehicles = (onData: (vehicles: Vehicle[]) => void, onError?: (error: FirestoreError) => void) => {
  return createSafeSubscriber(VEHICLES_COL, MOCK_VEHICLES, onData, onError);
};

export const updateVehicleLocation = async (id: string, lat: number, lng: number, speed: number, heading: number) => {
  try {
    const vRef = doc(db, VEHICLES_COL, id);
    const now = new Date().toLocaleTimeString('th-TH');
    
    const vSnap = await getDoc(vRef);
    let distanceInc = 0;
    let currentFuel = 100;
    
    if (vSnap.exists()) {
      const data = vSnap.data() as Vehicle;
      currentFuel = data.fuelLevel || 100;
      if (data.currentLocation) {
        distanceInc = calculateDistance(data.currentLocation.lat, data.currentLocation.lng, lat, lng);
      }
    }

    const mileageIncrease = distanceInc > 0.005 ? distanceInc : 0;
    const fuelDrop = (mileageIncrease / 8) * 1.5; 
    const newFuel = Math.max(0, currentFuel - fuelDrop);

    const updatedFields = {
      "currentLocation.lat": lat,
      "currentLocation.lng": lng,
      routeHistory: arrayUnion({ lat, lng, name: `Log ${now}`, timestamp: Date.now(), speed }),
      speed: Math.round(speed),
      heading: heading,
      lastUpdate: now,
      status: speed > 2 ? VehicleStatus.IN_TRANSIT : VehicleStatus.IDLE,
      mileage: increment(mileageIncrease),
      fuelLevel: newFuel
    };

    await updateDoc(vRef, updatedFields);
    
    if (newFuel < 15) {
      const data = vSnap.data() as Vehicle;
      checkVehicleAlerts({ ...data, ...updatedFields, fuelLevel: newFuel });
    }
  } catch (e) {
    console.log("Mock update location for", id);
    // In a real app, we might update local mock state here
  }
};

export const getVehicleHistory = async (vehicleId: string, start: Date, end: Date): Promise<any[]> => {
  // In a real app, query Firestore for history within range
  // For demo, return mock data or the current vehicle's routeHistory
  const v = MOCK_VEHICLES.find(v => v.id === vehicleId);
  if (v && v.routeHistory) {
     // Add mock timestamps if missing
     return v.routeHistory.map((loc, i) => ({
        ...loc,
        timestamp: loc.timestamp || Date.now() - (v.routeHistory.length - i) * 60000, // 1 min apart
        speed: loc.speed || Math.random() * 80
     }));
  }
  return [];
};

export const clearVehicleHistory = async (id: string) => {
  try {
    const vRef = doc(db, VEHICLES_COL, id);
    await updateDoc(vRef, { routeHistory: [], mileage: 0 });
  } catch(e) { console.log("Mock clear history"); }
};

export const updateVehicleInDB = async (vehicle: Vehicle) => {
  try {
    await setDoc(doc(db, VEHICLES_COL, vehicle.id), vehicle);
    await checkVehicleAlerts(vehicle);
  } catch(e) { console.log("Mock update vehicle"); }
};

export const addVehicleToDB = async (vehicle: Vehicle) => {
  try {
    const data = {
      ...vehicle,
      mileage: vehicle.mileage || 0,
      fuelConsumptionRate: vehicle.fuelConsumptionRate || 8,
      currentFuelPrice: vehicle.currentFuelPrice || 35
    };
    await setDoc(doc(db, VEHICLES_COL, vehicle.id), data);
    await checkVehicleAlerts(data as Vehicle);
  } catch(e) { console.log("Mock add vehicle"); }
};

export const deleteVehicleFromDB = async (id: string) => {
  try {
    await deleteDoc(doc(db, VEHICLES_COL, id));
  } catch(e) { console.log("Mock delete vehicle"); }
};

// --- Alerts Services ---
export const subscribeToAlerts = (onData: (alerts: Alert[]) => void) => {
  try {
    const q = query(collection(db, ALERTS_COL), orderBy("timestamp", "desc"), limit(50));
    return onSnapshot(q, (snapshot) => {
      onData(snapshot.docs.map(doc => ({ ...doc.data() } as Alert)));
    }, () => onData(MOCK_ALERTS));
  } catch (e) {
    onData(MOCK_ALERTS);
    return () => {};
  }
};

export const deleteAlertFromDB = async (id: string) => {
  try {
    await deleteDoc(doc(db, ALERTS_COL, id));
  } catch(e) { console.log("Mock delete alert"); }
};

// --- Geofence Services ---
export const subscribeToGeofences = (onData: (data: Geofence[]) => void) => {
  return createSafeSubscriber(GEOFENCES_COL, MOCK_GEOFENCES, onData);
};

export const saveGeofence = async (fence: Geofence) => {
  try {
    await setDoc(doc(db, GEOFENCES_COL, fence.id), fence);
  } catch(e) { console.log("Mock save geofence"); }
};

export const deleteGeofence = async (id: string) => {
  try {
    await deleteDoc(doc(db, GEOFENCES_COL, id));
  } catch(e) { console.log("Mock delete geofence"); }
};

// --- Task Services ---
export const subscribeToTasks = (onData: (data: DeliveryTask[]) => void) => {
  return createSafeSubscriber(TASKS_COL, MOCK_TASKS, onData);
};

export const updateTaskStatus = async (taskId: string, status: string, notes?: string) => {
  try {
    const updateData: any = { status };
    if (status === 'ถึงจุดหมาย') updateData.checkInTime = new Date().toLocaleTimeString('th-TH');
    if (status === 'ส่งสำเร็จ') updateData.completedTime = new Date().toLocaleTimeString('th-TH');
    if (notes) updateData.notes = notes;
    await updateDoc(doc(db, TASKS_COL, taskId), updateData);
  } catch(e) { console.log("Mock update task"); }
};

// --- Driver Services ---
export const subscribeToDrivers = (onData: (drivers: Driver[]) => void) => {
  return createSafeSubscriber(DRIVERS_COL, MOCK_DRIVERS, onData);
};

export const subscribeToUsers = (onData: (users: User[]) => void) => {
  return createSafeSubscriber(USERS_COL, MOCK_USERS, onData);
};

export const updateUserStatus = async (userId: string, isOnline: boolean) => {
  try {
    const userRef = doc(db, USERS_COL, userId);
    await setDoc(userRef, {
      isOnline,
      lastActive: new Date().toLocaleTimeString('th-TH')
    }, { merge: true });
  } catch(e) { console.log("Mock update status"); }
};

export const validateUserLogin = async (username: string, password: string): Promise<User | null> => {
  try {
    const q = query(collection(db, USERS_COL), where("username", "==", username));
    const querySnapshot = await getDocs(q);
    if (querySnapshot.empty) throw new Error("User not found");
    
    let foundUser: User | null = null;
    querySnapshot.forEach((doc) => {
      const userData = doc.data() as User;
      if (userData.password === password) foundUser = { ...userData, id: doc.id };
    });
    return foundUser;
  } catch (err) {
    console.warn("Firebase Login failed, trying Mock Data");
    // Fallback to mock users
    const mockUser = MOCK_USERS.find(u => u.username === username && u.password === password);
    return mockUser || null;
  }
};

export const addDriverToDB = async (d: Driver) => { try { await setDoc(doc(db, DRIVERS_COL, d.id), d); } catch(e){} };
export const updateDriverInDB = async (d: Driver) => { try { await updateDoc(doc(db, DRIVERS_COL, d.id), {...d}); } catch(e){} };
export const deleteDriverFromDB = async (id: string) => { try { await deleteDoc(doc(db, DRIVERS_COL, id)); } catch(e){} };
export const addUserToDB = async (u: User) => { try { await setDoc(doc(db, USERS_COL, u.id), u); } catch(e){} };
export const updateUserInDB = async (u: User) => { try { await updateDoc(doc(db, USERS_COL, u.id), {...u}); } catch(e){} };
export const deleteUserFromDB = async (id: string) => { try { await deleteDoc(doc(db, USERS_COL, id)); } catch(e){} };
