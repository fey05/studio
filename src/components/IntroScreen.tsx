
import React from 'react';
import { UserProfile } from '@/lib/constants';
import { Play, MoveHorizontal } from 'lucide-react';

interface IntroScreenProps {
  user: UserProfile | null;
  speak: (text: string) => void;
}

export function IntroScreen({ user, speak }: IntroScreenProps) {
  const handleStart = () => {
    const greeting = user ? `Hello ${user.blindName}.` : "Hello user.";
    const script = `
      ${greeting} SPARK will act as your eyes. This phone serves as your controller. 
      The upper left button repeats instructions.
      The upper middle button stops speech.
      The upper right button goes back.
      Long-press anywhere for 2 seconds to trigger emergency mode.
      In emergency mode: the left side calls your caretaker, the right side cancels.
      Please rotate your phone to landscape mode to begin.
    `;
    speak(script);
  };

  return (
    <div className="relative w-full h-full portrait-only">
      <button 
        onClick={handleStart}
        className="w-full h-full bg-primary flex flex-col items-center justify-center gap-8 group active:bg-primary/90 transition-colors"
        aria-label="Start Button - Tap anywhere on the screen"
      >
        <div className="space-y-4 text-center px-8">
          <h2 className="text-4xl font-black tracking-tighter text-primary-foreground uppercase glow-text-primary">
            {user ? `Welcome, ${user.blindName}` : 'Welcome to S.P.A.R.K.'}
          </h2>
          <p className="text-primary-foreground/70 font-bold uppercase tracking-widest text-sm">
            Tap anywhere to hear instructions
          </p>
        </div>

        <div className="w-48 h-48 rounded-full bg-primary-foreground/10 border-8 border-primary-foreground/30 flex flex-col items-center justify-center gap-2 group-active:scale-95 transition-transform shadow-2xl">
          <Play className="size-20 text-primary-foreground fill-current" />
          <span className="text-xl font-black tracking-[0.2em] uppercase text-primary-foreground">Start</span>
        </div>

        <div className="flex flex-col items-center animate-pulse-slow mt-4">
          <MoveHorizontal className="size-16 text-primary-foreground mb-2" />
          <p className="text-primary-foreground font-black tracking-widest uppercase text-sm">
            Then Rotate to Landscape
          </p>
        </div>
      </button>
    </div>
  );
}
