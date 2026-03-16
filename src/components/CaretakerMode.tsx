"use client"

import React, { useState, useEffect, useMemo } from 'react';
import { listenToLocation, LocationData } from '@/lib/firebase-utils';
import { useSpeech } from '@/hooks/use-speech';
import { USERS } from '@/lib/constants';
import { Button } from '@/components/ui/button';
import { Search, Map, Users, MapPin, Radio, LayoutDashboard, Shield } from 'lucide-react';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

interface CaretakerModeProps {
  onBack: () => void;
  role: 'caretaker' | 'admin';
}

export function CaretakerMode({ onBack, role }: CaretakerModeProps) {
  // If role is caretaker, default to feyha. If admin, default to sample2 (Sample User One).
  const [userId, setUserId] = useState(role === 'caretaker' ? 'feyha' : 'sample2');
  const [userData, setUserData] = useState<LocationData | null>(null);
  const [isTracking, setIsTracking] = useState(false);
  const { speak } = useSpeech();

  // Filter accessible users based on role
  const accessibleUsers = useMemo(() => {
    const allUsers = Object.values(USERS);
    if (role === 'admin') {
      return allUsers;
    }
    // Caretaker can only view feyha
    return allUsers.filter(u => u.id === 'feyha');
  }, [role]);

  // Handle Real-time Firebase Listening
  useEffect(() => {
    let unsubscribe: () => void;
    if (isTracking && userId) {
      // User requested to remove "Tracking blind user location" announcement
      
      unsubscribe = listenToLocation(userId, (data) => {
        if (data && (!userData || data.timestamp !== userData.timestamp)) {
          // Keep the identified announcement as it is useful for confirmation
          if (!userData) speak("The blind user’s current location has been identified.");
          setUserData(data);
        }
      });
    }
    return () => {
      if (unsubscribe) unsubscribe();
    };
  }, [isTracking, userId, speak, userData]);

  const handleTrackToggle = () => {
    if (!isTracking) {
      setIsTracking(true);
      // Removed announcement here as well to keep it quiet
    } else {
      setIsTracking(false);
      speak("Tracking paused.");
      setUserData(null);
    }
  };

  return (
    <div className="h-full flex flex-col p-6 space-y-6 overflow-y-auto pb-24 bg-background">
      <div className="space-y-4">
        <div className="flex justify-between items-center">
          <h2 className="text-3xl font-black uppercase tracking-tighter text-accent flex items-center gap-3 glow-text-accent">
            {role === 'admin' ? <Shield className="size-8" /> : <LayoutDashboard className="size-8" />} 
            {role === 'admin' ? 'Admin Portal' : 'Caretaker Portal'}
          </h2>
        </div>
        
        <div className="space-y-2">
          <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground opacity-70">
            {role === 'admin' ? 'Select User Account' : 'Authorized Account: Faith'}
          </p>
          <div className="flex gap-2">
            <Select 
              value={userId} 
              onValueChange={(val) => { setUserId(val); setIsTracking(false); setUserData(null); }}
              disabled={role === 'caretaker'}
            >
              <SelectTrigger className="h-14 bg-card border-border rounded-xl font-bold flex-1 text-lg">
                <SelectValue placeholder="Select User" />
              </SelectTrigger>
              <SelectContent>
                {accessibleUsers.map((user) => (
                  <SelectItem key={user.id} value={user.id}>
                    {user.blindName} ({user.id})
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Button 
              onClick={handleTrackToggle} 
              className={`h-14 w-14 rounded-xl transition-all shadow-lg ${isTracking ? 'bg-destructive glow-accent' : 'bg-accent text-accent-foreground'}`}
            >
              {isTracking ? <Radio className="size-6 animate-pulse" /> : <Search className="size-6" />}
            </Button>
          </div>
        </div>
      </div>

      {userData ? (
        <div className="bg-card p-6 rounded-3xl border border-accent/30 space-y-6 animate-in fade-in zoom-in-95 duration-500 shadow-[0_20px_50px_rgba(0,0,0,0.6)]">
          <div className="flex justify-between items-start">
            <div className="space-y-1">
              <h3 className="text-2xl font-black uppercase tracking-tight text-accent leading-none">
                {userData.blindName}
              </h3>
              <p className="text-[10px] font-black tracking-[0.2em] text-muted-foreground uppercase">
                Active Session: {userData.userId}
              </p>
            </div>
            <div className={`px-3 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest flex items-center gap-2 border ${userData.sharing_status === 'live' ? 'bg-accent/10 border-accent text-accent' : 'bg-muted border-border text-muted-foreground'}`}>
              <div className={`size-2 rounded-full ${userData.sharing_status === 'live' ? 'bg-accent animate-pulse' : 'bg-gray-500'}`} />
              {userData.sharing_status}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4 text-center py-6 border-y border-border/50">
             <div className="space-y-1 border-r border-border/50">
               <span className="text-[9px] font-black text-muted-foreground uppercase tracking-[0.2em] block">Latitude</span>
               <span className="text-2xl font-bold tracking-tighter text-white">{userData.latitude.toFixed(6)}</span>
             </div>
             <div className="space-y-1">
               <span className="text-[9px] font-black text-muted-foreground uppercase tracking-[0.2em] block">Longitude</span>
               <span className="text-2xl font-bold tracking-tighter text-white">{userData.longitude.toFixed(6)}</span>
             </div>
          </div>

          <div className="space-y-3">
            <div className="flex justify-between items-center text-[10px] font-black uppercase tracking-widest">
              <span className="opacity-40">GPS Accuracy</span>
              <span className="text-accent">{userData.accuracy.toFixed(1)}m</span>
            </div>
            <div className="flex justify-between items-center text-[10px] font-black uppercase tracking-widest">
              <span className="opacity-40">Sync Time</span>
              <span className="text-white">{new Date(userData.timestamp).toLocaleTimeString()}</span>
            </div>
          </div>

          <Button 
            onClick={() => window.open(`https://www.google.com/maps?q=${userData.latitude},${userData.longitude}`, '_blank')}
            className="w-full h-16 rounded-2xl border-2 border-accent text-accent hover:bg-accent hover:text-accent-foreground font-black uppercase tracking-widest transition-all"
            variant="outline"
          >
            <Map className="size-6 mr-2" /> Open Location on Map
          </Button>
        </div>
      ) : (
        <div className="flex-1 flex flex-col items-center justify-center text-center opacity-30 py-10 space-y-4">
          <div className={`size-24 rounded-full border-4 border-dashed border-muted-foreground flex items-center justify-center ${isTracking ? 'animate-spin-slow' : ''}`}>
            <MapPin className="size-12" />
          </div>
          <div className="space-y-1">
            <p className="text-lg font-black uppercase tracking-[0.1em]">
              {isTracking ? 'Awaiting Data...' : 'System Ready'}
            </p>
            <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">
              {isTracking ? 'Listening for Firebase updates' : 'Select a user and tap track'}
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
