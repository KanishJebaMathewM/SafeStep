import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { 
  ArrowLeft, 
  Shield,
  AlertTriangle,
  Heart,
  Lock,
  Footprints
} from 'lucide-react';

const About = () => {
  const navigate = useNavigate();

  return (
    <div className="flex min-h-screen flex-col bg-background safe-area-inset">
      {/* Header */}
      <header className="flex items-center gap-4 border-b bg-card p-4">
        <Button variant="ghost" size="icon" onClick={() => navigate(-1)}>
          <ArrowLeft className="h-5 w-5" />
        </Button>
        <h1 className="text-xl font-bold">About SafeStep</h1>
      </header>

      {/* Content */}
      <main className="flex-1 p-4 space-y-4">
        {/* Logo and version */}
        <div className="flex flex-col items-center py-6">
          <div className="flex h-20 w-20 items-center justify-center rounded-2xl bg-primary">
            <Footprints className="h-10 w-10 text-primary-foreground" />
          </div>
          <h2 className="mt-4 text-2xl font-bold">SafeStep</h2>
          <p className="text-muted-foreground">Version 1.0.0</p>
        </div>

        {/* Important disclaimer */}
        <Card className="border-warning/30 bg-warning/5">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <AlertTriangle className="h-5 w-5 text-warning" />
              Important Disclaimer
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-sm">
            <p>
              <strong>SafeStep is a screening support tool only.</strong> It is not a medical 
              device and should not be used to diagnose any medical condition.
            </p>
            <p>
              The visual analysis provided by this app is for informational purposes only 
              and is intended to help identify potential areas that may need professional attention.
            </p>
            <p className="font-medium">
              Always consult with a qualified healthcare professional for proper diagnosis 
              and treatment of any foot-related conditions.
            </p>
          </CardContent>
        </Card>

        {/* What this app does */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <Heart className="h-5 w-5 text-primary" />
              What This App Does
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-sm">
            <ul className="space-y-2">
              <li className="flex items-start gap-2">
                <span className="mt-1.5 h-1.5 w-1.5 flex-shrink-0 rounded-full bg-primary" />
                <span>Helps you capture clear photos of your feet</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="mt-1.5 h-1.5 w-1.5 flex-shrink-0 rounded-full bg-primary" />
                <span>Screens for visual indicators that may need attention</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="mt-1.5 h-1.5 w-1.5 flex-shrink-0 rounded-full bg-primary" />
                <span>Tracks changes in your foot health over time</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="mt-1.5 h-1.5 w-1.5 flex-shrink-0 rounded-full bg-primary" />
                <span>Encourages regular foot inspections</span>
              </li>
            </ul>
          </CardContent>
        </Card>

        {/* Privacy */}
        <Card className="border-primary/20 bg-primary/5">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <Lock className="h-5 w-5 text-primary" />
              Your Privacy
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-sm">
            <p>
              SafeStep is designed with your privacy as a top priority:
            </p>
            <ul className="space-y-2">
              <li className="flex items-start gap-2">
                <Shield className="mt-0.5 h-4 w-4 flex-shrink-0 text-primary" />
                <span>All images and data are stored only on your device</span>
              </li>
              <li className="flex items-start gap-2">
                <Shield className="mt-0.5 h-4 w-4 flex-shrink-0 text-primary" />
                <span>No internet connection required for any features</span>
              </li>
              <li className="flex items-start gap-2">
                <Shield className="mt-0.5 h-4 w-4 flex-shrink-0 text-primary" />
                <span>No account registration or personal information needed</span>
              </li>
              <li className="flex items-start gap-2">
                <Shield className="mt-0.5 h-4 w-4 flex-shrink-0 text-primary" />
                <span>You can delete all data at any time from Settings</span>
              </li>
            </ul>
          </CardContent>
        </Card>

        {/* When to seek help */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">When to Seek Medical Help</CardTitle>
          </CardHeader>
          <CardContent className="text-sm text-muted-foreground">
            <p className="mb-3">
              Contact your healthcare provider if you notice:
            </p>
            <ul className="space-y-2">
              <li>• Any open sores or wounds on your feet</li>
              <li>• Signs of infection (redness, warmth, swelling)</li>
              <li>• Numbness or tingling that doesn't go away</li>
              <li>• Changes in foot color or temperature</li>
              <li>• Pain when walking</li>
              <li>• Ingrown toenails or nail infections</li>
            </ul>
            <p className="mt-4 font-medium text-foreground">
              If in doubt, always consult a healthcare professional.
            </p>
          </CardContent>
        </Card>
      </main>

      {/* Footer */}
      <footer className="border-t bg-card p-4">
        <p className="text-center text-xs text-muted-foreground">
          © 2024 SafeStep. Made with care for diabetic foot health.
        </p>
      </footer>
    </div>
  );
};

export default About;
