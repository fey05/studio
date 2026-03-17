"use client"

import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useSpeech } from '@/hooks/use-speech';
import { useOrientation } from '@/hooks/use-orientation';
import { useVoiceCommands } from '@/hooks/use-voice-commands';
import { UserProfile, EMERGENCY_NUMBER } from '@/lib/constants';
import { LoginScreen } from '@/components/LoginScreen';
import { CaretakerLoginScreen } from '@/components/CaretakerLoginScreen';
import { UserSelectionScreen } from '@/components/UserSelectionScreen';
import { IntroScreen } from '@/components/IntroScreen';
import { MainLandscapeScreen } from '@/components/MainLandscapeScreen';
import { EmergencyOverlay } from '@/components/EmergencyOverlay';
import { DestinationChooser } from '@/components/DestinationChooser';
import { CaretakerMode } from '@/components/CaretakerMode';
import { TopBar } from '@/components/TopBar';
import { StatusBar } from '@/components/StatusBar';
import { shareLocation, fetchLocation, HistoryPoint } from '@/lib/firebase-utils';
import { MapPin } from 'lucide-react';

type Screen = 'user-selection' | 'blind-login' | 'caretaker-login' | 'intro' | 'landscape' | 'destination' | 'caretaker';
type CaretakerRole = 'caretaker' | 'admin' | null;

// History logging interval: 5 minutes
const HISTORY_INTERVAL = 5 * 60 * 1000; 

