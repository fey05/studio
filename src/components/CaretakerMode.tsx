
"use client"

import React, { useState, useEffect } from 'react';
import { listenToLocation, fetchLocation, LocationData } from '@/lib/firebase-utils';
import { useSpeech } from '@/hooks/use-speech';
import { Button } from '@/components/ui/button';
import { Search, Map, Crosshair, Users, MapPin, Radio } from 'lucide-react';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

interface CaretakerModeProps {
  onBack: () => void;
}

export function CaretakerMode({ onBack }: CaretakerModeProps) {
  const [userId, setUserId] = useState('sample1');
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

  const handleTrackToggle = () => {
    if (!isTracking) {
      setIsTracking(true);
      speak("Live tracking enabled for " + userId);
    } else {
      setIsTracking(false);
      speak("Live tracking disabled.");
    }
  };

  return (
    <div className="h-full flex flex-col p-6 space-y-6 overflow-y-auto pb-20">
      <div className="space-y-4">
        <h2 className="text-2xl font-black uppercase tracking-tighter text-accent flex items-center gap-2 glow-text-accent">
          <Users className="size-6" /> Caretaker Dashboard
        </h2>
        
        <div className="space-y-2">
          <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Select Blind User to Monitor</p>
          <div className="flex gap-2">
            <Select value={userId} onValueChange={setUserId}>
              <SelectTrigger className="h-12 bg-card border-border rounded-xl font-bold flex-1">
                <SelectValue placeholder="Select User" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="sample1">Sample User</SelectItem>
                <SelectItem value="feyha">Faith (Feyha)</SelectItem>
                <SelectItem value="respondent">Respondent</SelectItem>
              </SelectContent>
            </Select>
            <Button 
              onClick={handleTrackToggle} 
              className={`h-12 w-12 rounded-xl transition-all ${isTracking ? 'bg-destructive glow-accent' : 'bg-accent text-accent-foreground'}`}
            >
              {isTracking ? <Radio className="size-5 animate-pulse" /> : <Search className="size-5" />}
            </Button>
          </div>
        </div>
      </div>

      {userData && (
        <div className="bg-card p-6 rounded-2xl border border-accent/30 space-y-4 animate-in fade-in slide-in-from-bottom-2 shadow-[0_10px_30px_rgba(0,0,0,0.5)]">
          <div className="flex justify-between items-start">
            <div>
              <h3 className="text-xl font-black uppercase tracking-tight text-accent">{userData.blindName}</h3>
              <p className="text-[10px] font-black tracking-widest text-muted-foreground uppercase">ID: {userData.userId}</p>
            </div>
            <div className={`px-2 py-1 rounded text-[10px] font-black uppercase tracking-widest flex items-center gap-1 ${userData.sharing_status === 'live' ? 'bg-accent text-accent-foreground' : 'bg-muted text-muted-foreground'}`}>
              <div className={`size-2 rounded-full ${userData.sharing_status === 'live' ? 'bg-white animate-pulse' : 'bg-gray-500'}`} />
              {userData.sharing_status}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4 text-center py-4 border-y border-border/50">
             <div className="space-y-1">
               <span className="text-[8px] font-black text-muted-foreground uppercase tracking-widest block">Latitude</span>
               <span className="text-lg font-bold tracking-tight text-accent">{userData.latitude.toFixed(6)}</span>
             </div>
             <div className="space-y-1">
               <span className="text-[8px] font-black text-muted-foreground uppercase tracking-widest block">Longitude</span>
               <span className="text-lg font-bold tracking-tight text-accent">{userData.longitude.toFixed(6)}</span>
             </div>
          </div>

          <div className="space-y-2">
            <div className="flex justify-between items-center text-[10px] font-bold uppercase tracking-widest">
              <span className="opacity-40">Accuracy</span>
              <span className="text-accent">{userData.accuracy.toFixed(1)}m</span>
            </div>
            <div className="flex justify-between items-center text-[10px] font-bold uppercase tracking-widest">
              <span className="opacity-40">Last Updated</span>
              <span>{new Date(userData.timestamp).toLocaleTimeString()}</span>
            </div>
          </div>

          <Button 
            onClick={() => window.open(`https://www.google.com/maps?q=${userData.latitude},${userData.longitude}`, '_blank')}
            className="w-full h-14 rounded-xl border-accent text-accent hover:bg-accent/10 font-black uppercase tracking-widest"
            variant="outline"
          >
            <Map className="size-5 mr-2" /> Open in Google Maps
          </Button>
        </div>
      )}

      {!userData && (
        <div className="flex-1 flex flex-col items-center justify-center text-center opacity-30 py-20">
          <div className={`size-20 rounded-full border-2 border-dashed border-muted-foreground flex items-center justify-center mb-4 ${isTracking ? 'animate-pulse' : ''}`}>
            <MapPin className="size-10" />
          </div>
          <p className="text-sm font-black uppercase tracking-widest">
            {isTracking ? 'Awaiting Device Sync...' : 'Press Track to Begin'}
          </p>
        </div>
      )}
    </div>
  );
}
