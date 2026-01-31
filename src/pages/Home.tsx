import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useScans } from '@/hooks/useScans';
import { getRiskLevelInfo } from '@/services/analysisService';
import { 
  Camera, 
  History, 
  Settings, 
  AlertCircle, 
  ChevronRight,
  CalendarDays,
  Footprints,
  Shield
} from 'lucide-react';
import { format } from 'date-fns';

const Home = () => {
  const navigate = useNavigate();
  const { lastScan, scans } = useScans();

  const lastScanInfo = lastScan?.analysis 
    ? getRiskLevelInfo(lastScan.analysis.overallRisk)
    : null;

  return (
    <div className="flex min-h-screen flex-col bg-background safe-area-inset">
      {/* Header */}
      <header className="border-b bg-card p-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary">
              <Footprints className="h-5 w-5 text-primary-foreground" />
            </div>
            <div>
              <h1 className="text-xl font-bold">SafeStep</h1>
              <p className="text-sm text-muted-foreground">Foot Health Screening</p>
            </div>
          </div>
          <Button 
            variant="ghost" 
            size="icon"
            onClick={() => navigate('/settings')}
            className="touch-target"
          >
            <Settings className="h-5 w-5" />
          </Button>
        </div>
      </header>

      {/* Main content */}
      <main className="flex-1 p-4 space-y-4">
        {/* Quick Actions */}
        <div className="grid grid-cols-2 gap-4">
          <Button
            onClick={() => navigate('/capture')}
            className="h-auto flex-col gap-3 p-6 touch-target"
            size="lg"
          >
            <Camera className="h-8 w-8" />
            <span className="text-lg font-semibold">New Scan</span>
          </Button>

          <Button
            variant="secondary"
            onClick={() => navigate('/history')}
            className="h-auto flex-col gap-3 p-6 touch-target"
            size="lg"
          >
            <History className="h-8 w-8" />
            <span className="text-lg font-semibold">View History</span>
          </Button>
        </div>

        {/* Last Scan Summary */}
        {lastScan ? (
          <Card 
            className="cursor-pointer transition-shadow hover:shadow-md"
            onClick={() => navigate(`/scan/${lastScan.id}`)}
          >
            <CardHeader className="pb-2">
              <div className="flex items-center justify-between">
                <CardTitle className="text-lg">Last Scan</CardTitle>
                <ChevronRight className="h-5 w-5 text-muted-foreground" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="flex items-center gap-4">
                {/* Risk indicator */}
                {lastScanInfo && (
                  <div className={`flex h-16 w-16 items-center justify-center rounded-full ${lastScanInfo.bgClass}`}>
                    <span className={`text-xl font-bold ${lastScanInfo.textClass}`}>
                      {lastScan.analysis?.overallRisk.charAt(0).toUpperCase()}
                    </span>
                  </div>
                )}

                <div className="flex-1">
                  {lastScanInfo && (
                    <p className="font-semibold">{lastScanInfo.label}</p>
                  )}
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <CalendarDays className="h-4 w-4" />
                    <span>{format(new Date(lastScan.createdAt), 'MMM d, yyyy')}</span>
                  </div>
                  <p className="mt-1 text-sm text-muted-foreground">
                    {lastScan.leftFoot && lastScan.rightFoot 
                      ? 'Both feet scanned'
                      : lastScan.leftFoot 
                        ? 'Left foot only'
                        : 'Right foot only'
                    }
                  </p>
                </div>
              </div>

              {/* Warning for elevated risk */}
              {lastScan.analysis?.overallRisk !== 'low' && (
                <div className="mt-4 flex items-start gap-3 rounded-lg bg-warning/10 p-3">
                  <AlertCircle className="h-5 w-5 flex-shrink-0 text-warning" />
                  <p className="text-sm">
                    Consider scheduling a check-up with your healthcare provider.
                  </p>
                </div>
              )}
            </CardContent>
          </Card>
        ) : (
          <Card>
            <CardContent className="flex flex-col items-center gap-4 py-8 text-center">
              <div className="flex h-16 w-16 items-center justify-center rounded-full bg-muted">
                <Camera className="h-8 w-8 text-muted-foreground" />
              </div>
              <div>
                <p className="font-semibold">No scans yet</p>
                <p className="text-sm text-muted-foreground">
                  Start your first foot health screening
                </p>
              </div>
              <Button onClick={() => navigate('/capture')}>
                Start Your First Scan
              </Button>
            </CardContent>
          </Card>
        )}

        {/* Stats */}
        {scans.length > 0 && (
          <div className="grid grid-cols-2 gap-4">
            <Card>
              <CardContent className="flex items-center gap-3 py-4">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
                  <History className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <p className="text-2xl font-bold">{scans.length}</p>
                  <p className="text-sm text-muted-foreground">Total Scans</p>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="flex items-center gap-3 py-4">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-success/10">
                  <Shield className="h-5 w-5 text-success" />
                </div>
                <div>
                  <p className="text-2xl font-bold">
                    {scans.filter(s => s.analysis?.overallRisk === 'low').length}
                  </p>
                  <p className="text-sm text-muted-foreground">Low Risk</p>
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        {/* Privacy reminder */}
        <Card className="border-primary/20 bg-primary/5">
          <CardContent className="flex items-start gap-3 py-4">
            <Shield className="h-5 w-5 flex-shrink-0 text-primary" />
            <div className="text-sm">
              <p className="font-medium text-primary">Your Privacy is Protected</p>
              <p className="text-muted-foreground">
                All images and data are stored locally on your device. Nothing is uploaded to the internet.
              </p>
            </div>
          </CardContent>
        </Card>
      </main>

      {/* Bottom disclaimer */}
      <footer className="border-t bg-card p-4">
        <p className="text-center text-xs text-muted-foreground">
          This app is for screening support only, not for medical diagnosis.{' '}
          <button 
            onClick={() => navigate('/about')}
            className="text-primary underline"
          >
            Learn more
          </button>
        </p>
      </footer>
    </div>
  );
};

export default Home;
