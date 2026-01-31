import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { useSettings } from '@/hooks/useSettings';
import { Camera, BarChart3, History, Shield, ChevronRight, ChevronLeft, Check } from 'lucide-react';

interface OnboardingSlide {
  icon: React.ReactNode;
  title: string;
  description: string;
}

const slides: OnboardingSlide[] = [
  {
    icon: <Camera className="h-16 w-16" />,
    title: 'Capture',
    description: 'Take clear photos of your feet using the guided camera. We\'ll help you get the best angle and lighting.',
  },
  {
    icon: <BarChart3 className="h-16 w-16" />,
    title: 'Analyze',
    description: 'Our screening tool checks for visual indicators that may need attention, like color changes or unusual patterns.',
  },
  {
    icon: <History className="h-16 w-16" />,
    title: 'Track',
    description: 'Monitor changes over time with easy-to-understand comparisons. Stay informed about your foot health.',
  },
];

const Onboarding = () => {
  const navigate = useNavigate();
  const { completeOnboarding } = useSettings();
  const [currentSlide, setCurrentSlide] = useState(0);
  const [showDisclaimer, setShowDisclaimer] = useState(false);

  const handleNext = () => {
    if (currentSlide < slides.length - 1) {
      setCurrentSlide(currentSlide + 1);
    } else {
      setShowDisclaimer(true);
    }
  };

  const handlePrev = () => {
    if (currentSlide > 0) {
      setCurrentSlide(currentSlide - 1);
    }
  };

  const handleComplete = () => {
    completeOnboarding();
    navigate('/home');
  };

  if (showDisclaimer) {
    return (
      <div className="flex min-h-screen flex-col bg-background p-6 safe-area-inset">
        <div className="flex flex-1 flex-col items-center justify-center">
          <Card className="w-full max-w-md p-6">
            <div className="mb-6 flex justify-center">
              <div className="flex h-16 w-16 items-center justify-center rounded-full bg-warning/10">
                <Shield className="h-8 w-8 text-warning" />
              </div>
            </div>

            <h2 className="mb-4 text-center text-2xl font-bold">Important Disclaimer</h2>

            <div className="mb-6 space-y-4 text-muted-foreground">
              <p className="text-center">
                <strong className="text-foreground">SafeStep is a screening support tool only.</strong>
              </p>
              <p>
                This app does not provide medical diagnoses. The analysis results are for 
                informational purposes to help identify potential areas of concern.
              </p>
              <p>
                <strong className="text-foreground">Always consult a healthcare professional</strong> for proper 
                diagnosis and treatment of any foot-related conditions.
              </p>
              <p>
                If you notice any concerning changes in your feet, please seek 
                professional medical advice promptly.
              </p>
            </div>

            <div className="rounded-lg bg-primary/5 p-4 text-sm text-primary">
              <p className="flex items-start gap-2">
                <Shield className="mt-0.5 h-4 w-4 flex-shrink-0" />
                <span>Your privacy matters: All images and data stay on your device.</span>
              </p>
            </div>
          </Card>
        </div>

        <div className="mt-6">
          <Button 
            onClick={handleComplete} 
            className="w-full touch-target text-lg"
            size="lg"
          >
            <Check className="mr-2 h-5 w-5" />
            I Understand, Let's Start
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen flex-col bg-background p-6 safe-area-inset">
      {/* Skip button */}
      <div className="flex justify-end">
        <Button 
          variant="ghost" 
          onClick={() => setShowDisclaimer(true)}
          className="text-muted-foreground"
        >
          Skip
        </Button>
      </div>

      {/* Slide content */}
      <div className="flex flex-1 flex-col items-center justify-center">
        <div className="w-full max-w-md text-center">
          <div className="mb-8 flex justify-center">
            <div className="flex h-32 w-32 items-center justify-center rounded-full bg-primary/10 text-primary">
              {slides[currentSlide].icon}
            </div>
          </div>

          <h2 className="mb-4 text-3xl font-bold">{slides[currentSlide].title}</h2>
          <p className="text-lg text-muted-foreground">
            {slides[currentSlide].description}
          </p>
        </div>
      </div>

      {/* Progress dots */}
      <div className="mb-6 flex justify-center gap-2">
        {slides.map((_, index) => (
          <button
            key={index}
            onClick={() => setCurrentSlide(index)}
            className={`h-2.5 w-2.5 rounded-full transition-all ${
              index === currentSlide 
                ? 'w-8 bg-primary' 
                : 'bg-muted-foreground/30'
            }`}
            aria-label={`Go to slide ${index + 1}`}
          />
        ))}
      </div>

      {/* Navigation buttons */}
      <div className="flex gap-4">
        {currentSlide > 0 && (
          <Button 
            variant="outline" 
            onClick={handlePrev}
            className="touch-target flex-1"
            size="lg"
          >
            <ChevronLeft className="mr-2 h-5 w-5" />
            Back
          </Button>
        )}
        <Button 
          onClick={handleNext}
          className={`touch-target ${currentSlide > 0 ? 'flex-1' : 'w-full'}`}
          size="lg"
        >
          {currentSlide === slides.length - 1 ? 'Continue' : 'Next'}
          <ChevronRight className="ml-2 h-5 w-5" />
        </Button>
      </div>
    </div>
  );
};

export default Onboarding;
