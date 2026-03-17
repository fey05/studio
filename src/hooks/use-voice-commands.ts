
"use client"

import { useEffect, useRef, useState, useCallback } from 'react';

interface VoiceCommandsProps {
  onCommand: (command: string) => void;
  enabled: boolean;
  speak: (text: string) => void;
}

export function useVoiceCommands({ onCommand, enabled, speak }: VoiceCommandsProps) {
  const [isListening, setIsListening] = useState(false);
  const recognitionRef = useRef<any>(null);
  const shouldRestartRef = useRef(true);
  const isStartedRef = useRef(false);

  const startRecognition = useCallback(() => {
    if (!recognitionRef.current || isStartedRef.current) return;
    
    try {
      recognitionRef.current.start();
      isStartedRef.current = true;
      setIsListening(true);
    } catch (e: any) {
      if (e.name === 'InvalidStateError') {
        // Recognition is already running, which is fine.
        isStartedRef.current = true;
      } else {
        console.error('Speech recognition start error:', e);
      }
    }
  }, []);

  useEffect(() => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

    if (!SpeechRecognition) {
      console.warn('Speech recognition not supported in this browser.');
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.continuous = true;
    recognition.interimResults = false;
    recognition.lang = 'en-US';

    recognition.onstart = () => {
      isStartedRef.current = true;
      setIsListening(true);
    };

    recognition.onresult = (event: any) => {
      const transcript = event.results[event.results.length - 1][0].transcript.toLowerCase().trim();
      console.log('Voice Command Detected:', transcript);
      onCommand(transcript);
    };

    recognition.onerror = (event: any) => {
      // "no-speech" error occurs when the user is silent. 
      // We ignore it to prevent the error overlay and let the onend handler restart the listener.
      if (event.error === 'no-speech') {
        return;
      }

      // "network" error is transient and happens when connection is lost.
      // We ignore it to prevent the error overlay; onend will handle the restart.
      if (event.error === 'network') {
        isStartedRef.current = false;
        return;
      }

      console.error('Speech recognition error:', event.error);
      
      if (event.error === 'not-allowed') {
        shouldRestartRef.current = false;
        speak("Microphone access denied. Voice commands disabled.");
      }
      
      if (event.error === 'aborted') {
        isStartedRef.current = false;
      }
    };

    recognition.onend = () => {
      isStartedRef.current = false;
      setIsListening(false);
      if (shouldRestartRef.current && enabled) {
        // Delay slightly to ensure browser has fully released the resource
        setTimeout(() => {
          if (shouldRestartRef.current && enabled) {
            startRecognition();
          }
        }, 300);
      }
    };

    recognitionRef.current = recognition;

    if (enabled) {
      shouldRestartRef.current = true;
      startRecognition();
    } else {
      shouldRestartRef.current = false;
      recognition.stop();
    }

    return () => {
      shouldRestartRef.current = false;
      if (recognitionRef.current) {
        recognitionRef.current.stop();
      }
    };
  }, [enabled, onCommand, startRecognition, speak]);

  return { isListening };
}
