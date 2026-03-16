import React from 'react';
import { BrainCircuit, Map as MapIcon } from 'lucide-react';

interface MainLandscapeScreenProps {
  onOpenAI: () => void;
  onOpenMaps: () => void;
}

export function MainLandscapeScreen({ onOpenAI, onOpenMaps }: MainLandscapeScreenProps) {
  return (
    <div className="flex w-full h-full landscape:flex hidden overflow-hidden">
      {/* LEFT HALF: AI ASSISTIVE CAMERA */}
      <button 
        onClick={onOpenAI}
        className="flex-1 flex flex-col items-center justify-center p-8 bg-primary/5 hover:bg-primary/10 transition-all border-r-4 border-border/40 group active:bg-primary/20"
        aria-label="Open AI Assistive Camera: Powered by OpenAI - Left Side"
      >
        <div className="w-32 h-32 rounded-full bg-primary/20 flex items-center justify-center mb-6 group-hover:scale-110 transition-transform glow-primary border-8 border-primary/40">
          <BrainCircuit className="size-20 text-primary" />
        </div>
        <div className="text-center px-4 max-w-xs">
          <h3 className="text-3xl font-black tracking-tighter uppercase text-primary glow-text-primary leading-none">
            AI Assistive Camera
          </h3>
          <p className="text-primary/70 text-xs font-black tracking-widest uppercase mt-3">
            Powered by OpenAI
          </p>
        </div>
        <p className="text-primary/60 text-sm font-bold tracking-widest uppercase opacity-80 mt-4">
          Left Side
        </p>
      </button>

      {/* RIGHT HALF: NAVIGATION */}
      <button 
        onClick={onOpenMaps}
        className="flex-1 flex flex-col items-center justify-center p-8 bg-accent/5 hover:bg-accent/10 transition-all group active:bg-accent/20"
        aria-label="Open Maps Navigation: Powered by Google - Right Side"
      >
        <div className="w-32 h-32 rounded-full bg-accent/20 flex items-center justify-center mb-6 group-hover:scale-110 transition-transform glow-accent border-8 border-accent/40">
          <MapIcon className="size-20 text-accent" />
        </div>
        <div className="text-center px-4 max-w-xs">
          <h3 className="text-3xl font-black tracking-tighter uppercase text-accent glow-text-accent leading-none">
            Maps Navigation
          </h3>
          <p className="text-accent/70 text-xs font-black tracking-widest uppercase mt-3">
            Powered by Google
          </p>
        </div>
        <p className="text-accent/60 text-sm font-bold tracking-widest uppercase opacity-80 mt-4">
          Right Side
        </p>
      </button>
    </div>
  );
}
