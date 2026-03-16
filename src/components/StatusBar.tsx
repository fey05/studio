
import React from 'react';
import { Mic } from 'lucide-react';

interface StatusBarProps {
  text: string;
  isSpeaking: boolean;
  isListening?: boolean;
}

export function StatusBar({ text, isSpeaking, isListening }: StatusBarProps) {
  return (
    <footer className="fixed bottom-0 left-0 right-0 h-12 bg-card border-t border-border px-4 flex items-center justify-between z-40">
      <div className="flex items-center gap-4">
        <div className="flex items-center gap-2">
          <div className={`w-2 h-2 rounded-full ${isSpeaking ? 'bg-primary animate-pulse shadow-[0_0_8px_hsl(var(--primary))]' : 'bg-muted-foreground'}`} />
          <span className="text-[10px] font-semibold tracking-wide text-muted-foreground uppercase">
            {isSpeaking ? 'Speaking' : 'Ready'}
          </span>
        </div>
        
        {isListening && (
          <div className="flex items-center gap-1 text-accent animate-pulse">
            <Mic className="size-3" />
            <span className="text-[10px] font-black uppercase tracking-widest">Listening</span>
          </div>
        )}
      </div>
      
      <div className="text-[11px] font-medium text-primary max-w-[50%] truncate text-right italic">
        {text}
      </div>
    </footer>
  );
}
