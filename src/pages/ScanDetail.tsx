import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { 
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { getScan, deleteScan } from '@/services/storageService';
import { getRiskLevelInfo } from '@/services/analysisService';
import type { Scan } from '@/types';
import { format } from 'date-fns';
import { 
  ArrowLeft, 
  Trash2,
  CalendarDays,
  Clock,
  Footprints,
  AlertCircle,
  CheckCircle,
  AlertTriangle,
  GitCompareArrows
} from 'lucide-react';
import { useScans } from '@/hooks/useScans';

const ScanDetail = () => {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const { scans } = useScans();
  const [scan, setScan] = useState<Scan | null>(null);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [selectedImage, setSelectedImage] = useState<'left' | 'right' | null>(null);

  useEffect(() => {
    if (id) {
      const foundScan = getScan(id);
      if (foundScan) {
        setScan(foundScan);
      } else {
        navigate('/history');
      }
    }
  }, [id, navigate]);

  const handleDelete = () => {
    if (scan) {
      deleteScan(scan.id);
      navigate('/history');
    }
  };

  // Find previous scan for comparison
  const currentIndex = scans.findIndex(s => s.id === id);
  const previousScan = currentIndex >= 0 && currentIndex < scans.length - 1 
    ? scans[currentIndex + 1] 
    : null;

  if (!scan) {
    return null;
  }

  const riskInfo = scan.analysis ? getRiskLevelInfo(scan.analysis.overallRisk) : null;

  const getRiskIcon = () => {
    switch (scan.analysis?.overallRisk) {
      case 'low':
        return <CheckCircle className="h-6 w-6" />;
      case 'medium':
        return <AlertCircle className="h-6 w-6" />;
      case 'high':
        return <AlertTriangle className="h-6 w-6" />;
      default:
        return null;
    }
  };

  return (
    <div className="flex min-h-screen flex-col bg-background safe-area-inset">
      {/* Header */}
      <header className="flex items-center justify-between border-b bg-card p-4">
        <Button variant="ghost" size="icon" onClick={() => navigate('/history')}>
          <ArrowLeft className="h-5 w-5" />
        </Button>
        <h1 className="font-semibold">Scan Details</h1>
        <Button 
          variant="ghost" 
          size="icon"
          onClick={() => setShowDeleteDialog(true)}
          className="text-destructive"
        >
          <Trash2 className="h-5 w-5" />
        </Button>
      </header>

      {/* Content */}
      <main className="flex-1 p-4 space-y-4">
        {/* Date and time */}
        <Card>
          <CardContent className="flex items-center gap-4 py-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary/10">
              <CalendarDays className="h-6 w-6 text-primary" />
            </div>
            <div>
              <p className="font-semibold">
                {format(new Date(scan.createdAt), 'MMMM d, yyyy')}
              </p>
              <div className="flex items-center gap-1 text-sm text-muted-foreground">
                <Clock className="h-3 w-3" />
                <span>{format(new Date(scan.createdAt), 'h:mm a')}</span>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Risk level */}
        {riskInfo && (
          <Card className={`${riskInfo.bgClass}`}>
            <CardContent className="flex items-center gap-4 py-4">
              <div className={`${riskInfo.textClass}`}>
                {getRiskIcon()}
              </div>
              <div>
                <p className={`font-semibold ${riskInfo.textClass}`}>
                  {riskInfo.label}
                </p>
                <p className={`text-sm ${riskInfo.textClass} opacity-80`}>
                  {riskInfo.description}
                </p>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Foot images */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Captured Images</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 gap-4">
              {/* Left foot */}
              <div>
                <p className="mb-2 text-sm font-medium text-muted-foreground">Left Foot</p>
                {scan.leftFoot ? (
                  <button
                    onClick={() => setSelectedImage('left')}
                    className="w-full overflow-hidden rounded-lg border"
                  >
                    <img 
                      src={scan.leftFoot.dataUrl}
                      alt="Left foot"
                      className="aspect-square w-full object-cover"
                    />
                  </button>
                ) : (
                  <div className="flex aspect-square items-center justify-center rounded-lg border bg-muted">
                    <Footprints className="h-8 w-8 text-muted-foreground opacity-50" />
                  </div>
                )}
              </div>

              {/* Right foot */}
              <div>
                <p className="mb-2 text-sm font-medium text-muted-foreground">Right Foot</p>
                {scan.rightFoot ? (
                  <button
                    onClick={() => setSelectedImage('right')}
                    className="w-full overflow-hidden rounded-lg border"
                  >
                    <img 
                      src={scan.rightFoot.dataUrl}
                      alt="Right foot"
                      className="aspect-square w-full object-cover"
                    />
                  </button>
                ) : (
                  <div className="flex aspect-square items-center justify-center rounded-lg border bg-muted">
                    <Footprints className="h-8 w-8 scale-x-[-1] text-muted-foreground opacity-50" />
                  </div>
                )}
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Indicators */}
        {scan.analysis && scan.analysis.indicators.length > 0 && (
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

        {/* Compare button */}
        {previousScan && (
          <Button
            variant="outline"
            onClick={() => navigate(`/compare/${scan.id}/${previousScan.id}`)}
            className="w-full touch-target"
            size="lg"
          >
            <GitCompareArrows className="mr-2 h-5 w-5" />
            Compare with Previous Scan
          </Button>
        )}
      </main>

      {/* Image preview dialog */}
      <Dialog open={!!selectedImage} onOpenChange={() => setSelectedImage(null)}>
        <DialogContent className="max-w-lg p-0 overflow-hidden">
          {selectedImage && (
            <img 
              src={selectedImage === 'left' ? scan.leftFoot?.dataUrl : scan.rightFoot?.dataUrl}
              alt={`${selectedImage} foot`}
              className="w-full"
            />
          )}
        </DialogContent>
      </Dialog>

      {/* Delete confirmation dialog */}
      <Dialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete Scan</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete this scan? This action cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="flex gap-2">
            <Button variant="outline" onClick={() => setShowDeleteDialog(false)}>
              Cancel
            </Button>
            <Button variant="destructive" onClick={handleDelete}>
              Delete
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default ScanDetail;
