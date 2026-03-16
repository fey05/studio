import React from 'react';
import { Camera, Map as MapIcon, BrainCircuit } from 'lucide-react';

interface MainLandscapeScreenProps {
  onOpenAI: () => void;
  onOpenMaps: () => void;
}

export function MainLandscapeScreen({ onOpenAI, onOpenMaps }: MainLandscapeScreenProps) {
  return (
    <div className="flex w-full h-full landscape:flex hidden overflow-hidden">
      <button 
        onClick={onOpenAI}
        className="flex-1 flex flex-col items-center justify-center p-6 bg-primary/10 hover:bg-primary/20 transition-all border-r-2 border-border group active:bg-primary/30"
      >
        <div className="w-32 h-32 rounded-full bg-primary/20 flex items-center justify-center mb-6 group-hover:scale-105 transition-transform glow-primary border-4 border-primary/40">
          <BrainCircuit className="size-16 text-primary" />
        </div>
        <h3 className="text-5xl font-black tracking-tighter mb-4 uppercase text-primary">ChatGPT</h3>
        <p className="text-muted-foreground text-sm font-bold tracking-widest max-w-[280px] text-center uppercase opacity-80">
          Press to open the ChatGPT AI assistant
        </p>
      </button>

      <button 
        onClick={onOpenMaps}
        className="flex-1 flex flex-col items-center justify-center p-6 bg-accent/10 hover:bg-accent/20 transition-all group active:bg-accent/30"
      >
        <div className="w-32 h-32 rounded-full bg-accent/20 flex items-center justify-center mb-6 group-hover:scale-105 transition-transform glow-accent border-4 border-accent/40">
          <MapIcon className="size-16 text-accent" />
        </div>
        <h3 className="text-5xl font-black tracking-tighter mb-4 uppercase text-accent">Navigation</h3>
        <p className="text-muted-foreground text-sm font-bold tracking-widest max-w-[280px] text-center uppercase opacity-80">
          Press to open maps and saved places
        </p>
      </button>
    </div>
  );
}
