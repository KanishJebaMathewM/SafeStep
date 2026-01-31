import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { useCamera } from '@/hooks/useCamera';
import { generateId, setCurrentScan, getCurrentScan } from '@/services/storageService';
import type { FootSide, FootImage, Scan } from '@/types';
import {
  Camera,
  X,
  RotateCcw,
  Check,
  ChevronRight,
  Footprints,
  Sun,
  Focus,
  AlertCircle
} from 'lucide-react';

const CameraCapture = () => {
  const navigate = useNavigate();
  const { videoRef, isActive, error, quality, startCamera, stopCamera, captureImage, analyzeQuality } = useCamera();

  const [currentSide, setCurrentSide] = useState<FootSide>('left');
  const [capturedImage, setCapturedImage] = useState<string | null>(null);
  const [scan, setScan] = useState<Scan>(() => {
    const existing = getCurrentScan();
    return existing || {
      id: generateId(),
      createdAt: new Date().toISOString(),
    };
  });

  useEffect(() => {
    // Start camera when in capture mode (no image captured)
    if (!capturedImage) {
      startCamera();
    } else {
      // Stop camera when image is captured to save resources
      stopCamera();
    }

    // Cleanup on unmount
    return () => stopCamera();
  }, [capturedImage, startCamera, stopCamera]);

  useEffect(() => {
    if (isActive) {
      const interval = setInterval(analyzeQuality, 1000);
      return () => clearInterval(interval);
    }
  }, [isActive, analyzeQuality]);

  const handleCapture = () => {
    const dataUrl = captureImage();
    if (dataUrl) {
      setCapturedImage(dataUrl);
    }
  };

  const handleRetake = () => {
    setCapturedImage(null);
  };

  const handleConfirm = () => {
    if (!capturedImage) return;

    const footImage: FootImage = {
      id: generateId(),
      dataUrl: capturedImage,
      side: currentSide,
      capturedAt: new Date().toISOString(),
      qualityScore: quality.overallQuality === 'good' ? 90 : quality.overallQuality === 'acceptable' ? 70 : 50,
    };

    const updatedScan = {
      ...scan,
      [currentSide === 'left' ? 'leftFoot' : 'rightFoot']: footImage,
    };

    setScan(updatedScan);
    setCurrentScan(updatedScan);
    setCapturedImage(null);

    // If we've captured the left foot, ask about right foot
    if (currentSide === 'left') {
      setCurrentSide('right');
    }
  };

  const handleSkipOrProceed = () => {
    setCurrentScan(scan);
    navigate('/analyzing');
  };

  const hasLeftFoot = !!scan.leftFoot;
  const hasRightFoot = !!scan.rightFoot;
  const canProceed = hasLeftFoot || hasRightFoot;

  const getQualityColor = () => {
    switch (quality.overallQuality) {
      case 'good': return 'text-success';
      case 'acceptable': return 'text-warning';
      case 'poor': return 'text-destructive';
    }
  };

  if (error) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-background p-6 safe-area-inset">
        <Card className="w-full max-w-md p-6 text-center">
          <div className="mb-4 flex justify-center">
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-destructive/10">
              <AlertCircle className="h-8 w-8 text-destructive" />
            </div>
          </div>
          <h2 className="mb-2 text-xl font-bold">Camera Access Required</h2>
          <p className="mb-6 text-muted-foreground">
            Please allow camera access to capture foot images. {error}
          </p>
          <div className="space-y-3">
            <Button onClick={startCamera} className="w-full">
              Try Again
            </Button>
            <Button variant="outline" onClick={() => navigate('/home')} className="w-full">
              Go Back
            </Button>
          </div>
        </Card>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen flex-col bg-background">
      {/* Header */}
      <header className="flex items-center justify-between bg-card p-4 border-b safe-area-inset">
        <Button variant="ghost" size="icon" onClick={() => navigate('/home')}>
          <X className="h-5 w-5" />
        </Button>
        <div className="text-center">
          <h1 className="font-semibold">
            {currentSide === 'left' ? 'Left Foot' : 'Right Foot'}
          </h1>
          <p className="text-xs text-muted-foreground">
            {hasLeftFoot && hasRightFoot
              ? 'Both feet captured'
              : hasLeftFoot
                ? 'Left foot captured'
                : 'Position your foot'
            }
          </p>
        </div>
        <div className="w-10" /> {/* Spacer */}
      </header>

      {/* Camera view */}
      <div className="relative flex-1 bg-foreground">
        {capturedImage ? (
          <img
            src={capturedImage}
            alt="Captured foot"
            className="h-full w-full object-cover"
          />
        ) : (
          <>
            <video
              ref={videoRef}
              autoPlay
              playsInline
              muted
              className="h-full w-full object-cover"
            />

            {/* Foot positioning overlay */}
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
              <div className="relative h-3/4 w-3/4 max-w-xs">
                {/* Foot outline guide */}
                <svg viewBox="0 0 100 150" className="h-full w-full opacity-50">
                  <ellipse
                    cx="50"
                    cy="85"
                    rx="30"
                    ry="55"
                    fill="none"
                    stroke="white"
                    strokeWidth="2"
                    strokeDasharray="8 4"
                  />
                  {/* Toes */}
                  <circle cx="30" cy="32" r="6" fill="none" stroke="white" strokeWidth="1.5" strokeDasharray="4 2" />
                  <circle cx="42" cy="26" r="7" fill="none" stroke="white" strokeWidth="1.5" strokeDasharray="4 2" />
                  <circle cx="55" cy="25" r="7" fill="none" stroke="white" strokeWidth="1.5" strokeDasharray="4 2" />
                  <circle cx="67" cy="28" r="6" fill="none" stroke="white" strokeWidth="1.5" strokeDasharray="4 2" />
                  <circle cx="76" cy="35" r="5" fill="none" stroke="white" strokeWidth="1.5" strokeDasharray="4 2" />
                </svg>
              </div>
            </div>

            {/* Quality indicators */}
            <div className="absolute bottom-4 left-4 right-4">
              <div className="rounded-lg bg-foreground/80 p-3 backdrop-blur">
                <div className="flex items-center justify-center gap-4 text-sm text-primary-foreground">
                  <div className={`flex items-center gap-1 ${quality.isGoodLighting ? 'opacity-100' : 'opacity-50'}`}>
                    <Sun className="h-4 w-4" />
                    <span>Lighting</span>
                  </div>
                  <div className={`flex items-center gap-1 ${quality.isInFrame ? 'opacity-100' : 'opacity-50'}`}>
                    <Focus className="h-4 w-4" />
                    <span>In Frame</span>
                  </div>
                </div>
                <p className={`mt-2 text-center text-sm font-medium ${getQualityColor()}`}>
                  {quality.feedback}
                </p>
              </div>
            </div>
          </>
        )}
      </div>

      {/* Controls */}
      <div className="bg-card p-4 space-y-4 border-t">
        {capturedImage ? (
          <div className="flex gap-4">
            <Button
              variant="outline"
              onClick={handleRetake}
              className="flex-1 touch-target"
              size="lg"
            >
              <RotateCcw className="mr-2 h-5 w-5" />
              Retake
            </Button>
            <Button
              onClick={handleConfirm}
              className="flex-1 touch-target"
              size="lg"
            >
              <Check className="mr-2 h-5 w-5" />
              Use Photo
            </Button>
          </div>
        ) : (
          <>
            {/* Foot selection */}
            <div className="flex gap-2">
              <Button
                variant={currentSide === 'left' ? 'default' : 'outline'}
                onClick={() => setCurrentSide('left')}
                className="flex-1 relative"
                disabled={!isActive}
              >
                <Footprints className="mr-2 h-4 w-4" />
                Left Foot
                {hasLeftFoot && (
                  <Check className="absolute right-2 h-4 w-4 text-success" />
                )}
              </Button>
              <Button
                variant={currentSide === 'right' ? 'default' : 'outline'}
                onClick={() => setCurrentSide('right')}
                className="flex-1 relative"
                disabled={!isActive}
              >
                <Footprints className="mr-2 h-4 w-4 scale-x-[-1]" />
                Right Foot
                {hasRightFoot && (
                  <Check className="absolute right-2 h-4 w-4 text-success" />
                )}
              </Button>
            </div>

            {/* Capture button */}
            <div className="flex justify-center">
              <button
                onClick={handleCapture}
                disabled={!isActive}
                className="flex h-20 w-20 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-lg transition-transform active:scale-95 disabled:opacity-50"
              >
                <Camera className="h-8 w-8" />
              </button>
            </div>

            {/* Proceed button */}
            {canProceed && (
              <Button
                onClick={handleSkipOrProceed}
                variant="secondary"
                className="w-full touch-target"
                size="lg"
              >
                {hasLeftFoot && hasRightFoot
                  ? 'Analyze Both Feet'
                  : `Continue with ${hasLeftFoot ? 'Left' : 'Right'} Foot Only`
                }
                <ChevronRight className="ml-2 h-5 w-5" />
              </Button>
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default CameraCapture;
