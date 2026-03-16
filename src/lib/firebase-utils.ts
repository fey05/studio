
import { initializeApp, getApps } from 'firebase/app';
import { getDatabase, ref, set, onValue, serverTimestamp, get } from 'firebase/database';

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
  const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApps()[0];
  db = getDatabase(app);
} catch (e) {
  console.warn("Firebase not initialized. Using local mock simulation.");
}

export type LocationData = {
  userId: string;
  blindName: string;
  latitude: number;
  longitude: number;
  accuracy: number;
  timestamp: number;
  sharing_status: 'online' | 'offline' | 'live';
};

/**
 * Updates the user's location in Firebase RTDB.
 */
export async function shareLocation(data: LocationData) {
  if (!db) {
    console.log("Mock shareLocation:", data);
    return;
  }
  const userRef = ref(db, 'blind_users/' + data.userId);
  try {
    await set(userRef, {
      ...data,
      timestamp: serverTimestamp()
    });
  } catch (err) {
    console.error("Firebase write error:", err);
  }
}

/**
 * Listens for real-time updates for a specific user ID.
 */
export function listenToLocation(userId: string, callback: (data: LocationData | null) => void) {
  if (!db) {
    const mockInterval = setInterval(() => {
      callback({
        userId,
        blindName: "Simulated User",
        latitude: 16.4023 + (Math.random() * 0.005),
        longitude: 120.5960 + (Math.random() * 0.005),
        accuracy: 15.5,
        timestamp: Date.now(),
        sharing_status: 'live'
      });
    }, 5000);
    return () => clearInterval(mockInterval);
  }

  const userRef = ref(db, 'blind_users/' + userId);
  return onValue(userRef, (snapshot) => {
    callback(snapshot.val());
  });
}

export async function fetchLocation(userId: string) {
  if (!db) return null;
  const userRef = ref(db, 'blind_users/' + userId);
  const snapshot = await get(userRef);
  return snapshot.val();
}
