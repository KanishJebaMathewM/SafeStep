import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Footprints, Shield } from 'lucide-react';

const Splash = () => {
  const navigate = useNavigate();
  const [fadeOut, setFadeOut] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => {
      setFadeOut(true);
      setTimeout(() => {
        navigate('/onboarding');
      }, 500);
    }, 2000);

    return () => clearTimeout(timer);
  }, [navigate]);

  return (
    <div 
      className={`flex min-h-screen flex-col items-center justify-center bg-primary transition-opacity duration-500 ${
        fadeOut ? 'opacity-0' : 'opacity-100'
      }`}
    >
      <div className="flex flex-col items-center gap-6 animate-fade-in">
        {/* Logo */}
        <div className="relative">
          <div className="flex h-28 w-28 items-center justify-center rounded-3xl bg-primary-foreground/10 backdrop-blur">
            <div className="relative">
              <Footprints className="h-16 w-16 text-primary-foreground" />
              <Shield className="absolute -bottom-1 -right-1 h-8 w-8 text-primary-foreground" />
            </div>
          </div>
          <div className="absolute -inset-4 rounded-full border-2 border-primary-foreground/20 animate-pulse-ring" />
        </div>

        {/* Brand */}
        <div className="text-center">
          <h1 className="text-4xl font-bold text-primary-foreground">SafeStep</h1>
          <p className="mt-2 text-lg text-primary-foreground/80">
            Diabetic Foot Screening
          </p>
        </div>
      </div>

      {/* Loading indicator */}
      <div className="absolute bottom-12">
        <div className="flex gap-2">
          {[0, 1, 2].map((i) => (
            <div
              key={i}
              className="h-2 w-2 rounded-full bg-primary-foreground/60 animate-pulse"
              style={{ animationDelay: `${i * 0.2}s` }}
            />
          ))}
        </div>
      </div>
    </div>
  );
};

export default Splash;
