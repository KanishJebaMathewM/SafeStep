// Core Types for SafeStep App

export type RiskLevel = 'low' | 'medium' | 'high';

export type FootSide = 'left' | 'right';

export type TrendDirection = 'improving' | 'stable' | 'worsening';

export interface RiskIndicator {
  id: string;
  name: string;
  description: string;
  severity: RiskLevel;
  location?: {
    x: number; // percentage 0-100
    y: number; // percentage 0-100
    radius: number; // percentage
  };
}

export interface AnalysisResult {
  overallRisk: RiskLevel;
  confidence: number; // 0-100
  indicators: RiskIndicator[];
  recommendations: string[];
  analyzedAt: string; // ISO date string
}

export interface FootImage {
  id: string;
  dataUrl: string; // Base64 data URL for local storage
  side: FootSide;
  capturedAt: string; // ISO date string
  qualityScore: number; // 0-100
}

export interface Scan {
  id: string;
  createdAt: string; // ISO date string
  leftFoot?: FootImage;
  rightFoot?: FootImage;
  analysis?: AnalysisResult;
  notes?: string;
}

export interface ScanComparison {
  currentScan: Scan;
  previousScan: Scan;
  trend: TrendDirection;
  changes: string[];
}

export interface AppSettings {
  hasCompletedOnboarding: boolean;
  highContrastMode: boolean;
  notificationsEnabled: boolean;
  reminderDays: number; // days between scan reminders
}

// Analysis pipeline interfaces (ready for OpenCV integration)
export interface ImageProcessingStep {
  name: string;
  description: string;
  progress: number; // 0-100
}

export interface AnalysisPipeline {
  steps: ImageProcessingStep[];
  currentStep: number;
  status: 'idle' | 'processing' | 'complete' | 'error';
  error?: string;
}

// Camera capture interfaces
export interface CaptureQuality {
  isGoodLighting: boolean;
  isInFrame: boolean;
  isSharp: boolean;
  overallQuality: 'poor' | 'acceptable' | 'good';
  feedback: string;
}

// Storage keys
export const STORAGE_KEYS = {
  SCANS: 'safestep_scans',
  SETTINGS: 'safestep_settings',
  CURRENT_SCAN: 'safestep_current_scan',
} as const;
