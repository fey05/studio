
import { initializeApp, getApps } from 'firebase/app';
import { getDatabase, ref, set, onValue, serverTimestamp, get } from 'firebase/database';

/**
 * PASTE YOUR FIREBASE CONFIG HERE
 * You can get this from your Firebase Console -> Project Settings -> General -> Web Apps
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
  // Only attempt to initialize if the config is filled in
  if (firebaseConfig.apiKey !== "YOUR_API_KEY") {
    const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApps()[0];
    db = getDatabase(app);
  } else {
    console.warn("Firebase Config not provided. System is running in Prototype Mock Mode.");
  }
} catch (e) {
  console.warn("Firebase initialization failed:", e);
}

export type LocationData = {
  userId: string;
  blindName: string;
  latitude: number;
  longitude: number;
  accuracy: number;
  timestamp: number;
  sharing_status: 'online' | 'offline' | 'live';
  battery_level?: number;
};

// Internal registry for prototype mock sessions
const mockSessions: Record<string, LocationData> = {};

/**
 * Updates the user's location in Firebase RTDB.
 * Used by the Blind User's device to push coordinates.
 */
export async function shareLocation(data: LocationData) {
  if (!db) {
    // In prototype mode, update the local mock registry
    mockSessions[data.userId] = {
      ...data,
      timestamp: Date.now()
    };
    console.log("PROTOTYPE MOCK - Sharing Location:", data);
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

/**
 * Listens for real-time updates for a specific user ID.
 * Used by the Caretaker Dashboard to see the Blind User move.
 */
export function listenToLocation(userId: string, callback: (data: LocationData | null) => void) {
  if (!db) {
    // Mock simulation for prototype demonstration without active Firebase
    const mockInterval = setInterval(() => {
      const session = mockSessions[userId];
      if (session) {
        // If the user is supposed to be live, simulate movement
        if (session.sharing_status === 'live') {
          callback({
            ...session,
            latitude: session.latitude + (Math.random() * 0.0001 - 0.00005),
            longitude: session.longitude + (Math.random() * 0.0001 - 0.00005),
            timestamp: Date.now(),
            battery_level: (session.battery_level || 100) - 0.01
          });
        } else {
          // If the user explicitly logged out (offline), send that data
          callback(session);
        }
      } else {
        // No data found for this user in prototype mode
        callback(null);
      }
    }, 5000);
    return () => clearInterval(mockInterval);
  }

  const userRef = ref(db, 'blind_users/' + userId);
  return onValue(userRef, (snapshot) => {
    callback(snapshot.val());
  });
}

/**
 * One-time fetch of the latest known location.
 */
export async function fetchLocation(userId: string) {
  if (!db) return mockSessions[userId] || null;
  const userRef = ref(db, 'blind_users/' + userId);
  const snapshot = await get(userRef);
  return snapshot.val();
}
