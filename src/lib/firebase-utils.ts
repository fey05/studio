import { initializeApp, getApps } from 'firebase/app';
import { getDatabase, ref, set, onValue, serverTimestamp, get } from 'firebase/database';
import { USERS } from './constants';

/**
 * PASTE YOUR FIREBASE CONFIG HERE
 */
const firebaseConfig = {
  apiKey: "YOUR_API_KEY",
  authDomain: "YOUR_PROJECT_ID.firebaseapp.com",
  databaseURL: "https://YOUR_PROJECT_ID-default-rtdb.firebaseio.com",
  projectId: "YOUR_PROJECT_ID",
  storageBucket: "YOUR_PROJECT_ID.appspot.com",
  messagingSenderId: "YOUR_SENDER_ID",
  appId: "YOUR_APP_ID"
};

// Initialize Firebase
let db: any = null;
try {
  if (firebaseConfig.apiKey !== "YOUR_API_KEY") {
    const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApps()[0];
    db = getDatabase(app);
  } else {
    console.warn("Firebase Config not provided. System is running in Prototype Mock Mode.");
  }
} catch (e) {
  console.warn("Firebase initialization failed:", e);
}

export type HistoryPoint = {
  latitude: number;
  longitude: number;
  timestamp: number;
};

export type LocationData = {
  userId: string;
  blindName: string;
  latitude: number;
  longitude: number;
  accuracy: number;
  timestamp: number;
  sharing_status: 'online' | 'offline' | 'live';
  battery_level?: number;
  is_emergency?: boolean;
  history?: HistoryPoint[];
};

// Internal registry for prototype mock sessions
// Pre-populate with USERS to ensure Caretaker sees data immediately
const mockSessions: Record<string, LocationData> = {};

// Initialize mock data from constants
Object.values(USERS).forEach(user => {
  mockSessions[user.id] = {
    userId: user.id,
    blindName: user.blindName,
    latitude: user.home.lat,
    longitude: user.home.lng,
    accuracy: 10,
    timestamp: Date.now(),
    sharing_status: 'offline',
    battery_level: 85,
    is_emergency: false,
    history: []
  };
});

export async function shareLocation(data: LocationData) {
  if (!db) {
    const existing = mockSessions[data.userId];
    mockSessions[data.userId] = {
      ...data,
      timestamp: Date.now(),
      history: data.history || existing?.history || []
    };
    return;
  }
  
  const userRef = ref(db, 'blind_users/' + data.userId);
  try {
    await set(userRef, {
      ...data,
      timestamp: serverTimestamp()
    });
  } catch (err) {
    console.error("Firebase Sync Error:", err);
  }
}

export function listenToLocation(userId: string, callback: (data: LocationData | null) => void) {
  if (!db) {
    // Initial call
    callback(mockSessions[userId] || null);

    const mockInterval = setInterval(() => {
      const session = mockSessions[userId];
      if (session) {
        if (session.sharing_status === 'live') {
          const updated = {
            ...session,
            latitude: session.is_emergency ? session.latitude : session.latitude + (Math.random() * 0.0001 - 0.00005),
            longitude: session.is_emergency ? session.longitude : session.longitude + (Math.random() * 0.0001 - 0.00005),
            timestamp: Date.now(),
            battery_level: Math.max(0, (session.battery_level || 100) - 0.01)
          };
          mockSessions[userId] = updated;
          callback(updated);
        } else {
          callback(session);
        }
      } else {
        callback(null);
      }
    }, 1000);
    return () => clearInterval(mockInterval);
  }

  const userRef = ref(db, 'blind_users/' + userId);
  return onValue(userRef, (snapshot) => {
    callback(snapshot.val());
  });
}

export async function fetchLocation(userId: string) {
  if (!db) return mockSessions[userId] || null;
  const userRef = ref(db, 'blind_users/' + userId);
  const snapshot = await get(userRef);
  return snapshot.val();
}
