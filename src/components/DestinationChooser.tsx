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
    <div className="flex w-full h-full landscape:flex hidden overflow-hidden">
      {/* LEFT ZONE: HOME */}
      <button 
        onClick={() => onSelect(user.home)}
        className="flex-1 flex flex-col items-center justify-center p-6 bg-primary/10 hover:bg-primary/20 border-r-4 border-border/40 transition-all group active:bg-primary/30"
      >
        <div className="w-28 h-28 rounded-full bg-primary/20 flex items-center justify-center mb-6 group-hover:scale-105 transition-transform glow-primary border-4 border-primary/40">
          <Home className="size-16 text-primary" />
        </div>
        <span className="text-4xl font-black uppercase tracking-tighter text-primary">HOME</span>
        <p className="mt-2 text-sm font-bold tracking-widest uppercase opacity-60">Left Side</p>
      </button>

      {/* MIDDLE ZONE: PCLU */}
      <button 
        onClick={() => onSelect(user.pclu)}
        className="flex-1 flex flex-col items-center justify-center p-6 bg-accent/10 hover:bg-accent/20 border-r-4 border-border/40 transition-all group active:bg-accent/30"
      >
        <div className="w-28 h-28 rounded-full bg-accent/20 flex items-center justify-center mb-6 group-hover:scale-105 transition-transform glow-accent border-4 border-accent/40">
          <School className="size-16 text-accent" />
        </div>
        <span className="text-4xl font-black uppercase tracking-tighter text-accent text-center leading-none">P.C.L.U.</span>
        <p className="mt-2 text-sm font-bold tracking-widest uppercase opacity-60">Middle</p>
      </button>

      {/* RIGHT ZONE: HOSPITAL */}
      <button 
        onClick={() => onSelect(user.csi)}
        className="flex-1 flex flex-col items-center justify-center p-6 bg-destructive/10 hover:bg-destructive/20 transition-all group active:bg-destructive/30"
      >
        <div className="w-28 h-28 rounded-full bg-destructive/20 flex items-center justify-center mb-6 group-hover:scale-105 transition-transform shadow-[0_0_20px_rgba(239,68,68,0.4)] border-4 border-destructive/40">
          <Hospital className="size-16 text-destructive" />
        </div>
        <span className="text-4xl font-black uppercase tracking-tighter text-destructive text-center leading-none">HOSPITAL</span>
        <p className="mt-2 text-sm font-bold tracking-widest uppercase opacity-60">Right Side</p>
      </button>
    </div>
  );
}
