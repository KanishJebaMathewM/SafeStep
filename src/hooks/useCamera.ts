import { useState, useRef, useCallback, useEffect } from 'react';
import type { CaptureQuality } from '@/types';

interface UseCameraOptions {
  facingMode?: 'user' | 'environment';
}

export function useCamera(options: UseCameraOptions = {}) {
  const { facingMode = 'environment' } = options;
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const [isActive, setIsActive] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [quality, setQuality] = useState<CaptureQuality>({
    isGoodLighting: true,
    isInFrame: false,
    isSharp: true,
    overallQuality: 'acceptable',
    feedback: 'Position your foot within the guide',
  });

  const startCamera = useCallback(async () => {
    try {
      setError(null);
      const constraints: MediaStreamConstraints = {
        video: {
          facingMode,
          width: { ideal: 1280 },
          height: { ideal: 720 },
        },
      };

      const stream = await navigator.mediaDevices.getUserMedia(constraints);
      streamRef.current = stream;

      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
        setIsActive(true);
      }
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to access camera';
      setError(message);
      setIsActive(false);
    }
  }, [facingMode]);

  const stopCamera = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    setIsActive(false);
  }, []);

  const captureImage = useCallback((): string | null => {
    if (!videoRef.current || !isActive) return null;

    const canvas = document.createElement('canvas');
    const video = videoRef.current;
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;

    const ctx = canvas.getContext('2d');
    if (!ctx) return null;

    ctx.drawImage(video, 0, 0);
    return canvas.toDataURL('image/jpeg', 0.85);
  }, [isActive]);

  // Simulate quality analysis (in real app, would use image processing)
  const analyzeQuality = useCallback(() => {
    // Mock quality analysis - would be replaced with real image analysis
    const mockQuality: CaptureQuality = {
      isGoodLighting: Math.random() > 0.2,
      isInFrame: Math.random() > 0.3,
      isSharp: Math.random() > 0.2,
      overallQuality: 'acceptable',
      feedback: 'Position your foot within the guide',
    };

    if (!mockQuality.isGoodLighting) {
      mockQuality.overallQuality = 'poor';
      mockQuality.feedback = 'Please ensure better lighting';
    } else if (!mockQuality.isInFrame) {
      mockQuality.overallQuality = 'poor';
      mockQuality.feedback = 'Position your foot within the guide';
    } else if (!mockQuality.isSharp) {
      mockQuality.overallQuality = 'poor';
      mockQuality.feedback = 'Hold steady for a clearer image';
    } else {
      mockQuality.overallQuality = 'good';
      mockQuality.feedback = 'Looking good! Tap to capture';
    }

    setQuality(mockQuality);
    return mockQuality;
  }, []);

  useEffect(() => {
    return () => {
      stopCamera();
    };
  }, [stopCamera]);

  return {
    videoRef,
    isActive,
    error,
    quality,
    startCamera,
    stopCamera,
    captureImage,
    analyzeQuality,
  };
}
