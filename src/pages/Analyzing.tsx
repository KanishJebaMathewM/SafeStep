import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Progress } from '@/components/ui/progress';
import { Card } from '@/components/ui/card';
import { useAnalysis } from '@/hooks/useAnalysis';
import { getCurrentScan, setCurrentScan, saveScan } from '@/services/storageService';
import { Footprints, Shield, Check } from 'lucide-react';

const Analyzing = () => {
  const navigate = useNavigate();
  const { pipeline, isAnalyzing, progress, analyze } = useAnalysis();

  useEffect(() => {
    const scan = getCurrentScan();
    if (!scan) {
      navigate('/capture');
      return;
    }

    // Start analysis
    analyze(scan.leftFoot, scan.rightFoot).then((result) => {
      const updatedScan = { ...scan, analysis: result };
      saveScan(updatedScan);
      setCurrentScan(null);
      
      // Navigate to results after a short delay
      setTimeout(() => {
        navigate(`/results/${updatedScan.id}`);
      }, 500);
    });
  }, [analyze, navigate]);

  const currentStep = pipeline.steps[pipeline.currentStep];

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-background p-6 safe-area-inset">
      <div className="w-full max-w-md">
        {/* Animated logo */}
        <div className="mb-8 flex justify-center">
          <div className="relative">
            <div className="flex h-24 w-24 items-center justify-center rounded-full bg-primary/10">
              <Footprints className="h-12 w-12 text-primary animate-pulse" />
            </div>
            {/* Scanning ring animation */}
            <div className="absolute -inset-4 rounded-full border-4 border-primary/30 animate-pulse-ring" />
            <div className="absolute -inset-8 rounded-full border-2 border-primary/20 animate-pulse-ring" style={{ animationDelay: '0.5s' }} />
          </div>
        </div>

        <h1 className="mb-2 text-center text-2xl font-bold">Analyzing Your Scan</h1>
        <p className="mb-8 text-center text-muted-foreground">
          Please wait while we process your foot images
        </p>

        {/* Progress bar */}
        <Card className="p-6">
          <div className="mb-4">
            <Progress value={progress} className="h-3" />
            <p className="mt-2 text-right text-sm text-muted-foreground">
              {Math.round(progress)}%
            </p>
          </div>

          {/* Steps list */}
          <div className="space-y-3">
            {pipeline.steps.map((step, index) => (
              <div 
                key={step.name}
                className={`flex items-center gap-3 text-sm transition-opacity ${
                  index > pipeline.currentStep ? 'opacity-40' : 'opacity-100'
                }`}
              >
                <div className={`flex h-6 w-6 items-center justify-center rounded-full ${
                  step.progress === 100 
                    ? 'bg-success text-success-foreground'
                    : index === pipeline.currentStep
                      ? 'bg-primary text-primary-foreground'
                      : 'bg-muted text-muted-foreground'
                }`}>
                  {step.progress === 100 ? (
                    <Check className="h-3 w-3" />
                  ) : (
                    <span className="text-xs">{index + 1}</span>
                  )}
                </div>
                <div className="flex-1">
                  <p className="font-medium">{step.name}</p>
                  {index === pipeline.currentStep && (
                    <p className="text-xs text-muted-foreground">{step.description}</p>
                  )}
                </div>
              </div>
            ))}
          </div>
        </Card>

        {/* Privacy reminder */}
        <div className="mt-6 flex items-center justify-center gap-2 text-sm text-muted-foreground">
          <Shield className="h-4 w-4" />
          <span>Analysis happens on your device</span>
        </div>
      </div>
    </div>
  );
};

export default Analyzing;
