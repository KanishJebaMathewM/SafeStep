import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { getScan } from '@/services/storageService';
import { getRiskLevelInfo } from '@/services/analysisService';
import type { Scan, TrendDirection } from '@/types';
import { format } from 'date-fns';
import { 
  ArrowLeft, 
  TrendingUp,
  TrendingDown,
  Minus,
  ArrowRight
} from 'lucide-react';

const CompareScans = () => {
  const navigate = useNavigate();
  const { currentId, previousId } = useParams<{ currentId: string; previousId: string }>();
  const [currentScan, setCurrentScan] = useState<Scan | null>(null);
  const [previousScan, setPreviousScan] = useState<Scan | null>(null);

  useEffect(() => {
    if (currentId && previousId) {
      const current = getScan(currentId);
      const previous = getScan(previousId);
      
      if (current && previous) {
        setCurrentScan(current);
        setPreviousScan(previous);
      } else {
        navigate('/history');
      }
    }
  }, [currentId, previousId, navigate]);

  if (!currentScan || !previousScan) {
    return null;
  }

  // Calculate trend
  const getTrend = (): TrendDirection => {
    if (!currentScan.analysis || !previousScan.analysis) return 'stable';
    
    const riskOrder = { low: 0, medium: 1, high: 2 };
    const currentRisk = riskOrder[currentScan.analysis.overallRisk];
    const previousRisk = riskOrder[previousScan.analysis.overallRisk];
    
    if (currentRisk < previousRisk) return 'improving';
    if (currentRisk > previousRisk) return 'worsening';
    return 'stable';
  };

  const trend = getTrend();
  const currentRiskInfo = currentScan.analysis ? getRiskLevelInfo(currentScan.analysis.overallRisk) : null;
  const previousRiskInfo = previousScan.analysis ? getRiskLevelInfo(previousScan.analysis.overallRisk) : null;

  const getTrendInfo = () => {
    switch (trend) {
      case 'improving':
        return {
          icon: <TrendingDown className="h-6 w-6" />,
          label: 'Improving',
          description: 'Risk level has decreased since your last scan',
          colorClass: 'text-success bg-success/10',
        };
      case 'worsening':
        return {
          icon: <TrendingUp className="h-6 w-6" />,
          label: 'Needs Attention',
          description: 'Risk level has increased since your last scan',
          colorClass: 'text-destructive bg-destructive/10',
        };
      case 'stable':
        return {
          icon: <Minus className="h-6 w-6" />,
          label: 'Stable',
          description: 'Risk level remains the same',
          colorClass: 'text-muted-foreground bg-muted',
        };
    }
  };

  const trendInfo = getTrendInfo();

  return (
    <div className="flex min-h-screen flex-col bg-background safe-area-inset">
      {/* Header */}
      <header className="flex items-center gap-4 border-b bg-card p-4">
        <Button variant="ghost" size="icon" onClick={() => navigate(-1)}>
          <ArrowLeft className="h-5 w-5" />
        </Button>
        <h1 className="font-semibold">Compare Scans</h1>
      </header>

      {/* Content */}
      <main className="flex-1 p-4 space-y-4">
        {/* Trend indicator */}
        <Card>
          <CardContent className={`flex items-center gap-4 py-4 ${trendInfo.colorClass} rounded-lg`}>
            {trendInfo.icon}
            <div>
              <p className="font-semibold">{trendInfo.label}</p>
              <p className="text-sm opacity-80">{trendInfo.description}</p>
            </div>
          </CardContent>
        </Card>

        {/* Side by side comparison */}
        <div className="grid grid-cols-2 gap-4">
          {/* Previous */}
          <div>
            <p className="mb-2 text-center text-sm font-medium text-muted-foreground">
              Previous
            </p>
            <Card>
              <CardContent className="p-3">
                <p className="mb-2 text-xs text-muted-foreground text-center">
                  {format(new Date(previousScan.createdAt), 'MMM d')}
                </p>
                {previousScan.leftFoot || previousScan.rightFoot ? (
                  <div className="aspect-square overflow-hidden rounded-lg">
                    <img 
                      src={(previousScan.leftFoot || previousScan.rightFoot)?.dataUrl}
                      alt="Previous scan"
                      className="h-full w-full object-cover"
                    />
                  </div>
                ) : (
                  <div className="aspect-square rounded-lg bg-muted" />
                )}
                {previousRiskInfo && (
                  <div className={`mt-2 rounded-lg py-1 text-center text-sm font-medium ${previousRiskInfo.bgClass} ${previousRiskInfo.textClass}`}>
                    {previousRiskInfo.label}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Current */}
          <div>
            <p className="mb-2 text-center text-sm font-medium text-muted-foreground">
              Current
            </p>
            <Card className="border-primary">
              <CardContent className="p-3">
                <p className="mb-2 text-xs text-muted-foreground text-center">
                  {format(new Date(currentScan.createdAt), 'MMM d')}
                </p>
                {currentScan.leftFoot || currentScan.rightFoot ? (
                  <div className="aspect-square overflow-hidden rounded-lg">
                    <img 
                      src={(currentScan.leftFoot || currentScan.rightFoot)?.dataUrl}
                      alt="Current scan"
                      className="h-full w-full object-cover"
                    />
                  </div>
                ) : (
                  <div className="aspect-square rounded-lg bg-muted" />
                )}
                {currentRiskInfo && (
                  <div className={`mt-2 rounded-lg py-1 text-center text-sm font-medium ${currentRiskInfo.bgClass} ${currentRiskInfo.textClass}`}>
                    {currentRiskInfo.label}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Risk level comparison */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Risk Level Change</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-center gap-4">
              {previousRiskInfo && (
                <div className={`flex h-16 w-16 items-center justify-center rounded-full ${previousRiskInfo.bgClass} ${previousRiskInfo.textClass}`}>
                  <span className="text-xl font-bold">
                    {previousScan.analysis?.overallRisk.charAt(0).toUpperCase()}
                  </span>
                </div>
              )}
              <ArrowRight className="h-6 w-6 text-muted-foreground" />
              {currentRiskInfo && (
                <div className={`flex h-16 w-16 items-center justify-center rounded-full ${currentRiskInfo.bgClass} ${currentRiskInfo.textClass}`}>
                  <span className="text-xl font-bold">
                    {currentScan.analysis?.overallRisk.charAt(0).toUpperCase()}
                  </span>
                </div>
              )}
            </div>
            <div className="mt-4 flex justify-between text-center text-sm">
              <div className="flex-1">
                <p className="text-muted-foreground">Previous</p>
                <p className="font-medium">{previousRiskInfo?.label}</p>
              </div>
              <div className="flex-1">
                <p className="text-muted-foreground">Current</p>
                <p className="font-medium">{currentRiskInfo?.label}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Indicator changes */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Indicator Summary</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Previous indicators</span>
              <span className="font-medium">{previousScan.analysis?.indicators.length || 0}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Current indicators</span>
              <span className="font-medium">{currentScan.analysis?.indicators.length || 0}</span>
            </div>
          </CardContent>
        </Card>
      </main>

      {/* Bottom action */}
      <footer className="border-t bg-card p-4">
        <Button 
          onClick={() => navigate('/home')}
          className="w-full touch-target"
          size="lg"
        >
          Back to Home
        </Button>
      </footer>
    </div>
  );
};

export default CompareScans;
