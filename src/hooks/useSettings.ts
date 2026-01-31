import { useState, useCallback, useEffect } from 'react';
import type { AppSettings } from '@/types';
import * as storage from '@/services/storageService';

export function useSettings() {
  const [settings, setSettings] = useState<AppSettings>(storage.getSettings());

  useEffect(() => {
    setSettings(storage.getSettings());
  }, []);

  const updateSettings = useCallback((updates: Partial<AppSettings>) => {
    storage.saveSettings(updates);
    setSettings(storage.getSettings());
  }, []);

  const completeOnboarding = useCallback(() => {
    updateSettings({ hasCompletedOnboarding: true });
  }, [updateSettings]);

  const toggleHighContrast = useCallback(() => {
    updateSettings({ highContrastMode: !settings.highContrastMode });
  }, [settings.highContrastMode, updateSettings]);

  return {
    settings,
    updateSettings,
    completeOnboarding,
    toggleHighContrast,
  };
}
