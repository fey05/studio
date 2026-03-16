"use client"

import React, { useRef, useEffect, useState } from 'react';
import { aiVisionAssistance } from '@/ai/flows/ai-vision-assistance-flow';
import { Camera, RefreshCw, AlertCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Alert, AlertTitle, AlertDescription } from '@/components/ui/alert';

interface CameraAssistantProps {
  speak: (text: string) => void;
  setStatus: (text: string) => void;
}

export function CameraAssistant({ speak, setStatus }: CameraAssistantProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [hasCameraPermission, setHasCameraPermission] = useState<boolean | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [audioSrc, setAudioSrc] = useState<string | null>(null);
  const audioRef = useRef<HTMLAudioElement>(null);

  useEffect(() => {
    const getCameraPermission = async () => {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } });
        setHasCameraPermission(true);
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }
      } catch (error) {
        console.error('Error accessing camera:', error);
        setHasCameraPermission(false);
        speak("Camera access denied. Please enable camera permissions.");
      }
    };
    getCameraPermission();
    return () => {
      if (videoRef.current?.srcObject) {
        (videoRef.current.srcObject as MediaStream).getTracks().forEach(track => track.stop());
      }
    };
  }, [speak]);

  const captureAndAnalyze = async () => {
    if (!videoRef.current || !canvasRef.current || isProcessing) return;

    setIsProcessing(true);
    setStatus('Analyzing surroundings...');
    speak("Analyzing image, please wait.");

    const canvas = canvasRef.current;
    const video = videoRef.current;
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
      const imageDataUri = canvas.toDataURL('image/jpeg');

      try {
        const result = await aiVisionAssistance({ imageDataUri });
        setAudioSrc(result.audioDataUri);
        setStatus('Analysis complete.');
      } catch (error) {
        console.error('AI Analysis failed:', error);
        setStatus('Analysis failed.');
        speak("Something went wrong with the image analysis.");
      } finally {
        setIsProcessing(false);
      }
    }
  };

  useEffect(() => {
    if (audioSrc && audioRef.current) {
      audioRef.current.play();
    }
  }, [audioSrc]);

  return (
    <div className="relative w-full h-full landscape:flex hidden flex-col items-center justify-center bg-black">
      <video 
        ref={videoRef} 
        className="absolute inset-0 w-full h-full object-cover" 
        autoPlay 
        muted 
        playsInline 
      />
      <canvas ref={canvasRef} className="hidden" />
      <audio ref={audioRef} src={audioSrc || undefined} onEnded={() => setStatus('Ready')} />

      {hasCameraPermission === false && (
        <div className="z-10 p-4">
          <Alert variant="destructive">
            <AlertCircle className="h-4 w-4" />
            <AlertTitle>Camera Access Required</AlertTitle>
            <AlertDescription>
              Please allow camera access in your browser settings to use the AI assistant.
            </AlertDescription>
          </Alert>
        </div>
      )}

      {hasCameraPermission && (
        <button 
          onClick={captureAndAnalyze}
          disabled={isProcessing}
          className={`z-10 w-full h-full flex flex-col items-center justify-center bg-transparent transition-all ${isProcessing ? 'opacity-50 cursor-not-allowed' : 'active:bg-white/10'}`}
        >
          <div className={`w-32 h-32 rounded-full flex items-center justify-center border-4 border-white/50 bg-black/20 backdrop-blur-sm ${isProcessing ? 'animate-spin' : ''}`}>
            {isProcessing ? <RefreshCw className="size-16 text-white" /> : <Camera className="size-16 text-white" />}
          </div>
          <span className="mt-6 text-2xl font-black uppercase tracking-widest text-white drop-shadow-lg">
            {isProcessing ? 'Processing...' : 'Tap Anywhere to Analyze'}
          </span>
        </button>
      )}
    </div>
  );
}
