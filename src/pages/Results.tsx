import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { getScan } from '@/services/storageService';
import { getRiskLevelInfo } from '@/services/analysisService';
import type { Scan } from '@/types';
import { 
  Home, 
  History, 
  AlertTriangle, 
  CheckCircle, 
  AlertCircle,
  ChevronRight,
  Phone,
  Info
} from 'lucide-react';

const Results = () => {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const [scan, setScan] = useState<Scan | null>(null);

  useEffect(() => {
    if (id) {
      const foundScan = getScan(id);
      if (foundScan) {
        setScan(foundScan);
      } else {
        navigate('/home');
      }
    }
  }, [id, navigate]);

  if (!scan || !scan.analysis) {
    return null;
  }

  const riskInfo = getRiskLevelInfo(scan.analysis.overallRisk);

  const getRiskIcon = () => {
    switch (scan.analysis?.overallRisk) {
      case 'low':
        return <CheckCircle className="h-12 w-12" />;
      case 'medium':
        return <AlertCircle className="h-12 w-12" />;
      case 'high':
        return <AlertTriangle className="h-12 w-12" />;
    }
  };

  return (
    <div className="flex min-h-screen flex-col bg-background safe-area-inset">
      {/* Risk level header */}
      <div className={`${riskInfo.bgClass} p-8 text-center`}>
        <div className={`mx-auto mb-4 flex h-24 w-24 items-center justify-center rounded-full bg-background/20 ${riskInfo.textClass}`}>
          {getRiskIcon()}
        </div>
        <h1 className={`text-3xl font-bold ${riskInfo.textClass}`}>
          {riskInfo.label}
        </h1>
        <p className={`mt-2 ${riskInfo.textClass} opacity-90`}>
          {riskInfo.description}
        </p>
        <p className={`mt-4 text-sm ${riskInfo.textClass} opacity-75`}>
          Confidence: {Math.round(scan.analysis.confidence)}%
        </p>
      </div>

      {/* Content */}
      <main className="flex-1 p-4 space-y-4">
        {/* Urgent action for high risk */}
        {scan.analysis.overallRisk === 'high' && (
          <Card className="border-destructive bg-destructive/5">
            <CardContent className="flex items-start gap-4 py-4">
              <Phone className="h-6 w-6 flex-shrink-0 text-destructive" />
              <div>
                <p className="font-semibold text-destructive">Action Recommended</p>
                <p className="text-sm text-muted-foreground">
                  Please contact your healthcare provider within 24-48 hours to discuss these findings.
                </p>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Detected indicators */}
        {scan.analysis.indicators.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Detected Indicators</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {scan.analysis.indicators.map((indicator) => (
                <div 
                  key={indicator.id}
                  className="flex items-start gap-3 rounded-lg bg-muted/50 p-3"
                >
                  <div className={`mt-0.5 h-2 w-2 flex-shrink-0 rounded-full ${
                    indicator.severity === 'high' ? 'bg-destructive' :
                    indicator.severity === 'medium' ? 'bg-warning' : 'bg-success'
                  }`} />
                  <div>
                    <p className="font-medium">{indicator.name}</p>
                    <p className="text-sm text-muted-foreground">{indicator.description}</p>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        )}

        {/* Recommendations */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Recommendations</CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="space-y-3">
              {scan.analysis.recommendations.map((rec, index) => (
                <li key={index} className="flex items-start gap-3">
                  <CheckCircle className="mt-0.5 h-4 w-4 flex-shrink-0 text-primary" />
                  <span className="text-sm">{rec}</span>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>

        {/* View details */}
        <Button
          variant="outline"
          onClick={() => navigate(`/scan/${scan.id}`)}
          className="w-full justify-between touch-target"
          size="lg"
        >
          <span className="flex items-center gap-2">
            <Info className="h-5 w-5" />
            View Full Scan Details
          </span>
          <ChevronRight className="h-5 w-5" />
        </Button>

        {/* Disclaimer */}
        <Card className="bg-muted/50">
          <CardContent className="py-4 text-center text-sm text-muted-foreground">
            <p>
              This screening result is for informational purposes only and 
              should not replace professional medical advice.
            </p>
          </CardContent>
        </Card>
      </main>

      {/* Bottom actions */}
      <footer className="border-t bg-card p-4">
        <div className="flex gap-4">
          <Button 
            variant="outline" 
            onClick={() => navigate('/home')}
            className="flex-1 touch-target"
            size="lg"
          >
            <Home className="mr-2 h-5 w-5" />
            Home
          </Button>
          <Button 
            onClick={() => navigate('/history')}
            className="flex-1 touch-target"
            size="lg"
          >
            <History className="mr-2 h-5 w-5" />
            View History
          </Button>
        </div>
      </footer>
    </div>
  );
};

export default Results;
