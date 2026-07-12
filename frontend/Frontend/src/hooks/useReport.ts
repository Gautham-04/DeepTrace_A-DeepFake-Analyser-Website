import { useState, useEffect, useCallback } from 'react';
import { reportApi }      from '@/api/reportApi';
import { downloadService } from '@/services/downloadService';
import type { Report } from '@/types/report';

interface UseReportReturn {
  report:    Report | null;
  loading:   boolean;
  error:     string | null;
  shareUrl:  string | null;
  generate:  (analysisId: string) => Promise<Report | null>;
  download:  () => Promise<void>;
  share:     () => Promise<string | null>;
  clearError: () => void;
}

export function useReport(reportId?: string): UseReportReturn {
  const [report,   setReport]   = useState<Report | null>(null);
  const [loading,  setLoading]  = useState(false);
  const [error,    setError]    = useState<string | null>(null);
  const [shareUrl, setShareUrl] = useState<string | null>(null);

  /* Fetch existing report by ID */
  useEffect(() => {
    if (!reportId) return;

    let cancelled = false;

    const fetch = async () => {
      setLoading(true);
      setError(null);

      try {
        const data = await reportApi.getById(reportId);
        if (!cancelled) {
          setReport(data);
          if (data.share_url) setShareUrl(data.share_url);
        }
      } catch (err) {
        if (!cancelled) {
          setError(
            err instanceof Error
              ? err.message
              : 'Failed to load report.'
          );
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    fetch();
    return () => { cancelled = true; };
  }, [reportId]);

  /* Generate report from analysisId */
  const generate = useCallback(
    async (analysisId: string): Promise<Report | null> => {
      setLoading(true);
      setError(null);

      try {
        const generated = await reportApi.generate(analysisId);
        setReport(generated);
        return generated;
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : 'Failed to generate report.'
        );
        return null;
      } finally {
        setLoading(false);
      }
    },
    []
  );

  /* Download PDF */
  const download = useCallback(async (): Promise<void> => {
    if (!report) return;

    setLoading(true);
    try {
      await downloadService.downloadReport(report.id, report.file_name);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Failed to download report.'
      );
    } finally {
      setLoading(false);
    }
  }, [report]);

  /* Generate share URL */
  const share = useCallback(async (): Promise<string | null> => {
    if (!report) return null;

    setLoading(true);
    try {
      const res = await reportApi.share(report.id);
      setShareUrl(res.share_url);
      return res.share_url;
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Failed to generate share link.'
      );
      return null;
    } finally {
      setLoading(false);
    }
  }, [report]);

  const clearError = useCallback(() => setError(null), []);

  return {
    report,
    loading,
    error,
    shareUrl,
    generate,
    download,
    share,
    clearError,
  };
}