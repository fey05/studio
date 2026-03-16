import React, { useState, useEffect } from 'react';
import { UserProfile } from '@/lib/constants';
import { shareLocation, LocationData } from '@/lib/firebase-utils';
import { useSpeech } from '@/hooks/use-speech';
import { Button } from '@/components/ui/button';
import { MapPin, Radio, StopCircle, RefreshCw } from 'lucide-react';

interface LocationSharingModeProps {
  user: UserProfile | null;
  onBack: () => void;
}

export function LocationSharingMode({ user, onBack }: LocationSharingModeProps) {
  const [coords, setCoords] = useState<{lat: number, lng: number} | null>(null);
  const [isLive, setIsLive] = useState(false);
  const { speak } = useSpeech();
  const [lastUpdated, setLastUpdated] = useState<string>('');

  const updateLocation = (status: 'online' | 'live') => {
    if (!navigator.geolocation) {
      speak("Geolocation is not supported by your device.");
      return;
    }

    navigator.geolocation.getCurrentPosition((pos) => {
      const { latitude, longitude } = pos.coords;
      setCoords({ lat: latitude, lng: longitude });
      setLastUpdated(new Date().toLocaleTimeString());
      
      const data: LocationData = {
        userId: user?.id || 'guest',
        blindName: user?.blindName || 'Guest User',
        latitude,
        longitude,
        timestamp: Date.now(),
        sharing_status: status
      };

      shareLocation(data);
      if (status === 'online') speak("Your location has been shared.");
    }, (err) => {
      speak("Unable to retrieve location. Please check GPS settings.");
    });
  };

  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isLive) {
      updateLocation('live');
      interval = setInterval(() => updateLocation('live'), 5000);
    }
    return () => clearInterval(interval);
  }, [isLive]);

  return (
    <div className="h-full flex flex-col p-6 space-y-4 overflow-y-auto pb-20">
      <div className="bg-card p-6 rounded-2xl border border-border">
        <h2 className="text-xl font-bold uppercase tracking-widest text-primary mb-2 flex items-center gap-2">
          <MapPin className="size-5" /> Location Sharing
        </h2>
        <p className="text-sm text-muted-foreground mb-4 font-medium uppercase tracking-tighter">
          User: {user?.blindName || 'Guest'} ({user?.id || 'Not Login'})
        </p>

        <div className="space-y-2 mb-6">
          <div className="flex justify-between text-xs font-bold uppercase tracking-widest opacity-60">
            <span>Latitude</span>
            <span className="text-primary">{coords?.lat.toFixed(6) || '---'}</span>
          </div>
          <div className="flex justify-between text-xs font-bold uppercase tracking-widest opacity-60">
            <span>Longitude</span>
            <span className="text-primary">{coords?.lng.toFixed(6) || '---'}</span>
          </div>
          <div className="flex justify-between text-[10px] font-bold uppercase tracking-widest opacity-40">
            <span>Last Updated</span>
            <span>{lastUpdated || 'Never'}</span>
          </div>
        </div>

        {coords && (
          <Button 
            variant="outline"
            className="w-full text-[10px] tracking-widest uppercase font-black"
            onClick={() => window.open(`https://www.google.com/maps?q=${coords.lat},${coords.lng}`, '_blank')}
          >
            Open in Google Maps
          </Button>
        )}
      </div>

      <div className="grid grid-cols-2 gap-4">
        <Button 
          onClick={() => updateLocation('online')}
          className="h-20 flex flex-col gap-1 bg-secondary hover:bg-secondary/80 rounded-2xl glow-text-primary"
        >
          <RefreshCw className="size-5" />
          <span className="text-[10px] font-black uppercase tracking-widest">Share Once</span>
        </Button>
        
        <Button 
          onClick={() => {
            setIsLive(!isLive);
            speak(isLive ? "Live location sharing stopped." : "Live location sharing started.");
          }}
          className={`h-20 flex flex-col gap-1 rounded-2xl transition-all ${isLive ? 'bg-destructive glow-accent' : 'bg-primary'}`}
        >
          {isLive ? <StopCircle className="size-5" /> : <Radio className="size-5" />}
          <span className="text-[10px] font-black uppercase tracking-widest">
            {isLive ? 'Stop Live' : 'Start Live'}
          </span>
        </Button>
      </div>

      <p className="text-[10px] text-center uppercase tracking-widest text-muted-foreground pt-4 leading-relaxed font-bold">
        Live sharing updates every 5 seconds to the Caretaker portal via Firebase.
      </p>
    </div>
  );
}
