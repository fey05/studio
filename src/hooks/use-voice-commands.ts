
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

  const startRecognition = useCallback(() => {
    if (!recognitionRef.current) return;
    try {
      recognitionRef.current.start();
      setIsListening(true);
    } catch (e) {
      console.error('Speech recognition start error:', e);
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

    recognition.onresult = (event: any) => {
      const transcript = event.results[event.results.length - 1][0].transcript.toLowerCase().trim();
      console.log('Voice Command Detected:', transcript);
      onCommand(transcript);
    };

    recognition.onerror = (event: any) => {
      console.error('Speech recognition error:', event.error);
      if (event.error === 'not-allowed') {
        shouldRestartRef.current = false;
        speak("Microphone access denied. Voice commands disabled.");
      }
    };

    recognition.onend = () => {
      setIsListening(false);
      if (shouldRestartRef.current && enabled) {
        startRecognition();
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
      recognition.stop();
    };
  }, [enabled, onCommand, startRecognition, speak]);

  return { isListening };
}
