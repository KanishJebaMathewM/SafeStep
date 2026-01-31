import { useState, useCallback, useEffect } from 'react';
import type { Scan } from '@/types';
import * as storage from '@/services/storageService';

export function useScans() {
  const [scans, setScans] = useState<Scan[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setScans(storage.getScans());
    setLoading(false);
  }, []);

  const addScan = useCallback((scan: Scan) => {
    storage.saveScan(scan);
    setScans(storage.getScans());
  }, []);

  const updateScan = useCallback((scan: Scan) => {
    storage.saveScan(scan);
    setScans(storage.getScans());
  }, []);

  const removeScan = useCallback((id: string) => {
    storage.deleteScan(id);
    setScans(storage.getScans());
  }, []);

  const clearAllScans = useCallback(() => {
    storage.deleteAllScans();
    setScans([]);
  }, []);

  const getScanById = useCallback((id: string) => {
    return storage.getScan(id);
  }, []);

  const lastScan = scans[0];

  return {
    scans,
    loading,
    lastScan,
    addScan,
    updateScan,
    removeScan,
    clearAllScans,
    getScanById,
  };
}
