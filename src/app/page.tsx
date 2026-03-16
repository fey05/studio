
"use client"

import React, { useState, useEffect, useRef } from 'react';
import { useSpeech } from '@/hooks/use-speech';
import { useOrientation } from '@/hooks/use-orientation';
import { USERS, UserProfile, EMERGENCY_NUMBER } from '@/lib/constants';
import { LoginScreen } from '@/components/LoginScreen';
import { IntroScreen } from '@/components/IntroScreen';
import { MainLandscapeScreen } from '@/components/MainLandscapeScreen';
import { CameraAssistant } from '@/components/CameraAssistant';
import { EmergencyOverlay } from '@/components/EmergencyOverlay';
import { DestinationChooser } from '@/components/DestinationChooser';
import { CaretakerMode } from '@/components/CaretakerMode';
import { LocationSharingMode } from '@/components/LocationSharingMode';
import { TopBar } from '@/components/TopBar';
import { StatusBar } from '@/components/StatusBar';
import { ShieldAlert, UserCog, MapPin } from 'lucide-react';

type Screen = 'login' | 'intro' | 'landscape' | 'camera' | 'destination' | 'caretaker' | 'location-sharing';

export default function Home() {
  const [currentScreen, setCurrentScreen] = useState<Screen>('login');
  const [currentUser, setCurrentUser] = useState<UserProfile | null>(null);
  const [showEmergency, setShowEmergency] = useState(false);
  const [status, setStatus] = useState('Welcome to S.P.A.R.K.');
  
  const { speak, stop, repeat, isSpeaking } = useSpeech();
  const orientation = useOrientation();
  const longPressTimer = useRef<NodeJS.Timeout | null>(null);

  const handleTouchStart = () => {
    if (showEmergency) return;
    longPressTimer.current = setTimeout(() => {
      triggerEmergency();
    }, 2000);
  };

  const handleTouchEnd = () => {
    if (longPressTimer.current) {
      clearTimeout(longPressTimer.current);
    }
  };

  const triggerEmergency = () => {
    if (showEmergency) return;
    if (navigator.vibrate) navigator.vibrate([200, 100, 200]);
    setShowEmergency(true);
    setStatus('Emergency activated.');
    speak("Emergency activated. Left side calls emergency contact. Right side cancels.");
  };

  const handleLogin = (user: UserProfile | null) => {
    setCurrentUser(user);
    setCurrentScreen('intro');
    setStatus('Logged in successfully.');
  };

  const handleGoBack = () => {
    if (showEmergency) {
      setShowEmergency(false);
      speak("Back.");
      return;
    }
    
    if (currentScreen === 'destination' || currentScreen === 'camera') {
      setCurrentScreen('landscape');
      return;
    }

    if (currentScreen === 'caretaker' || currentScreen === 'location-sharing') {
      setCurrentScreen('intro');
      return;
    }

    setCurrentScreen('login');
    setCurrentUser(null);
    setStatus('Logged out.');
  };

  useEffect(() => {
    if (currentScreen === 'intro' && orientation === 'landscape') {
      setCurrentScreen('landscape');
      setStatus('Landscape mode active.');
      speak("Landscape mode activated. Press the left side of your screen to activate ChatGPT, or press the right side of your screen to activate Google Maps navigation.");
    } else if (currentScreen === 'landscape' && orientation === 'portrait') {
      setCurrentScreen('intro');
      setStatus('Portrait mode active.');
    }
  }, [orientation, currentScreen, speak]);

  useEffect(() => {
    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        speak("Returned to S.P.A.R.K system.");
        setStatus('App focused.');
      }
    };
    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => document.removeEventListener('visibilitychange', handleVisibilityChange);
  }, [speak]);

  return (
    <div 
      className="relative w-full h-svh overflow-hidden select-none bg-background text-foreground"
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      onContextMenu={(e) => e.preventDefault()}
      suppressHydrationWarning
    >
      {currentScreen !== 'login' && (
        <TopBar 
          onRepeat={repeat} 
          onStop={stop} 
          onBack={handleGoBack} 
        />
      )}

      <main className="w-full h-full pt-16 pb-12 overflow-hidden" suppressHydrationWarning>
        {currentScreen === 'login' && (
          <LoginScreen onLogin={handleLogin} onSelectCaretaker={() => setCurrentScreen('caretaker')} />
        )}

        {currentScreen === 'intro' && (
          <IntroScreen user={currentUser} speak={speak} />
        )}

        {currentScreen === 'landscape' && (
          <MainLandscapeScreen 
            onOpenAI={() => {
              setStatus('Opening ChatGPT app...');
              speak("Opening ChatGPT app.");
              // Attempt to open the native app using its URL scheme
              window.location.href = "openai://";
              // Fallback after a short delay if the app isn't installed
              setTimeout(() => {
                if (document.visibilityState === 'visible') {
                  setStatus('App not found. Opening web version.');
                  window.open("https://chatgpt.com", "_blank");
                }
              }, 2000);
            }}
            onOpenMaps={() => {
              if (currentUser) {
                setCurrentScreen('destination');
              } else {
                setStatus('Opening Google Maps app...');
                speak("Opening Google Maps.");
                window.location.href = "googlemaps://";
                setTimeout(() => {
                   if (document.visibilityState === 'visible') {
                    window.open("https://www.google.com/maps", "_blank");
                  }
                }, 2000);
              }
            }}
          />
        )}

        {currentScreen === 'camera' && (
          <CameraAssistant speak={speak} setStatus={setStatus} />
        )}

        {currentScreen === 'destination' && (
          <DestinationChooser 
            user={currentUser!} 
            onSelect={(dest) => {
              speak(`Opening navigation to ${dest.name}`);
              // Attempt deep link to Google Maps app for walking directions
              window.location.href = `googlemaps://?q=${encodeURIComponent(dest.value)}&mode=w`;
              setTimeout(() => {
                if (document.visibilityState === 'visible') {
                   window.open(`https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(dest.value)}&travelmode=walking`, "_blank");
                }
              }, 2000);
            }}
            speak={speak}
          />
        )}

        {currentScreen === 'caretaker' && (
          <CaretakerMode onBack={handleGoBack} />
        )}

        {currentScreen === 'location-sharing' && (
          <LocationSharingMode user={currentUser} onBack={handleGoBack} />
        )}

        {currentScreen === 'intro' && (
          <div className="absolute bottom-16 left-0 right-0 flex justify-center gap-4 px-4 z-10">
             <button 
              onClick={() => setCurrentScreen('location-sharing')}
              className="flex items-center gap-2 bg-secondary px-4 py-3 rounded-lg border border-border text-sm"
            >
              <MapPin className="size-4" /> Share My Location
            </button>
            <button 
              onClick={() => setCurrentScreen('caretaker')}
              className="flex items-center gap-2 bg-secondary px-4 py-3 rounded-lg border border-border text-sm"
            >
              <UserCog className="size-4" /> Caretaker Mode
            </button>
          </div>
        )}
      </main>

      <StatusBar text={status} isSpeaking={isSpeaking} />

      {showEmergency && (
        <EmergencyOverlay 
          onCall={() => window.location.href = `tel:${EMERGENCY_NUMBER}`}
          onCancel={() => {
            setShowEmergency(false);
            speak("Emergency cancelled.");
            setStatus("Ready.");
          }}
        />
      )}
    </div>
  );
}
