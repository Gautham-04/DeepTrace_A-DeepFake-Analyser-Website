import { reportApi } from '../api/reportApi';
import { downloadBlob, downloadFromUrl } from '../utils/downloadUtils';
import { formatDateTime } from '../utils/formatDate';

export const downloadService = {
  downloadReport: async (reportId: string, fileName: string): Promise<void> => {
    const blob = await reportApi.downloadPDF(reportId);
    const timestamp = formatDateTime(new Date().toISOString()).replace(/[/:, ]/g, '_');
    downloadBlob(blob, `DeepTrace_Report_${fileName}_${timestamp}.pdf`);
  },

  downloadFromUrl: (url: string, fileName: string): void => {
    downloadFromUrl(url, fileName);
  },
};