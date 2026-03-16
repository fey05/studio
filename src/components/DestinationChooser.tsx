import React, { useEffect } from 'react';
import { UserProfile } from '@/lib/constants';
import { Home, School, Hospital } from 'lucide-react';

interface DestinationChooserProps {
  user: UserProfile;
  onSelect: (dest: { name: string; value: string }) => void;
  speak: (text: string) => void;
}

export function DestinationChooser({ user, onSelect, speak }: DestinationChooserProps) {
  useEffect(() => {
    speak("Choose destination. Press the left side of your screen if you want to go home. Press the middle of the screen if you want to go to P.C.L.U. Press the right side of the screen if you want to go to Agoo Family Hospital.");
  }, [speak]);

  return (
    <div className="flex w-full h-full landscape-only">
      <button 
        onClick={() => onSelect(user.home)}
        className="flex-1 flex flex-col items-center justify-center p-4 bg-primary/5 hover:bg-primary/20 border-r border-border transition-all"
      >
        <div className="w-16 h-16 rounded-full bg-primary/20 flex items-center justify-center mb-4 glow-primary border border-primary/30">
          <Home className="size-8 text-primary" />
        </div>
        <span className="text-xl font-black uppercase tracking-tighter">{user.home.name}</span>
      </button>

      <button 
        onClick={() => onSelect(user.pclu)}
        className="flex-1 flex flex-col items-center justify-center p-4 bg-accent/5 hover:bg-accent/20 border-r border-border transition-all"
      >
        <div className="w-16 h-16 rounded-full bg-accent/20 flex items-center justify-center mb-4 glow-accent border border-accent/30">
          <School className="size-8 text-accent" />
        </div>
        <span className="text-xl font-black uppercase tracking-tighter">{user.pclu.name}</span>
      </button>

      <button 
        onClick={() => onSelect(user.csi)}
        className="flex-1 flex flex-col items-center justify-center p-4 bg-destructive/5 hover:bg-destructive/20 transition-all"
      >
        <div className="w-16 h-16 rounded-full bg-destructive/20 flex items-center justify-center mb-4 shadow-[0_0_15px_rgba(239,68,68,0.3)] border border-destructive/30">
          <Hospital className="size-8 text-destructive" />
        </div>
        <span className="text-xl font-black uppercase tracking-tighter text-center">NEAREST HOSPITAL</span>
      </button>
    </div>
  );
}
