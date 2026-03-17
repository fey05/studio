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

// --- PROTOTYPE MOCK SYSTEM USING LOCALSTORAGE FOR CROSS-TAB SYNC ---
const MOCK_STORAGE_KEY = 'spark_prototype_sessions';

function getMockSessions(): Record<string, LocationData> {
  if (typeof window === 'undefined') return {};
  const stored = localStorage.getItem(MOCK_STORAGE_KEY);
  if (stored) {
    try {
      return JSON.parse(stored);
    } catch (e) {
      return {};
    }
  }
  
  // Initialize default data from constants if storage is empty
  const initial: Record<string, LocationData> = {};
  Object.values(USERS).forEach(user => {
    initial[user.id] = {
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
  localStorage.setItem(MOCK_STORAGE_KEY, JSON.stringify(initial));
  return initial;
}

function saveMockSession(userId: string, data: LocationData) {
  if (typeof window === 'undefined') return;
  const sessions = getMockSessions();
  sessions[userId] = {
    ...data,
    timestamp: Date.now() // Always refresh timestamp for stale checking
  };
  localStorage.setItem(MOCK_STORAGE_KEY, JSON.stringify(sessions));
}

export async function shareLocation(data: LocationData) {
  if (!db) {
    // For the mock, we fetch the existing session to preserve the history 
    // if it wasn't provided in the new data object.
    const sessions = getMockSessions();
    const existing = sessions[data.userId];
    
    const updated: LocationData = {
      ...data,
      history: data.history || existing?.history || [],
      timestamp: Date.now()
    };
    
    saveMockSession(data.userId, updated);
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
    // Immediate initial call
    callback(getMockSessions()[userId] || null);

    // Poll localStorage for updates from other tabs
    const mockInterval = setInterval(() => {
      const sessions = getMockSessions();
      const session = sessions[userId];
      
      if (session) {
        // We only add jitter locally for 'live' sessions to show visual movement
        if (session.sharing_status === 'live') {
          const jittered = {
            ...session,
            // Only jitter if not in emergency for clarity
            latitude: session.is_emergency ? session.latitude : session.latitude + (Math.random() * 0.00004 - 0.00002),
            longitude: session.is_emergency ? session.longitude : session.longitude + (Math.random() * 0.00004 - 0.00002),
            timestamp: Date.now(), // Refresh local timestamp to prevent stale UI
          };
          callback(jittered);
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
  if (!db) return getMockSessions()[userId] || null;
  const userRef = ref(db, 'blind_users/' + userId);
  const snapshot = await get(userRef);
  return snapshot.val();
}
