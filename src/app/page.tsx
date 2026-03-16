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
import { MapPin } from 'lucide-react';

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
    
    setStatus('Checking precise location...');
    speak("Checking your exact location. Please stay still.");

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const { latitude, longitude, accuracy } = position.coords;
        const latStr = latitude.toFixed(6);
        const lngStr = longitude.toFixed(6);
        
        try {
          const response = await fetch(
            `https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}&zoom=18&addressdetails=1`,
            { headers: { 'Accept-Language': 'en' } }
          );
          const data = await response.json();
          const addr = data.address;
          
          // Construct full address details
          const parts = [
            addr.amenity || addr.building,
            addr.house_number,
            addr.road,
            addr.neighbourhood || addr.suburb || addr.village,
            addr.city || addr.town,
            addr.county,
            addr.state,
            addr.postcode,
            addr.country
          ].filter(Boolean);

          const fullAddress = parts.join(", ");
          const report = `You are at: ${fullAddress}. Your exact coordinates are latitude ${latStr} and longitude ${lngStr}. The accuracy is within ${Math.round(accuracy)} meters.`;
          
          speak(report);
          setStatus(fullAddress);
        } catch (error) {
          const report = `Unable to fetch address details. You are at latitude ${latStr} and longitude ${lngStr}. Accuracy is within ${Math.round(accuracy)} meters.`;
          speak(report);
          setStatus(`Lat: ${latStr}, Lng: ${lngStr}`);
        }
      },
      (error) => {
        speak("Location retrieval failed. Please ensure GPS is enabled and you have a clear view of the sky.");
        setStatus("GPS failed.");
      },
      {
        enableHighAccuracy: true,
        timeout: 15000,
        maximumAge: 0
      }
    );
  };

  const handleLogin = (user: UserProfile | null) => {
    setCurrentUser(user);
    setCurrentScreen('intro');
    setStatus('Logged in.');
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
      setStatus('Landscape ready.');
      speak("Landscape mode. Left for ChatGPT. Right for Maps.");
    } else if (currentScreen === 'landscape' && orientation === 'portrait') {
      setCurrentScreen('intro');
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

      <main className="w-full h-full pt-16 pb-32 overflow-hidden" suppressHydrationWarning>
        {currentScreen === 'login' && (
          <LoginScreen onLogin={handleLogin} onSelectCaretaker={() => setCurrentScreen('caretaker')} />
        )}

        {currentScreen === 'intro' && (
          <IntroScreen user={currentUser} speak={speak} />
        )}

        {currentScreen === 'landscape' && (
          <MainLandscapeScreen 
            onOpenAI={() => {
              speak("Opening ChatGPT.");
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

        {/* Tactile Where Am I button */}
        {(currentScreen === 'landscape' || currentScreen === 'destination' || currentScreen === 'intro') && (
          <button 
            onClick={handleWhereAmI}
            className="absolute bottom-12 left-0 right-0 h-20 bg-accent text-accent-foreground font-black text-3xl uppercase tracking-tighter border-t-2 border-white/30 flex items-center justify-center gap-4 active:bg-white active:text-black z-30 transition-colors shadow-[0_-4px_15px_rgba(0,0,0,0.4)]"
          >
            <MapPin className="size-10" /> Where Am I?
          </button>
        )}
      </main>

      <StatusBar text={status} isSpeaking={isSpeaking} />

      {showEmergency && (
        <EmergencyOverlay 
          onCall={() => window.location.href = `tel:${EMERGENCY_NUMBER}`}
          onCancel={() => {
            setShowEmergency(false);
            speak("Emergency cancelled.");
          }}
        />
      )}
    </div>
  );
}
