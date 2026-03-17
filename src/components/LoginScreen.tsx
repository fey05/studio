"use client"

import React, { useState, useRef, useEffect } from 'react';
import { USERS, UserProfile } from '@/lib/constants';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Smartphone, ArrowLeft } from 'lucide-react';

interface LoginScreenProps {
  onLogin: (user: UserProfile | null) => void;
  onBack: () => void;
}

export function LoginScreen({ onLogin, onBack }: LoginScreenProps) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [tapCount, setTapCount] = useState(0);
  const tapTimer = useRef<NodeJS.Timeout | null>(null);

  const handleLogin = (e?: React.FormEvent) => {
    e?.preventDefault();
    const user = USERS[username as keyof typeof USERS];
    if (user && user.password === password) {
      onLogin(user);
    } else {
      setError('Invalid login credentials.');
    }
  };

  const handleTap = () => {
    setTapCount(prev => prev + 1);
    if (tapTimer.current) clearTimeout(tapTimer.current);
    
    tapTimer.current = setTimeout(() => {
      setTapCount(0);
    }, 500); // Reset after 500ms of inactivity
  };

  useEffect(() => {
    if (tapCount === 3) {
      onLogin(USERS.guest);
      setTapCount(0);
    }
  }, [tapCount, onLogin]);

  return (
    <div 
      className="flex flex-col items-center justify-center h-full px-8 text-center bg-background"
      onClick={handleTap}
      suppressHydrationWarning
    >
      <button onClick={onBack} className="absolute top-8 left-8 p-4 text-muted-foreground hover:text-white transition-colors">
        <ArrowLeft className="size-8" />
      </button>

      <div className="mb-8">
        <div className="w-20 h-20 rounded-2xl bg-primary/20 flex items-center justify-center mx-auto mb-4 border border-primary/30 glow-primary">
          <Smartphone className="size-10 text-primary" />
        </div>
        <h2 className="text-3xl font-bold tracking-tighter text-primary uppercase">Blind User Login</h2>
      </div>

      <form 
        onSubmit={handleLogin} 
        className="w-full max-w-sm space-y-4"
        suppressHydrationWarning
        onClick={(e) => e.stopPropagation()} // Prevent tap counter from triggering on form interaction
      >
        <Input 
          placeholder="User ID" 
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          className="h-14 bg-card border-border rounded-xl text-lg text-center font-bold"
          suppressHydrationWarning
        />
        <Input 
          type="password"
          placeholder="Password" 
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className="h-14 bg-card border-border rounded-xl text-lg text-center font-bold"
          suppressHydrationWarning
        />
        <Button className="w-full h-14 rounded-xl text-xl font-black bg-primary text-primary-foreground hover:bg-primary/90 glow-primary">
          LOGIN
        </Button>
        {error && <p className="text-destructive font-black uppercase text-xs tracking-widest animate-pulse">{error}</p>}
      </form>

      <div className="mt-12 space-y-4 text-[10px] font-black uppercase tracking-widest text-muted-foreground/40">
        <p>Triple-tap screen to login as Guest</p>
      </div>
    </div>
  );
}