export default function Home() {
  const [currentScreen, setCurrentScreen] = useState<Screen>('user-selection');
  const [currentUser, setCurrentUser] = useState<UserProfile | null>(null);
  const [caretakerRole, setCaretakerRole] = useState<CaretakerRole>(null);
  const [showEmergency, setShowEmergency] = useState(false);
  const [status, setStatus] = useState('Welcome to S.P.A.R.K.');
  const lastCoordsRef = useRef<{lat: number, lng: number, acc: number} | null>(null);
  const lastHistoryTimestampRef = useRef<number>(0);
  const batteryWarningRef = useRef<boolean>(false);
  
  const { speak, stop, repeat, isSpeaking } = useSpeech();
  const orientation = useOrientation();
  const longPressTimer = useRef<NodeJS.Timeout | null>(null);
  const vibrateInterval = useRef<NodeJS.Timeout | null>(null);

  const triggerEmergency = useCallback(() => {
    if (showEmergency) return;
    if (navigator.vibrate) navigator.vibrate([500]);
    setShowEmergency(true);
    setStatus('EMERGENCY ACTIVE');
    speak("Emergency activated. Left side calls emergency contact. Right side cancels.");

    if (currentUser && navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(async (pos) => {
        const { latitude, longitude, accuracy } = pos.coords;
        const existingData = await fetchLocation(currentUser.id);
        shareLocation({
          userId: currentUser.id,
          blindName: currentUser.blindName,
          latitude,
          longitude,
          accuracy: accuracy || 0,
          timestamp: Date.now(),
          sharing_status: 'live',
          is_emergency: true,
          history: existingData?.history || []
        });
      });
    }
  }, [showEmergency, speak, currentUser]);

  const handleCancelEmergency = useCallback(() => {
    setShowEmergency(false);
    speak("Emergency cancelled.");
    setStatus('Ready');

    if (currentUser && lastCoordsRef.current) {
      shareLocation({
        userId: currentUser.id,
        blindName: currentUser.blindName,
        latitude: lastCoordsRef.current.lat,
        longitude: lastCoordsRef.current.lng,
        accuracy: lastCoordsRef.current.acc,
        timestamp: Date.now(),
        sharing_status: 'live',
        is_emergency: false
      });
    }
  }, [currentUser, speak]);

  const handleNavigation = useCallback((dest: { name: string; value: string }) => {
    speak(`Navigating to ${dest.name}`);
    if (navigator.vibrate) navigator.vibrate(50);
    window.location.href = `googlemaps://?q=${encodeURIComponent(dest.value)}&mode=w`;
    setTimeout(() => {
      if (document.visibilityState === 'visible') {
         window.open(`https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(dest.value)}&travelmode=walking`, "_blank");
      }
    }, 2000);
  }, [speak]);

  const handleOpenAICamera = useCallback(() => {
    speak("Opening AI Assistive camera.");
    if (navigator.vibrate) navigator.vibrate(50);
    window.location.href = "openai://";
    
    setTimeout(() => {
      if (document.visibilityState === 'visible') {
        window.open("https://chatgpt.com", "_blank");
      }
    }, 2000);
  }, [speak]);

  const handleWhereAmI = useCallback(() => {
    if (!navigator.geolocation) {
      speak("Location services are not supported on this device.");
      return;
    }
    
    if (navigator.vibrate) navigator.vibrate(50);
    setStatus('Checking location...');
    speak("Checking your location. Please stay still.");

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const { latitude, longitude } = position.coords;
        const latStr = latitude.toFixed(2);
        const lngStr = longitude.toFixed(2);
        
        try {
          const response = await fetch(
            `https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}&zoom=18&addressdetails=1`,
            { headers: { 'Accept-Language': 'en' } }
          );
          const data = await response.json();
          const addr = data.address;
          
          const parts = [
            addr.amenity || addr.building,
            addr.house_number,
            addr.road,
            addr.neighbourhood || addr.suburb || addr.village,
            addr.city || addr.town,
            addr.state,
            addr.country
          ].filter(Boolean);

          const fullAddress = parts.join(", ");
          const report = `You are at: ${fullAddress}. Latitude ${latStr}, Longitude ${lngStr}.`;
          
          speak(report);
          setStatus(fullAddress);
        } catch (error) {
          const report = `Location details unavailable. Latitude ${latStr}, Longitude ${lngStr}.`;
          speak(report);
          setStatus(`Lat: ${latStr}, Lng: ${lngStr}`);
        }
      },
      (error) => {
        speak("GPS retrieval failed.");
        setStatus("GPS failed.");
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  }, [speak]);

  const handleVoiceCommand = useCallback((cmd: string) => {
    if (showEmergency) return;
    if (cmd.includes('where am i')) {
      handleWhereAmI();
    } else if (cmd.includes('go home')) {
      if (currentUser) handleNavigation(currentUser.home);
    } else if (cmd.includes('go to pclu')) {
      if (currentUser) handleNavigation(currentUser.pclu);
    } else if (cmd.includes('go to nearest hospital') || cmd.includes('go to hospital')) {
      if (currentUser) handleNavigation(currentUser.csi);
    } else if (cmd.includes('call caretaker')) {
      triggerEmergency();
      setTimeout(() => {
        window.location.href = `tel:${EMERGENCY_NUMBER}`;
      }, 3000);
    } else if (cmd.includes('open ai camera')) {
      handleOpenAICamera();
    }
  }, [currentUser, handleWhereAmI, handleNavigation, triggerEmergency, showEmergency, handleOpenAICamera]);

  const voiceEnabled = (currentUser !== null && currentScreen !== 'user-selection' && currentScreen !== 'blind-login');
  const { isListening: isVoiceListening } = useVoiceCommands({
    onCommand: handleVoiceCommand,
    enabled: voiceEnabled,
    speak
  });

  useEffect(() => {
    let interval: NodeJS.Timeout;
    
    if (currentUser && currentScreen !== 'user-selection' && currentScreen !== 'blind-login') {
      const getBatteryLevel = async () => {
        if ('getBattery' in navigator) {
          try {
            const battery: any = await (navigator as any).getBattery();
            const level = battery.level * 100;
            
            // Audio alert for low battery
            if (level <= 20 && !batteryWarningRef.current) {
              speak("Warning: Battery low. Please charge your device soon.");
              batteryWarningRef.current = true;
            } else if (level > 25) {
              batteryWarningRef.current = false;
            }
            
            return level;
          } catch (e) {
            return undefined;
          }
        }
        return undefined;
      };

      const track = async (status: 'live' | 'offline' = 'live') => {
        if (!navigator.geolocation) return;
        
        const batteryLevel = await getBatteryLevel();
        const now = Date.now();

        navigator.geolocation.getCurrentPosition(async (pos) => {
          const { latitude, longitude, accuracy } = pos.coords;
          lastCoordsRef.current = { lat: latitude, lng: longitude, acc: accuracy || 0 };
          
          const existingData = await fetchLocation(currentUser.id);
          let history: HistoryPoint[] = existingData?.history || [];

          if (lastHistoryTimestampRef.current === 0 || now - lastHistoryTimestampRef.current >= HISTORY_INTERVAL) {
            history = [{ latitude, longitude, timestamp: now }, ...history].slice(0, 5);
            lastHistoryTimestampRef.current = now;
          }

          shareLocation({
            userId: currentUser.id,
            blindName: currentUser.blindName,
            latitude,
            longitude,
            accuracy: accuracy || 0,
            timestamp: now,
            sharing_status: status,
            battery_level: batteryLevel,
            is_emergency: showEmergency,
            history
          });

          if (status === 'live' && !showEmergency) {
            setStatus(`Location Active: ${latitude.toFixed(2)}, ${longitude.toFixed(2)}`);
          }
        }, (err) => {
          console.warn("Location update failed", err);
        }, { enableHighAccuracy: true });
      };

      const handleUnload = async () => {
        if (currentUser && lastCoordsRef.current) {
          const existingData = await fetchLocation(currentUser.id);
          shareLocation({
            userId: currentUser.id,
            blindName: currentUser.blindName,
            latitude: lastCoordsRef.current.lat,
            longitude: lastCoordsRef.current.lng,
            accuracy: lastCoordsRef.current.acc,
            timestamp: Date.now(),
            sharing_status: 'offline',
            is_emergency: false,
            history: existingData?.history || []
          });
        }
      };

      window.addEventListener('beforeunload', handleUnload);

      track('live');
      interval = setInterval(() => track('live'), 5000);

      return () => {
        window.removeEventListener('beforeunload', handleUnload);
        clearInterval(interval);
      };
    }
  }, [currentUser, currentScreen, showEmergency, speak]);

  const handleTouchStart = () => {
    if (showEmergency || currentScreen === 'user-selection' || currentScreen === 'blind-login') return;
    
    // Vibrate feedback on start of long press
    if (navigator.vibrate) navigator.vibrate(50);
    
    // Visual/Haptic countdown simulation
    vibrateInterval.current = setInterval(() => {
      if (navigator.vibrate) navigator.vibrate(100);
    }, 500);

    longPressTimer.current = setTimeout(() => {
      if (vibrateInterval.current) clearInterval(vibrateInterval.current);
      triggerEmergency();
    }, 3000); // 3 seconds requirement
  };

  const handleTouchEnd = () => {
    if (longPressTimer.current) {
      clearTimeout(longPressTimer.current);
    }
    if (vibrateInterval.current) {
      clearInterval(vibrateInterval.current);
    }
  };

  const handleGoBack = async () => {
    if (showEmergency) {
      handleCancelEmergency();
      return;
    }
    
    if (currentScreen === 'destination') {
      setCurrentScreen('landscape');
      return;
    }

    if (currentScreen === 'blind-login' || currentScreen === 'caretaker-login') {
      setCurrentScreen('user-selection');
      return;
    }

    if (currentScreen === 'caretaker') {
      setCurrentScreen('user-selection');
      setCaretakerRole(null);
      return;
    }

    if (currentScreen === 'landscape' || currentScreen === 'intro') {
      if (currentUser) {
        const existingData = await fetchLocation(currentUser.id);
        shareLocation({
          userId: currentUser.id,
          blindName: currentUser.blindName,
          latitude: lastCoordsRef.current?.lat || 0,
          longitude: lastCoordsRef.current?.lng || 0,
          accuracy: lastCoordsRef.current?.acc || 0,
          timestamp: Date.now(),
          sharing_status: 'offline',
          is_emergency: false,
          history: existingData?.history || []
        });
      }
      
      setCurrentScreen('blind-login');
      setCurrentUser(null);
      return;
    }

    setCurrentScreen('user-selection');
    setCurrentUser(null);
  };

  useEffect(() => {
    if (currentScreen === 'intro' && orientation === 'landscape') {
      setCurrentScreen('landscape');
      setStatus('Landscape ready.');
      speak("Landscape mode. Left side: AI Assistive camera. Right side: Maps Navigation.");
      // Landscape haptic
      if (navigator.vibrate) navigator.vibrate([100, 100, 100]);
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
      {currentScreen !== 'user-selection' && currentScreen !== 'blind-login' && currentScreen !== 'caretaker-login' && (
        <TopBar 
          onRepeat={repeat} 
          onStop={stop} 
          onBack={handleGoBack} 
        />
      )}

      <main className="w-full h-full overflow-hidden" suppressHydrationWarning>
        {currentScreen === 'user-selection' && (
          <UserSelectionScreen 
            onSelectBlind={() => setCurrentScreen('blind-login')} 
            onSelectCaretaker={() => setCurrentScreen('caretaker-login')} 
          />
        )}

        {currentScreen === 'blind-login' && (
          <LoginScreen 
            onLogin={(user) => {
              setCurrentUser(user);
              setCurrentScreen('intro');
              setStatus('Logged in.');
              speak("Voice control enabled. You can say: Where am I, Go Home, or Call Caretaker.");
              if (navigator.vibrate) navigator.vibrate(200); // Login haptic
            }} 
            onBack={() => setCurrentScreen('user-selection')}
          />
        )}

        {currentScreen === 'caretaker-login' && (
          <CaretakerLoginScreen 
            onLogin={(role) => {
              setCaretakerRole(role as CaretakerRole);
              setCurrentScreen('caretaker');
              setStatus(`${role === 'admin' ? 'Admin' : 'Caretaker'} Dashboard`);
            }}
            onBack={() => setCurrentScreen('user-selection')}
          />
        )}

        {currentScreen === 'intro' && (
          <div className="pt-16 h-full"><IntroScreen user={currentUser} speak={speak} /></div>
        )}

        {currentScreen === 'landscape' && (
          <div className="pt-16 pb-32 h-full">
            <MainLandscapeScreen 
              onOpenAI={handleOpenAICamera}
              onOpenMaps={() => setCurrentScreen('destination')}
            />
          </div>
        )}

        {currentScreen === 'destination' && (
          <div className="pt-16 pb-32 h-full">
            <DestinationChooser 
              user={currentUser!} 
              onSelect={handleNavigation}
              speak={speak}
            />
          </div>
        )}

        {currentScreen === 'caretaker' && (
          <div className="pt-16 h-full"><CaretakerMode role={caretakerRole || 'caretaker'} onBack={handleGoBack} /></div>
        )}

        {(currentScreen === 'landscape' || currentScreen === 'destination' || currentScreen === 'intro') && (
          <button 
            onClick={handleWhereAmI}
            className="absolute bottom-12 left-0 right-0 h-20 bg-accent text-accent-foreground font-black text-3xl uppercase tracking-tighter border-t-2 border-white/30 flex items-center justify-center gap-4 active:bg-white active:text-black z-30 transition-colors shadow-[0_-4px_15px_rgba(0,0,0,0.4)]"
          >
            <MapPin className="size-10" /> Where Am I?
          </button>
        )}
      </main>

      <StatusBar text={status} isSpeaking={isSpeaking} isListening={isVoiceListening} />

      {showEmergency && (
        <EmergencyOverlay 
          onCall={() => window.location.href = `tel:${EMERGENCY_NUMBER}`}
          onCancel={handleCancelEmergency}
        />
      )}
    </div>
  );
}
