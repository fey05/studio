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
import { MapPin, ShieldAlert, UserCog } from 'lucide-react';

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

  const handleWhereAmI = () => {
    if (!navigator.geolocation) {
      speak("Location services are not supported on this device.");
      return;
    }
    
    setStatus('Checking location...');
    speak("Checking your coordinates. Please wait.");

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const { latitude, longitude } = position.coords;
        const latStr = latitude.toFixed(6);
        const lngStr = longitude.toFixed(6);
        
        // In a real app we'd use a reverse geocoding API here.
        // For the prototype, we report coordinates and general area.
        const report = `You are currently at latitude ${latStr} and longitude ${lngStr}.`;
        speak(report);
        setStatus(report);
      },
      (error) => {
        speak("Unable to retrieve location. Please check your GPS settings.");
        setStatus("Location retrieval failed.");
      }
    );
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
      speak("Landscape mode activated. Press the left side of your screen to open ChatGPT, or press the right side of your screen to open Navigation.");
    } else if (currentScreen === 'landscape' && orientation === 'portrait') {
      setCurrentScreen('intro');
      setStatus('Portrait mode active.');
    }
  }, [orientation, currentScreen, speak]);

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
              setStatus('Opening ChatGPT...');
              speak("Opening ChatGPT app.");
              window.location.href = "openai://";
              setTimeout(() => {
                if (document.visibilityState === 'visible') {
                  window.open("https://chatgpt.com", "_blank");
                }
              }, 2000);
            }}
            onOpenMaps={() => {
              if (currentUser) {
                setCurrentScreen('destination');
              } else {
                setStatus('Opening Google Maps...');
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
              speak(`Navigating to ${dest.name}`);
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

        {/* WHERE AM I BUTTON - Fixed position above status bar */}
        {(currentScreen === 'landscape' || currentScreen === 'destination' || currentScreen === 'intro') && (
          <button 
            onClick={handleWhereAmI}
            className="absolute bottom-12 left-0 right-0 h-16 bg-accent text-accent-foreground font-black text-2xl uppercase tracking-tighter border-t-2 border-white/20 flex items-center justify-center gap-3 active:bg-white active:text-black z-30 transition-colors"
          >
            <MapPin className="size-8" /> Where Am I?
          </button>
        )}

        {currentScreen === 'intro' && (
          <div className="absolute bottom-32 left-0 right-0 flex justify-center gap-4 px-4 z-10">
             <button 
              onClick={() => setCurrentScreen('location-sharing')}
              className="flex items-center gap-2 bg-secondary px-4 py-3 rounded-lg border border-border text-sm"
            >
              <MapPin className="size-4" /> Share Location
            </button>
            <button 
              onClick={() => setCurrentScreen('caretaker')}
              className="flex items-center gap-2 bg-secondary px-4 py-3 rounded-lg border border-border text-sm"
            >
              <UserCog className="size-4" /> Caretaker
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
