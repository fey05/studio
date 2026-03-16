"use client"

import React, { useState } from 'react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Users, ArrowLeft, Shield } from 'lucide-react';

interface CaretakerLoginScreenProps {
  onLogin: (role: string) => void;
  onBack: () => void;
}

export function CaretakerLoginScreen({ onLogin, onBack }: CaretakerLoginScreenProps) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (username === 'caretaker' && password === 'spark123') {
      onLogin('caretaker');
    } else if (username === 'admin' && password === 'spark123') {
      onLogin('admin');
    } else {
      setError('Invalid login credentials.');
    }
  };

  return (
    <div className="flex flex-col items-center justify-center h-full px-8 text-center bg-background" suppressHydrationWarning>
      <button onClick={onBack} className="absolute top-8 left-8 p-4 text-muted-foreground hover:text-white transition-colors">
        <ArrowLeft className="size-8" />
      </button>

      <div className="mb-8">
        <div className="w-20 h-20 rounded-2xl bg-accent/20 flex items-center justify-center mx-auto mb-4 border border-accent/30 glow-accent">
          {username === 'admin' ? <Shield className="size-10 text-accent" /> : <Users className="size-10 text-accent" />}
        </div>
        <h2 className="text-3xl font-bold tracking-tighter text-accent uppercase">
          {username === 'admin' ? 'Admin Login' : 'Caretaker Login'}
        </h2>
      </div>

      <form onSubmit={handleLogin} className="w-full max-w-sm space-y-4" suppressHydrationWarning>
        <Input 
          placeholder="Username (caretaker or admin)" 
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
        <Button className="w-full h-14 rounded-xl text-xl font-black bg-accent text-accent-foreground hover:bg-accent/90 shadow-[0_0_15px_rgba(180,255,255,0.3)]">
          LOGIN
        </Button>
        {error && <p className="text-destructive font-black uppercase text-xs tracking-widest animate-pulse">{error}</p>}
      </form>
    </div>
  );
}
