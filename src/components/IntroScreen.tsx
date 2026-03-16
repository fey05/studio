import React from 'react';
import { UserProfile } from '@/lib/constants';
import { Play, MoveHorizontal } from 'lucide-react';
import { Button } from '@/components/ui/button';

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
    <div className="flex flex-col items-center justify-center h-full px-8 text-center portrait-only">
      <div className="space-y-6">
        <h2 className="text-4xl font-bold tracking-tight glow-text-primary uppercase">
          {user ? `Welcome, ${user.blindName}` : 'Welcome'}
        </h2>
        
        <p className="text-muted-foreground leading-relaxed font-medium">
          Ready to begin? Tap the start button below for voice instructions.
        </p>

        <Button 
          onClick={handleStart}
          className="w-32 h-32 rounded-full bg-primary border-4 border-background flex flex-col items-center justify-center gap-2 glow-primary hover:bg-primary/90"
        >
          <Play className="size-10 fill-current" />
          <span className="text-xs font-black tracking-widest uppercase">Start</span>
        </Button>

        <div className="pt-8 flex flex-col items-center animate-pulse-slow">
          <MoveHorizontal className="size-12 text-accent mb-2" />
          <p className="text-accent font-bold tracking-widest uppercase text-xs">
            Rotate to Landscape
          </p>
        </div>
      </div>
    </div>
  );
}
