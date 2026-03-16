"use client"

import React from 'react';
import { Smartphone, Users, Shield } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface UserSelectionScreenProps {
  onSelectBlind: () => void;
  onSelectCaretaker: () => void;
}

export function UserSelectionScreen({ onSelectBlind, onSelectCaretaker }: UserSelectionScreenProps) {
  return (
    <div className="flex flex-col items-center justify-center h-full px-8 text-center bg-background" suppressHydrationWarning>
      <div className="mb-12">
        <div className="w-24 h-24 rounded-3xl bg-primary/20 flex items-center justify-center mx-auto mb-4 border border-primary/30 glow-primary">
          <Smartphone className="size-12 text-primary" />
        </div>
        <h1 className="text-4xl font-black tracking-tighter glow-text-primary">S.P.A.R.K.</h1>
        <p className="text-muted-foreground text-[10px] font-black tracking-[0.2em] mt-2 uppercase max-w-[280px] leading-relaxed">
          SMART PORTABLE ASSISTIVE RANGE-SENSING KIT
        </p>
      </div>

      <div className="w-full max-w-sm space-y-4">
        <h2 className="text-lg font-bold uppercase tracking-widest text-muted-foreground mb-4">Select User Type</h2>
        
        <Button 
          onClick={onSelectBlind}
          className="w-full h-24 rounded-2xl text-2xl font-black bg-primary text-primary-foreground hover:bg-primary/90 glow-primary flex flex-col gap-1"
        >
          <Smartphone className="size-6" />
          BLIND USER
        </Button>

        <Button 
          onClick={onSelectCaretaker}
          variant="secondary"
          className="w-full h-24 rounded-2xl text-2xl font-black border-2 border-accent text-accent hover:bg-accent/10 flex flex-col gap-1"
        >
          <Users className="size-6" />
          CARETAKER
        </Button>
      </div>

      <div className="mt-12 opacity-30 text-[10px] font-black uppercase tracking-widest flex items-center gap-2">
        <Shield className="size-3" />
        Research Prototype System
      </div>
    </div>
  );
}
