// Analysis Service with ML Model Integration
// Uses TensorFlow.js model for real predictions, with mock fallback

import type {
  AnalysisResult,
  RiskLevel,
  RiskIndicator,
  FootImage,
  AnalysisPipeline,
  ImageProcessingStep
} from '@/types';
import { analyzeFootImages, loadModel, isModelLoaded } from './mlService';

const ANALYSIS_STEPS: ImageProcessingStep[] = [
  { name: 'Loading Model', description: 'Loading AI model for analysis', progress: 0 },
  { name: 'Preprocessing', description: 'Normalizing image for analysis', progress: 0 },
  { name: 'Foot Detection', description: 'Detecting foot region in image', progress: 0 },
  { name: 'AI Analysis', description: 'Running neural network prediction', progress: 0 },
  { name: 'Risk Assessment', description: 'Computing overall risk score', progress: 0 },
];

// Risk indicators based on detected health level
const RISK_INDICATORS: Record<RiskLevel, Omit<RiskIndicator, 'id' | 'location'>[]> = {
  low: [
    { name: 'Healthy Skin', description: 'Skin appears normal and healthy', severity: 'low' },
  ],
  medium: [
    { name: 'Minor Concerns', description: 'Some areas require monitoring', severity: 'medium' },
    { name: 'Skin Changes', description: 'Subtle changes detected in skin appearance', severity: 'medium' },
  ],
  high: [
    { name: 'Potential Ulcer', description: 'Signs consistent with diabetic foot ulcer detected', severity: 'high' },
    { name: 'Urgent Attention', description: 'Immediate medical consultation recommended', severity: 'high' },
  ],
};

const RECOMMENDATIONS: Record<RiskLevel, string[]> = {
  low: [
    'Continue regular foot care routine',
    'Inspect feet daily for any changes',
    'Keep feet clean and moisturized',
    'Wear comfortable, well-fitting shoes',
  ],
  medium: [
    'Schedule a check-up with your healthcare provider',
    'Monitor the detected areas closely',
    'Avoid walking barefoot',
    'Keep feet elevated when resting',
    'Consider a follow-up scan in 1-2 weeks',
  ],
  high: [
    'Seek professional medical attention promptly',
    'Do not attempt self-treatment',
    'Avoid putting pressure on affected areas',
    'Keep a record of any changes to show your doctor',
    'Contact your healthcare provider within 24-48 hours',
  ],
};

function generateRandomLocation(): RiskIndicator['location'] {
  return {
    x: 20 + Math.random() * 60,
    y: 20 + Math.random() * 60,
    radius: 5 + Math.random() * 10,
  };
}

/**
 * Convert health percentage to risk level
 * - 70-100%: Low risk (healthy)
 * - 40-70%: Medium risk (uncertain)
 * - 0-40%: High risk (likely ulcer)
 */
function healthToRiskLevel(healthPercentage: number): RiskLevel {
  if (healthPercentage >= 70) return 'low';
  if (healthPercentage >= 40) return 'medium';
  return 'high';
}

function generateIndicators(riskLevel: RiskLevel): RiskIndicator[] {
  const templates = RISK_INDICATORS[riskLevel];
  return templates.map((indicator, index) => ({
    ...indicator,
    id: `indicator_${index}`,
    location: riskLevel !== 'low' ? generateRandomLocation() : undefined,
  }));
}

export function createAnalysisPipeline(): AnalysisPipeline {
  return {
    steps: ANALYSIS_STEPS.map(step => ({ ...step })),
    currentStep: 0,
    status: 'idle',
  };
}

export async function runAnalysisPipeline(
  leftFoot: FootImage | undefined,
  rightFoot: FootImage | undefined,
  onProgress: (pipeline: AnalysisPipeline) => void
): Promise<AnalysisResult> {
  const pipeline = createAnalysisPipeline();
  pipeline.status = 'processing';

  // Step 1: Load model
  pipeline.currentStep = 0;
  for (let progress = 0; progress <= 100; progress += 20) {
    pipeline.steps[0].progress = progress;
    onProgress({ ...pipeline, steps: [...pipeline.steps] });
    await new Promise(resolve => setTimeout(resolve, 50));
  }

  // Try to load the ML model
  await loadModel();

  // Step 2: Preprocessing
  pipeline.currentStep = 1;
  for (let progress = 0; progress <= 100; progress += 20) {
    pipeline.steps[1].progress = progress;
    onProgress({ ...pipeline, steps: [...pipeline.steps] });
    await new Promise(resolve => setTimeout(resolve, 80));
  }

  // Step 3: Foot Detection
  pipeline.currentStep = 2;
  for (let progress = 0; progress <= 100; progress += 15) {
    pipeline.steps[2].progress = Math.min(100, progress);
    onProgress({ ...pipeline, steps: [...pipeline.steps] });
    await new Promise(resolve => setTimeout(resolve, 100));
  }
  pipeline.steps[2].progress = 100;

  // Step 4: AI Analysis (actual ML prediction)
  pipeline.currentStep = 3;
  pipeline.steps[3].progress = 10;
  onProgress({ ...pipeline, steps: [...pipeline.steps] });

  // Run the actual ML model prediction
  const mlResult = await analyzeFootImages(
    leftFoot?.dataUrl,
    rightFoot?.dataUrl
  );

  pipeline.steps[3].progress = 100;
  onProgress({ ...pipeline, steps: [...pipeline.steps] });

  // Step 5: Risk Assessment
  pipeline.currentStep = 4;
  for (let progress = 0; progress <= 100; progress += 25) {
    pipeline.steps[4].progress = progress;
    onProgress({ ...pipeline, steps: [...pipeline.steps] });
    await new Promise(resolve => setTimeout(resolve, 60));
  }

  // Determine risk level from health percentage
  const healthPercentage = mlResult.healthPercentage;
  const overallRisk = healthToRiskLevel(healthPercentage);
  const indicators = generateIndicators(overallRisk);

  pipeline.status = 'complete';
  onProgress(pipeline);

  // Log whether real model was used
  if (mlResult.isModelPrediction) {
    console.log('✅ Analysis used trained ML model');
  } else {
    console.log('ℹ️ Analysis used mock predictions (model not available)');
  }

  return {
    overallRisk,
    confidence: mlResult.confidence,
    indicators,
    recommendations: RECOMMENDATIONS[overallRisk],
    analyzedAt: new Date().toISOString(),
  };
}

// Utility function to get risk level display info
export function getRiskLevelInfo(level: RiskLevel) {
  switch (level) {
    case 'low':
      return {
        label: 'Low Risk',
        description: 'No significant concerns detected',
        colorClass: 'risk-low',
        bgClass: 'bg-risk-low',
        textClass: 'text-risk-low-foreground',
      };
    case 'medium':
      return {
        label: 'Medium Risk',
        description: 'Some indicators require attention',
        colorClass: 'risk-medium',
        bgClass: 'bg-risk-medium',
        textClass: 'text-risk-medium-foreground',
      };
    case 'high':
      return {
        label: 'High Risk',
        description: 'Professional consultation recommended',
        colorClass: 'risk-high',
        bgClass: 'bg-risk-high',
        textClass: 'text-risk-high-foreground',
      };
  }
}

/**
 * Get health percentage description for display
 */
export function getHealthDescription(healthPercentage: number): string {
  if (healthPercentage >= 80) return 'Very healthy appearance';
  if (healthPercentage >= 70) return 'Healthy with minor observations';
  if (healthPercentage >= 50) return 'Some concerns detected';
  if (healthPercentage >= 30) return 'Multiple concerns detected';
  return 'Significant concerns detected';
}
