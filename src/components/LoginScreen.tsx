import React, { useState } from 'react';
import { USERS, UserProfile } from '@/lib/constants';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Shield, Smartphone } from 'lucide-react';

interface LoginScreenProps {
  onLogin: (user: UserProfile | null) => void;
  onSelectCaretaker: () => void;
}

export function LoginScreen({ onLogin, onSelectCaretaker }: LoginScreenProps) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleLogin = (e?: React.FormEvent) => {
    e?.preventDefault();
    const user = USERS[username as keyof typeof USERS];
    if (user && user.password === password) {
      onLogin(user);
    } else {
      setError('Invalid login credentials.');
    }
  };

  const handleDoubleClick = () => {
    onLogin(null); // Skip login
  };

  return (
    <div 
      className="flex flex-col items-center justify-center h-full px-8 text-center bg-background"
      onDoubleClick={handleDoubleClick}
      suppressHydrationWarning
    >
      <div className="mb-8">
        <div className="w-20 h-20 rounded-2xl bg-primary/20 flex items-center justify-center mx-auto mb-4 border border-primary/30 glow-primary">
          <Smartphone className="size-10 text-primary" />
        </div>
        <h1 className="text-3xl font-bold tracking-tighter glow-text-primary">S.P.A.R.K. SYSTEM</h1>
        <p className="text-muted-foreground text-sm font-semibold tracking-widest mt-1">
          Smart Portable Assistive Range-sensing Kit
        </p>
      </div>

      <form 
        onSubmit={handleLogin} 
        className="w-full max-w-sm space-y-4"
        suppressHydrationWarning
      >
        <Input 
          placeholder="Username" 
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          className="h-14 bg-card border-border rounded-xl text-lg text-center"
          suppressHydrationWarning
        />
        <Input 
          type="password"
          placeholder="Password" 
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className="h-14 bg-card border-border rounded-xl text-lg text-center"
          suppressHydrationWarning
        />
        <Button className="w-full h-14 rounded-xl text-xl font-bold bg-primary text-primary-foreground hover:bg-primary/90 glow-primary">
          LOGIN
        </Button>
        {error && <p className="text-destructive font-bold animate-pulse">{error}</p>}
      </form>

      <div className="mt-12 space-y-4 text-xs font-semibold uppercase tracking-widest text-muted-foreground/60">
        <p>Double-tap anywhere to skip login</p>
        <p>Long-press for 2 seconds for emergency</p>
        
        <div className="pt-8 opacity-40">
          <p className="flex items-center justify-center gap-2">
            <Shield className="size-3" />
            AI ASSISTANT PROTOTYPE for VISUALLY IMPAIRED
          </p>
        </div>
      </div>
    </div>
  );
}
