import React from 'react';
import { Phone, X } from 'lucide-react';

interface EmergencyOverlayProps {
  onCall: () => void;
  onCancel: () => void;
}

export function EmergencyOverlay({ onCall, onCancel }: EmergencyOverlayProps) {
  return (
    <div className="fixed inset-0 z-[100] flex bg-destructive text-destructive-foreground">
      <button 
        onClick={onCall}
        className="flex-1 flex flex-col items-center justify-center p-8 bg-black/10 hover:bg-black/20 border-r border-white/20 transition-all animate-pulse"
      >
        <div className="w-32 h-32 rounded-full bg-white/20 flex items-center justify-center mb-6 border-4 border-white">
          <Phone className="size-16" />
        </div>
        <h2 className="text-4xl font-black tracking-tighter uppercase">Call Caretaker</h2>
        <p className="mt-2 text-xl font-bold opacity-80 uppercase tracking-widest">Emergency Contact</p>
      </button>

      <button 
        onClick={onCancel}
        className="flex-1 flex flex-col items-center justify-center p-8 bg-black/5 hover:bg-black/15 transition-all"
      >
        <div className="w-24 h-24 rounded-full bg-white/10 flex items-center justify-center mb-6 border-2 border-white/50">
          <X className="size-12" />
        </div>
        <h2 className="text-3xl font-black tracking-tighter uppercase">Cancel</h2>
        <p className="mt-2 text-lg font-bold opacity-60 uppercase tracking-widest">Return to app</p>
      </button>
    </div>
  );
}
