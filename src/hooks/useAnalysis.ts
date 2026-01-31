import { useState, useCallback } from 'react';
import type { Scan, AnalysisPipeline, FootImage } from '@/types';
import { runAnalysisPipeline, createAnalysisPipeline } from '@/services/analysisService';

export function useAnalysis() {
  const [pipeline, setPipeline] = useState<AnalysisPipeline>(createAnalysisPipeline());
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  const analyze = useCallback(async (
    leftFoot: FootImage | undefined,
    rightFoot: FootImage | undefined
  ) => {
    setIsAnalyzing(true);
    setPipeline(createAnalysisPipeline());

    try {
      const result = await runAnalysisPipeline(leftFoot, rightFoot, (p) => {
        setPipeline({ ...p });
      });
      return result;
    } finally {
      setIsAnalyzing(false);
    }
  }, []);

  const reset = useCallback(() => {
    setPipeline(createAnalysisPipeline());
    setIsAnalyzing(false);
  }, []);

  const progress = pipeline.steps.length > 0
    ? (pipeline.currentStep / pipeline.steps.length) * 100 +
      (pipeline.steps[pipeline.currentStep]?.progress || 0) / pipeline.steps.length
    : 0;

  return {
    pipeline,
    isAnalyzing,
    progress,
    analyze,
    reset,
  };
}
