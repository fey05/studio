"use client"

import React, { useState, useEffect, useMemo, useRef } from 'react';
import { listenToLocation, LocationData } from '@/lib/firebase-utils';
import { useSpeech } from '@/hooks/use-speech';
import { USERS, Destination } from '@/lib/constants';
import { Button } from '@/components/ui/button';
import { 
  Search, 
  Map, 
  MapPin, 
  Radio, 
  LayoutDashboard, 
  Shield, 
  Bell, 
  BellOff, 
  ShieldAlert, 
  ShieldCheck, 
  Clock, 
  AlertTriangle,
  Battery,
  BatteryLow,
  BatteryWarning,
  Wifi,
  WifiOff,
  PhoneCall,
  Navigation,
  History as HistoryIcon,
  ChevronRight
} from 'lucide-react';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { calculateDistance } from '@/lib/geo-utils';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { formatDistanceToNow } from 'date-fns';

interface CaretakerModeProps {
  onBack: () => void;
  role: 'caretaker' | 'admin';
}

export function CaretakerMode({ onBack, role }: CaretakerModeProps) {
  const [userId, setUserId] = useState(role === 'caretaker' ? 'feyha' : 'guest');
  const [userData, setUserData] = useState<LocationData | null>(null);
  const [isTracking, setIsTracking] = useState(false);
  const [safeZoneType, setSafeZoneType] = useState<'none' | 'home' | 'pclu' | 'csi'>('none');
  const [geofenceRadius] = useState(200);
  const [now, setNow] = useState(Date.now());
  const { speak } = useSpeech();
  const lastAlertRef = useRef<string>('');
  const emergencyRef = useRef<boolean>(false);

  useEffect(() => {
    const interval = setInterval(() => setNow(Date.now()), 5000);
    return () => clearInterval(interval);
  }, []);

  const accessibleUsers = useMemo(() => {
    const allUsers = Object.values(USERS);
    if (role === 'admin') return allUsers;
    return allUsers.filter(u => u.id === 'feyha');
  }, [role]);

  const currentUserProfile = useMemo(() => USERS[userId as keyof typeof USERS], [userId]);

  const isStale = useMemo(() => {
    if (!userData) return false;
    if (userData.sharing_status === 'offline') return true;
    return (now - userData.timestamp) > 60000;
  }, [userData, now]);

  const isActuallyOnline = useMemo(() => {
    if (!userData) return false;
    return userData.sharing_status === 'live' && !isStale;
  }, [userData, isStale]);

  const geofenceStatus = useMemo(() => {
    if (safeZoneType === 'none' || !userData || !currentUserProfile || !isActuallyOnline) return 'inactive';
    
    const zone = currentUserProfile[safeZoneType] as Destination;
    const distance = calculateDistance(userData.latitude, userData.longitude, zone.lat, zone.lng);
    
    return distance <= geofenceRadius ? 'safe' : 'alert';
  }, [safeZoneType, userData, currentUserProfile, geofenceRadius, isActuallyOnline]);

  useEffect(() => {
    let unsubscribe: (() => void) | undefined;
    
    if (isTracking && userId) {
      unsubscribe = listenToLocation(userId, (data) => {
        setUserData(data);
      });
    } else {
      setUserData(null);
    }

    return () => {
      if (unsubscribe) unsubscribe();
    };
  }, [isTracking, userId]);

  useEffect(() => {
    if (userData?.is_emergency && !emergencyRef.current) {
      speak(`EMERGENCY ALERT! ${userData.blindName} has triggered emergency mode.`);
      if (navigator.vibrate) navigator.vibrate([500, 200, 500, 200, 500]);
    }
    emergencyRef.current = userData?.is_emergency || false;
  }, [userData?.is_emergency, userData?.blindName, speak]);

  useEffect(() => {
    if (geofenceStatus === 'alert' && lastAlertRef.current !== 'alert' && !userData?.is_emergency) {
      speak(`Alert! ${userData?.blindName} has left the safe zone.`);
    }
    lastAlertRef.current = geofenceStatus;
  }, [geofenceStatus, speak, userData?.blindName, userData?.is_emergency]);

  const handleTrackToggle = () => {
    if (!isTracking) {
      setIsTracking(true);
      speak("Tracking started.");
    } else {
      setIsTracking(false);
      speak("Tracking paused.");
    }
  };

  const BatteryIcon = ({ level }: { level?: number }) => {
    if (level === undefined) return <Battery className="size-4 opacity-20" />;
    if (level < 20) return <BatteryLow className="size-4 text-destructive animate-pulse" />;
    if (level < 50) return <BatteryWarning className="size-4 text-yellow-500" />;
    return <Battery className="size-4 text-emerald-500" />;
  };

  return (
    <div className="h-full flex flex-col p-6 space-y-6 overflow-y-auto pb-24 bg-background">
      {/* EMERGENCY OVERLAY FOR CARETAKER */}
      {userData?.is_emergency && isActuallyOnline && (
        <div className="fixed inset-0 z-[100] bg-destructive animate-pulse flex flex-col items-center justify-center p-8 text-center space-y-8">
          <div className="w-32 h-32 rounded-full bg-white flex items-center justify-center shadow-[0_0_50px_rgba(255,255,255,0.8)]">
            <ShieldAlert className="size-20 text-destructive" />
          </div>
          <div className="space-y-2">
            <h2 className="text-5xl font-black uppercase tracking-tighter text-white">EMERGENCY ACTIVE</h2>
            <p className="text-xl font-bold text-white/80 uppercase tracking-widest">{userData.blindName} Needs Help!</p>
          </div>
          <div className="w-full grid grid-cols-1 gap-4 max-w-sm">
            <Button 
              onClick={() => window.open(`https://www.google.com/maps?q=${userData.latitude},${userData.longitude}`, '_blank')}
              className="h-20 bg-white text-destructive hover:bg-white/90 text-2xl font-black rounded-3xl"
            >
              <Navigation className="size-8 mr-2" /> MAP LOCATION
            </Button>
            <Button 
              variant="outline" 
              className="h-20 border-white text-white hover:bg-white/10 text-xl font-black rounded-3xl"
              onClick={() => window.location.href = `tel:${USERS[userId as keyof typeof USERS]?.id === 'feyha' ? '09456985907' : '09456985907'}`}
            >
              <PhoneCall className="size-6 mr-2" /> CALL USER
            </Button>
          </div>
        </div>
      )}

      <div className="space-y-4">
        <div className="flex justify-between items-center">
          <h2 className="text-3xl font-black uppercase tracking-tighter text-accent flex items-center gap-3 glow-text-accent">
            {role === 'admin' ? <Shield className="size-8" /> : <LayoutDashboard className="size-8" />} 
            {role === 'admin' ? 'Admin Portal' : 'Caretaker Portal'}
          </h2>
        </div>
        
        <div className="grid grid-cols-1 gap-4">
          <div className="space-y-2">
            <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground opacity-70">
              {role === 'admin' ? 'Select User Account' : 'Authorized Account: Faith'}
            </p>
            <div className="flex gap-2">
              <Select 
                value={userId} 
                onValueChange={(val) => { setUserId(val); setIsTracking(false); setSafeZoneType('none'); }}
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

          <div className="space-y-2">
            <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground opacity-70">
              Safe Zone / Geofence
            </p>
            <Select 
              value={safeZoneType} 
              onValueChange={(val: any) => setSafeZoneType(val)}
              disabled={!isTracking}
            >
              <SelectTrigger className="h-14 bg-card border-border rounded-xl font-bold text-lg">
                <div className="flex items-center gap-2">
                  {safeZoneType === 'none' ? <BellOff className="size-4" /> : <Bell className="size-4 text-accent" />}
                  <SelectValue placeholder="Set Safe Zone" />
                </div>
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="none">No Geofence</SelectItem>
                <SelectItem value="home">Home Area (200m)</SelectItem>
                <SelectItem value="pclu">School Area (200m)</SelectItem>
                <SelectItem value="csi">Hospital Area (200m)</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
      </div>

      {userData?.sharing_status === 'offline' && (
        <Alert className="bg-destructive/10 border-destructive text-destructive animate-pulse shadow-[0_0_15px_rgba(255,0,0,0.2)]">
          <WifiOff className="h-5 w-5" />
          <AlertTitle className="font-black uppercase tracking-tighter">OFFLINE - USER DISCONNECTED</AlertTitle>
          <AlertDescription className="font-bold text-xs uppercase tracking-tight">
            The blind user has intentionally logged out or closed the application.
          </AlertDescription>
        </Alert>
      )}

      {isStale && userData?.sharing_status !== 'offline' && (
        <Alert variant="destructive" className="bg-yellow-500/10 border-yellow-500/50 text-yellow-500 animate-pulse">
          <AlertTriangle className="h-5 w-5" />
          <AlertTitle className="font-black uppercase tracking-tighter">Connection Interrupted</AlertTitle>
          <AlertDescription className="font-bold text-xs">
            Showing LAST KNOWN LOCATION. User may be offline.
          </AlertDescription>
        </Alert>
      )}

      {geofenceStatus === 'alert' && isActuallyOnline && !userData?.is_emergency && (
        <Alert variant="destructive" className="bg-destructive/20 border-destructive animate-pulse">
          <ShieldAlert className="h-5 w-5" />
          <AlertTitle className="font-black uppercase tracking-tighter">Out of Bounds Alert</AlertTitle>
          <AlertDescription className="font-bold text-xs">
            User has exited the {safeZoneType.toUpperCase()} safe zone!
          </AlertDescription>
        </Alert>
      )}

      {geofenceStatus === 'safe' && isActuallyOnline && (
        <Alert className="bg-emerald-500/10 border-emerald-500/50 text-emerald-500">
          <ShieldCheck className="h-5 w-5" />
          <AlertTitle className="font-black uppercase tracking-tighter">Safe Zone Active</AlertTitle>
          <AlertDescription className="font-bold text-xs">
            User is within the secured perimeter.
          </AlertDescription>
        </Alert>
      )}

      {userData ? (
        <div className="space-y-6">
          <div className={`bg-card p-6 rounded-3xl border transition-all duration-500 space-y-6 shadow-[0_20px_50px_rgba(0,0,0,0.6)] ${isActuallyOnline ? 'border-accent/30 opacity-100' : 'border-muted opacity-80'}`}>
            <div className="flex justify-between items-start">
              <div className="space-y-1">
                <h3 className="text-2xl font-black uppercase tracking-tight text-accent leading-none">
                  {userData.blindName}
                </h3>
                <p className="text-[10px] font-black tracking-[0.2em] text-muted-foreground uppercase">
                  {isActuallyOnline ? 'Active Session' : 'Last Session'}: {userData.userId}
                </p>
              </div>
              <div className={`px-3 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest flex items-center gap-2 border ${isActuallyOnline ? 'bg-accent/10 border-accent text-accent' : (userData.sharing_status === 'offline' ? 'bg-destructive/10 border-destructive text-destructive' : 'bg-muted border-border text-muted-foreground')}`}>
                <div className={`size-2 rounded-full ${isActuallyOnline ? 'bg-accent animate-pulse' : 'bg-gray-500'}`} />
                {isActuallyOnline ? 'live' : (userData.sharing_status === 'offline' ? 'OFFLINE' : 'stale')}
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2 bg-black/20 p-4 rounded-2xl">
              <div className="flex flex-col items-center gap-1">
                <span className="text-[8px] font-black text-muted-foreground uppercase tracking-widest">Battery</span>
                <div className="flex items-center gap-1">
                  <BatteryIcon level={userData.battery_level} />
                  <span className="text-xs font-black">{userData.battery_level ? Math.round(userData.battery_level) : '--'}%</span>
                </div>
              </div>
              <div className="flex flex-col items-center gap-1 border-x border-border/50">
                <span className="text-[8px] font-black text-muted-foreground uppercase tracking-widest">Connection</span>
                <div className="flex items-center gap-1">
                  {isActuallyOnline ? <Wifi className="size-4 text-emerald-500" /> : <WifiOff className="size-4 text-destructive" />}
                  <span className="text-xs font-black uppercase">{isActuallyOnline ? 'Online' : 'Offline'}</span>
                </div>
              </div>
              <div className="flex flex-col items-center gap-1">
                <span className="text-[8px] font-black text-muted-foreground uppercase tracking-widest">Sharing</span>
                <div className="flex items-center gap-1">
                  <div className={`size-3 rounded-full ${isActuallyOnline ? 'bg-accent animate-pulse' : 'bg-muted'}`} />
                  <span className="text-xs font-black uppercase">{isActuallyOnline ? 'Active' : 'Paused'}</span>
                </div>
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

            <Button 
              onClick={() => window.open(`https://www.google.com/maps?q=${userData.latitude},${userData.longitude}`, '_blank')}
              className={`w-full h-16 rounded-2xl border-2 font-black uppercase tracking-widest transition-all ${isActuallyOnline ? 'border-accent text-accent hover:bg-accent hover:text-accent-foreground' : 'border-yellow-500 text-yellow-500'}`}
              variant="outline"
            >
              <Map className="size-6 mr-2" /> 
              {isActuallyOnline ? 'Open Live Map' : 'Map Last Position'}
            </Button>
          </div>

          {/* MOVEMENT HISTORY SECTION */}
          <div className="bg-card rounded-3xl border border-border overflow-hidden shadow-lg">
            <div className="bg-accent/5 p-4 border-b border-border flex items-center justify-between">
              <h3 className="text-xs font-black uppercase tracking-widest text-accent flex items-center gap-2">
                <HistoryIcon className="size-4" /> Movement History
              </h3>
              <span className="text-[9px] font-bold text-muted-foreground uppercase">15m Intervals</span>
            </div>
            <div className="divide-y divide-border/50">
              {userData.history && userData.history.length > 0 ? (
                userData.history.map((point, idx) => (
                  <div key={idx} className="p-4 flex items-center justify-between group hover:bg-white/5 transition-colors cursor-pointer" onClick={() => window.open(`https://www.google.com/maps?q=${point.latitude},${point.longitude}`, '_blank')}>
                    <div className="flex items-center gap-4">
                      <div className="size-8 rounded-full bg-muted flex items-center justify-center text-[10px] font-black">
                        {idx + 1}
                      </div>
                      <div className="space-y-0.5">
                        <p className="text-[10px] font-black text-white uppercase tracking-tight">
                          {point.latitude.toFixed(4)}, {point.longitude.toFixed(4)}
                        </p>
                        <p className="text-[9px] font-bold text-muted-foreground uppercase">
                          {formatDistanceToNow(point.timestamp, { addSuffix: true })}
                        </p>
                      </div>
                    </div>
                    <ChevronRight className="size-4 text-muted-foreground group-hover:text-accent transition-colors" />
                  </div>
                ))
              ) : (
                <div className="p-10 text-center space-y-2 opacity-30">
                  <Clock className="size-8 mx-auto" />
                  <p className="text-[10px] font-black uppercase tracking-widest">No History Points Recorded Yet</p>
                </div>
              )}
            </div>
          </div>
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
