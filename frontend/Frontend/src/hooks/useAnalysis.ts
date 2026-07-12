import { useContext } from 'react';
import { AnalysisContext } from '../context/AnalysisContext';

export const useAnalysis = () => {
  const ctx = useContext(AnalysisContext);
  if (!ctx) throw new Error('useAnalysis must be used within AnalysisContext');
  return ctx;
};
