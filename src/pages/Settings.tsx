import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { 
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { useSettings } from '@/hooks/useSettings';
import { useScans } from '@/hooks/useScans';
import { getStorageUsage } from '@/services/storageService';
import { 
  ArrowLeft, 
  Trash2,
  Shield,
  Info,
  HardDrive,
  Moon,
  Bell
} from 'lucide-react';

const Settings = () => {
  const navigate = useNavigate();
  const { settings, updateSettings } = useSettings();
  const { scans, clearAllScans } = useScans();
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const storage = getStorageUsage();

  const formatBytes = (bytes: number) => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  };

  const handleDeleteAllData = () => {
    clearAllScans();
    setShowDeleteDialog(false);
  };

  return (
    <div className="flex min-h-screen flex-col bg-background safe-area-inset">
      {/* Header */}
      <header className="flex items-center gap-4 border-b bg-card p-4">
        <Button variant="ghost" size="icon" onClick={() => navigate('/home')}>
          <ArrowLeft className="h-5 w-5" />
        </Button>
        <h1 className="text-xl font-bold">Settings</h1>
      </header>

      {/* Content */}
      <main className="flex-1 p-4 space-y-4">
        {/* Display preferences */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Display</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Moon className="h-5 w-5 text-muted-foreground" />
                <Label htmlFor="high-contrast" className="text-base">
                  High Contrast Mode
                </Label>
              </div>
              <Switch
                id="high-contrast"
                checked={settings.highContrastMode}
                onCheckedChange={(checked) => updateSettings({ highContrastMode: checked })}
              />
            </div>
          </CardContent>
        </Card>

        {/* Notifications */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Reminders</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Bell className="h-5 w-5 text-muted-foreground" />
                <Label htmlFor="notifications" className="text-base">
                  Scan Reminders
                </Label>
              </div>
              <Switch
                id="notifications"
                checked={settings.notificationsEnabled}
                onCheckedChange={(checked) => updateSettings({ notificationsEnabled: checked })}
              />
            </div>
            <p className="text-sm text-muted-foreground">
              Get reminded to scan your feet regularly
            </p>
          </CardContent>
        </Card>

        {/* Storage */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Storage</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center gap-3">
              <HardDrive className="h-5 w-5 text-muted-foreground" />
              <div className="flex-1">
                <p className="font-medium">{formatBytes(storage.used)} used</p>
                <p className="text-sm text-muted-foreground">
                  {scans.length} {scans.length === 1 ? 'scan' : 'scans'} stored
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Privacy */}
        <Card className="border-primary/20 bg-primary/5">
          <CardContent className="flex items-start gap-3 py-4">
            <Shield className="h-5 w-5 flex-shrink-0 text-primary" />
            <div>
              <p className="font-medium text-primary">Your Data is Private</p>
              <p className="text-sm text-muted-foreground">
                All images and scan data are stored only on your device. 
                Nothing is ever uploaded to any server.
              </p>
            </div>
          </CardContent>
        </Card>

        {/* Danger zone */}
        <Card className="border-destructive/30">
          <CardHeader>
            <CardTitle className="text-lg text-destructive">Data Management</CardTitle>
          </CardHeader>
          <CardContent>
            <Button 
              variant="destructive"
              onClick={() => setShowDeleteDialog(true)}
              className="w-full touch-target"
              disabled={scans.length === 0}
            >
              <Trash2 className="mr-2 h-5 w-5" />
              Delete All Scan Data
            </Button>
            <p className="mt-2 text-center text-sm text-muted-foreground">
              This will permanently remove all your scans
            </p>
          </CardContent>
        </Card>

        {/* About */}
        <Button 
          variant="outline" 
          onClick={() => navigate('/about')}
          className="w-full touch-target"
        >
          <Info className="mr-2 h-5 w-5" />
          About & Disclaimer
        </Button>
      </main>

      {/* Delete confirmation dialog */}
      <Dialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete All Data</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete all {scans.length} scans? 
              This action cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="flex gap-2">
            <Button variant="outline" onClick={() => setShowDeleteDialog(false)}>
              Cancel
            </Button>
            <Button variant="destructive" onClick={handleDeleteAllData}>
              Delete All
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default Settings;
