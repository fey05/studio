import { initializeApp } from 'firebase/app';
import { getDatabase, ref, set, onValue, push, serverTimestamp, get } from 'firebase/database';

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
  const app = initializeApp(firebaseConfig);
  db = getDatabase(app);
} catch (e) {
  console.warn("Firebase config not initialized. Realtime DB features will use local mock data.");
}

export type LocationData = {
  userId: string;
  blindName: string;
  latitude: number;
  longitude: number;
  timestamp: number;
  sharing_status: 'online' | 'offline' | 'live';
};

export async function shareLocation(data: LocationData) {
  if (!db) return console.log("Mock shareLocation:", data);
  const userRef = ref(db, 'blind_users/' + data.userId);
  await set(userRef, {
    ...data,
    timestamp: serverTimestamp()
  });
}

export function listenToLocation(userId: string, callback: (data: LocationData | null) => void) {
  if (!db) {
    // For local prototype testing if DB not connected
    const mockInterval = setInterval(() => {
      callback({
        userId,
        blindName: "Prototype User",
        latitude: 16.4023 + (Math.random() * 0.001),
        longitude: 120.5960 + (Math.random() * 0.001),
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
