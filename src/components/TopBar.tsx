import React from 'react';
import { RotateCcw, Octagon, ArrowLeft } from 'lucide-react';

interface TopBarProps {
  onRepeat: () => void;
  onStop: () => void;
  onBack: () => void;
}

export function TopBar({ onRepeat, onStop, onBack }: TopBarProps) {
  return (
    <header className="fixed top-0 left-0 right-0 h-16 z-50 flex border-b border-border bg-background/80 backdrop-blur-md">
      <button 
        onClick={onRepeat}
        className="flex-1 flex flex-col items-center justify-center border-r border-border hover:bg-accent/10 transition-colors"
      >
        <RotateCcw className="size-5 text-primary mb-1" />
        <span className="text-[10px] font-bold tracking-widest uppercase">Repeat</span>
      </button>
      <button 
        onClick={onStop}
        className="flex-1 flex flex-col items-center justify-center border-r border-border hover:bg-accent/10 transition-colors"
      >
        <Octagon className="size-5 text-destructive mb-1" />
        <span className="text-[10px] font-bold tracking-widest uppercase">Stop</span>
      </button>
      <button 
        onClick={onBack}
        className="flex-1 flex flex-col items-center justify-center hover:bg-accent/10 transition-colors"
      >
        <ArrowLeft className="size-5 text-accent mb-1" />
        <span className="text-[10px] font-bold tracking-widest uppercase">Back</span>
      </button>
    </header>
  );
}
