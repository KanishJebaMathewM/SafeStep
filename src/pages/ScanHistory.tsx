import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { useScans } from '@/hooks/useScans';
import { getRiskLevelInfo } from '@/services/analysisService';
import { format } from 'date-fns';
import { 
  ArrowLeft, 
  Camera, 
  ChevronRight,
  CalendarDays,
  Footprints
} from 'lucide-react';

const ScanHistory = () => {
  const navigate = useNavigate();
  const { scans, loading } = useScans();

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="animate-pulse text-muted-foreground">Loading...</div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen flex-col bg-background safe-area-inset">
      {/* Header */}
      <header className="flex items-center gap-4 border-b bg-card p-4">
        <Button variant="ghost" size="icon" onClick={() => navigate('/home')}>
          <ArrowLeft className="h-5 w-5" />
        </Button>
        <div>
          <h1 className="text-xl font-bold">Scan History</h1>
          <p className="text-sm text-muted-foreground">
            {scans.length} {scans.length === 1 ? 'scan' : 'scans'} recorded
          </p>
        </div>
      </header>

      {/* Content */}
      <main className="flex-1 p-4">
        {scans.length === 0 ? (
          <Card>
            <CardContent className="flex flex-col items-center gap-4 py-12 text-center">
              <div className="flex h-16 w-16 items-center justify-center rounded-full bg-muted">
                <Camera className="h-8 w-8 text-muted-foreground" />
              </div>
              <div>
                <p className="font-semibold">No scans yet</p>
                <p className="text-sm text-muted-foreground">
                  Your scan history will appear here
                </p>
              </div>
              <Button onClick={() => navigate('/capture')}>
                Start Your First Scan
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-3">
            {scans.map((scan, index) => {
              const riskInfo = scan.analysis 
                ? getRiskLevelInfo(scan.analysis.overallRisk)
                : null;
              const prevScan = scans[index + 1];

              return (
                <Card 
                  key={scan.id}
                  className="cursor-pointer transition-shadow hover:shadow-md"
                  onClick={() => navigate(`/scan/${scan.id}`)}
                >
                  <CardContent className="flex items-center gap-4 py-4">
                    {/* Thumbnail or risk indicator */}
                    <div className="relative flex-shrink-0">
                      {scan.leftFoot || scan.rightFoot ? (
                        <div className="h-16 w-16 overflow-hidden rounded-lg bg-muted">
                          <img 
                            src={(scan.leftFoot || scan.rightFoot)?.dataUrl}
                            alt="Foot scan"
                            className="h-full w-full object-cover"
                          />
                        </div>
                      ) : (
                        <div className="flex h-16 w-16 items-center justify-center rounded-lg bg-muted">
                          <Footprints className="h-8 w-8 text-muted-foreground" />
                        </div>
                      )}
                      {/* Risk badge */}
                      {riskInfo && (
                        <div className={`absolute -bottom-1 -right-1 flex h-6 w-6 items-center justify-center rounded-full ${riskInfo.bgClass} ${riskInfo.textClass} text-xs font-bold`}>
                          {scan.analysis?.overallRisk.charAt(0).toUpperCase()}
                        </div>
                      )}
                    </div>

                    {/* Scan info */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <CalendarDays className="h-4 w-4 text-muted-foreground" />
                        <span className="font-medium">
                          {format(new Date(scan.createdAt), 'MMM d, yyyy')}
                        </span>
                      </div>
                      <p className="text-sm text-muted-foreground">
                        {format(new Date(scan.createdAt), 'h:mm a')}
                      </p>
                      {riskInfo && (
                        <p className={`mt-1 text-sm font-medium`} style={{
                          color: scan.analysis?.overallRisk === 'low' ? 'hsl(var(--success))' :
                                 scan.analysis?.overallRisk === 'medium' ? 'hsl(var(--warning))' :
                                 'hsl(var(--destructive))'
                        }}>
                          {riskInfo.label}
                        </p>
                      )}
                      <p className="text-xs text-muted-foreground">
                        {scan.leftFoot && scan.rightFoot 
                          ? 'Both feet'
                          : scan.leftFoot 
                            ? 'Left foot'
                            : 'Right foot'
                        }
                      </p>
                    </div>

                    {/* Compare button */}
                    {prevScan && (
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={(e) => {
                          e.stopPropagation();
                          navigate(`/compare/${scan.id}/${prevScan.id}`);
                        }}
                        className="text-xs"
                      >
                        Compare
                      </Button>
                    )}

                    <ChevronRight className="h-5 w-5 text-muted-foreground" />
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}
      </main>

      {/* New scan FAB */}
      {scans.length > 0 && (
        <div className="fixed bottom-6 right-6">
          <Button 
            onClick={() => navigate('/capture')}
            size="lg"
            className="h-14 w-14 rounded-full shadow-lg"
          >
            <Camera className="h-6 w-6" />
          </Button>
        </div>
      )}
    </div>
  );
};

export default ScanHistory;
