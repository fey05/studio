import React, { useState, useEffect } from 'react';
import { listenToLocation, fetchLocation, LocationData } from '@/lib/firebase-utils';
import { useSpeech } from '@/hooks/use-speech';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Search, Map, Crosshair, Users, MapPin } from 'lucide-react';

interface CaretakerModeProps {
  onBack: () => void;
}

export function CaretakerMode({ onBack }: CaretakerModeProps) {
  const [userId, setUserId] = useState('');
  const [userData, setUserData] = useState<LocationData | null>(null);
  const [isTracking, setIsTracking] = useState(false);
  const { speak } = useSpeech();

  useEffect(() => {
    let unsubscribe: () => void;
    if (isTracking && userId) {
      speak("Tracking blind user location.");
      unsubscribe = listenToLocation(userId, (data) => {
        setUserData(data);
      });
    }
    return () => unsubscribe?.();
  }, [isTracking, userId, speak]);

  const handleLocate = async () => {
    if (!userId) return speak("Please enter a User ID.");
    const data = await fetchLocation(userId);
    if (data) {
      setUserData(data);
      speak("The blind user’s current location has been identified.");
    } else {
      speak("No location data found for this user.");
    }
  };

  return (
    <div className="h-full flex flex-col p-6 space-y-6 overflow-y-auto pb-20">
      <div className="space-y-4">
        <h2 className="text-2xl font-black uppercase tracking-tighter text-accent flex items-center gap-2 glow-text-accent">
          <Users className="size-6" /> Caretaker Mode
        </h2>
        <p className="text-xs font-bold uppercase tracking-widest text-muted-foreground">
          Enter Blind User ID to start tracking
        </p>

        <div className="flex gap-2">
          <Input 
            placeholder="User ID (e.g. feyha)" 
            value={userId}
            onChange={(e) => setUserId(e.target.value)}
            className="h-12 bg-card border-border rounded-xl font-bold"
          />
          <Button onClick={handleLocate} className="h-12 w-12 rounded-xl bg-accent text-accent-foreground">
            <Search className="size-5" />
          </Button>
        </div>
      </div>

      {userData && (
        <div className="bg-card p-6 rounded-2xl border border-accent/30 space-y-4 animate-in fade-in slide-in-from-bottom-2">
          <div className="flex justify-between items-start">
            <div>
              <h3 className="text-xl font-bold uppercase tracking-tight text-accent">{userData.blindName}</h3>
              <p className="text-[10px] font-black tracking-widest text-muted-foreground uppercase">ID: {userData.userId}</p>
            </div>
            <div className={`px-2 py-1 rounded text-[10px] font-black uppercase tracking-widest ${userData.sharing_status === 'live' ? 'bg-accent text-accent-foreground animate-pulse' : 'bg-muted text-muted-foreground'}`}>
              {userData.sharing_status}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4 text-center py-2 border-y border-border/50">
             <div className="space-y-1">
               <span className="text-[8px] font-black text-muted-foreground uppercase tracking-widest block">Latitude</span>
               <span className="text-sm font-bold tracking-tight text-accent">{userData.latitude.toFixed(6)}</span>
             </div>
             <div className="space-y-1">
               <span className="text-[8px] font-black text-muted-foreground uppercase tracking-widest block">Longitude</span>
               <span className="text-sm font-bold tracking-tight text-accent">{userData.longitude.toFixed(6)}</span>
             </div>
          </div>

          <div className="flex justify-between items-center text-[10px] font-bold uppercase tracking-widest opacity-40">
            <span>Timestamp</span>
            <span>{new Date(userData.timestamp).toLocaleTimeString()}</span>
          </div>

          <div className="grid grid-cols-2 gap-3">
             <Button 
               onClick={() => window.open(`https://www.google.com/maps?q=${userData.latitude},${userData.longitude}`, '_blank')}
               className="h-12 rounded-xl border-accent text-accent hover:bg-accent/10"
               variant="outline"
             >
               <Map className="size-4 mr-2" /> Maps
             </Button>
             <Button 
               onClick={() => setIsTracking(!isTracking)}
               className={`h-12 rounded-xl ${isTracking ? 'bg-destructive glow-accent' : 'bg-accent text-accent-foreground'}`}
             >
               <Crosshair className={`size-4 mr-2 ${isTracking ? 'animate-spin' : ''}`} /> 
               {isTracking ? 'Stop Tracking' : 'Track'}
             </Button>
          </div>
        </div>
      )}

      {!userData && (
        <div className="flex-1 flex flex-col items-center justify-center text-center opacity-30 py-20">
          <MapPin className="size-16 mb-4" />
          <p className="text-sm font-black uppercase tracking-widest">Awaiting Data</p>
        </div>
      )}
    </div>
  );
}
