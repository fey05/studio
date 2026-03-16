import React from 'react';

interface StatusBarProps {
  text: string;
  isSpeaking: boolean;
}

export function StatusBar({ text, isSpeaking }: StatusBarProps) {
  return (
    <footer className="fixed bottom-0 left-0 right-0 h-12 bg-card border-t border-border px-4 flex items-center justify-between z-40">
      <div className="flex items-center gap-2">
        <div className={`w-2 h-2 rounded-full ${isSpeaking ? 'bg-primary animate-pulse shadow-[0_0_8px_hsl(var(--primary))]' : 'bg-muted-foreground'}`} />
        <span className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
          {isSpeaking ? 'Speaking...' : 'Ready'}
        </span>
      </div>
      <div className="text-[11px] font-medium text-primary max-w-[70%] truncate text-right italic">
        {text}
      </div>
    </footer>
  );
}
