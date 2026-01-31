// Local Storage Service for Scans and Settings

import type { Scan, AppSettings } from '@/types';
import { STORAGE_KEYS } from '@/types';

const DEFAULT_SETTINGS: AppSettings = {
  hasCompletedOnboarding: false,
  highContrastMode: false,
  notificationsEnabled: false,
  reminderDays: 7,
};

// Scans
export function getScans(): Scan[] {
  try {
    const data = localStorage.getItem(STORAGE_KEYS.SCANS);
    return data ? JSON.parse(data) : [];
  } catch {
    return [];
  }
}

export function saveScan(scan: Scan): void {
  const scans = getScans();
  const existingIndex = scans.findIndex(s => s.id === scan.id);
  
  if (existingIndex >= 0) {
    scans[existingIndex] = scan;
  } else {
    scans.unshift(scan); // Add to beginning
  }
  
  localStorage.setItem(STORAGE_KEYS.SCANS, JSON.stringify(scans));
}

export function getScan(id: string): Scan | undefined {
  const scans = getScans();
  return scans.find(s => s.id === id);
}

export function deleteScan(id: string): void {
  const scans = getScans().filter(s => s.id !== id);
  localStorage.setItem(STORAGE_KEYS.SCANS, JSON.stringify(scans));
}

export function deleteAllScans(): void {
  localStorage.removeItem(STORAGE_KEYS.SCANS);
}

// Current scan in progress
export function getCurrentScan(): Scan | null {
  try {
    const data = localStorage.getItem(STORAGE_KEYS.CURRENT_SCAN);
    return data ? JSON.parse(data) : null;
  } catch {
    return null;
  }
}

export function setCurrentScan(scan: Scan | null): void {
  if (scan) {
    localStorage.setItem(STORAGE_KEYS.CURRENT_SCAN, JSON.stringify(scan));
  } else {
    localStorage.removeItem(STORAGE_KEYS.CURRENT_SCAN);
  }
}

// Settings
export function getSettings(): AppSettings {
  try {
    const data = localStorage.getItem(STORAGE_KEYS.SETTINGS);
    return data ? { ...DEFAULT_SETTINGS, ...JSON.parse(data) } : DEFAULT_SETTINGS;
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export function saveSettings(settings: Partial<AppSettings>): void {
  const current = getSettings();
  localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify({ ...current, ...settings }));
}

// Utility
export function generateId(): string {
  return `${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
}

export function getLastScan(): Scan | undefined {
  const scans = getScans();
  return scans[0]; // Already sorted by newest first
}

// Calculate storage usage
export function getStorageUsage(): { used: number; available: number } {
  let used = 0;
  for (const key in localStorage) {
    if (localStorage.hasOwnProperty(key)) {
      used += localStorage.getItem(key)?.length || 0;
    }
  }
  // Estimate 5MB limit for localStorage
  return { used, available: 5 * 1024 * 1024 };
}
