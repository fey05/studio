import React from 'react';
import { BrainCircuit, Map as MapIcon } from 'lucide-react';

interface MainLandscapeScreenProps {
  onOpenAI: () => void;
  onOpenMaps: () => void;
}

export function MainLandscapeScreen({ onOpenAI, onOpenMaps }: MainLandscapeScreenProps) {
  return (
    <div className="flex w-full h-full landscape:flex hidden overflow-hidden">
      {/* LEFT HALF: CHATGPT */}
      <button 
        onClick={onOpenAI}
        className="flex-1 flex flex-col items-center justify-center p-8 bg-primary/5 hover:bg-primary/10 transition-all border-r-4 border-border/40 group active:bg-primary/20"
        aria-label="Open ChatGPT AI Assistant - Left Side"
      >
        <div className="w-40 h-40 rounded-full bg-primary/20 flex items-center justify-center mb-8 group-hover:scale-110 transition-transform glow-primary border-8 border-primary/40">
          <BrainCircuit className="size-24 text-primary" />
        </div>
        <h3 className="text-6xl font-black tracking-tighter mb-4 uppercase text-primary glow-text-primary">CHATGPT</h3>
        <p className="text-primary/60 text-lg font-bold tracking-widest uppercase opacity-80">
          Left Side
        </p>
      </button>

      {/* RIGHT HALF: NAVIGATION */}
      <button 
        onClick={onOpenMaps}
        className="flex-1 flex flex-col items-center justify-center p-8 bg-accent/5 hover:bg-accent/10 transition-all group active:bg-accent/20"
        aria-label="Open Navigation - Right Side"
      >
        <div className="w-40 h-40 rounded-full bg-accent/20 flex items-center justify-center mb-8 group-hover:scale-110 transition-transform glow-accent border-8 border-accent/40">
          <MapIcon className="size-24 text-accent" />
        </div>
        <h3 className="text-6xl font-black tracking-tighter mb-4 uppercase text-accent glow-text-accent">MAPS</h3>
        <p className="text-accent/60 text-lg font-bold tracking-widest uppercase opacity-80">
          Right Side
        </p>
      </button>
    </div>
  );
}
