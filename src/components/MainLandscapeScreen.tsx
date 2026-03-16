import React from 'react';
import { Camera, Map as MapIcon } from 'lucide-react';

interface MainLandscapeScreenProps {
  onOpenAI: () => void;
  onOpenMaps: () => void;
}

export function MainLandscapeScreen({ onOpenAI, onOpenMaps }: MainLandscapeScreenProps) {
  return (
    <div className="flex w-full h-full landscape-only overflow-hidden">
      <button 
        onClick={onOpenAI}
        className="flex-1 flex flex-col items-center justify-center p-8 bg-primary/10 hover:bg-primary/20 transition-all border-r border-border group"
      >
        <div className="w-24 h-24 rounded-full bg-primary/20 flex items-center justify-center mb-6 group-hover:scale-110 transition-transform glow-primary border border-primary/30">
          <Camera className="size-12 text-primary" />
        </div>
        <h3 className="text-3xl font-bold tracking-tighter mb-2 uppercase">AI Assistive Camera</h3>
        <p className="text-muted-foreground text-sm font-semibold tracking-wider max-w-[200px] text-center">
          Powered by OpenAI. The AI that will serve as your eyes.
        </p>
      </button>

      <button 
        onClick={onOpenMaps}
        className="flex-1 flex flex-col items-center justify-center p-8 bg-accent/10 hover:bg-accent/20 transition-all group"
      >
        <div className="w-24 h-24 rounded-full bg-accent/20 flex items-center justify-center mb-6 group-hover:scale-110 transition-transform glow-accent border border-accent/30">
          <MapIcon className="size-12 text-accent" />
        </div>
        <h3 className="text-3xl font-bold tracking-tighter mb-2 uppercase">Google Maps</h3>
        <p className="text-muted-foreground text-sm font-semibold tracking-wider max-w-[200px] text-center">
          Open saved places and start walking navigation.
        </p>
      </button>
    </div>
  );
}
