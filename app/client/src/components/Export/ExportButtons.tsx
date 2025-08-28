import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';
import Papa from 'papaparse';
import JSZip from 'jszip';

type ExportData = {
  ga4: {
    series: any[];
    pages: any[];
    events: any[];
  };
  gsc: {
    series: any[];
    queries: any[];
    pages: any[];
  };
};

export default function ExportButtons({ dashboardSelector, exportData, filenameBase }: { dashboardSelector: string; exportData: ExportData; filenameBase: string }) {
  async function exportPdf() {
    const el = document.querySelector(dashboardSelector) as HTMLElement | null;
    if (!el) return;
    const canvas = await html2canvas(el, { scale: 2 });
    const imgData = canvas.toDataURL('image/png');
    const pdf = new jsPDF('p', 'pt', 'a4');
    const pageWidth = pdf.internal.pageSize.getWidth();
    const pageHeight = pdf.internal.pageSize.getHeight();

    const ratio = Math.min(pageWidth / canvas.width, pageHeight / canvas.height);
    const w = canvas.width * ratio;
    const h = canvas.height * ratio;
    const x = (pageWidth - w) / 2;
    const y = 20;
    pdf.addImage(imgData, 'PNG', x, y, w, h);
    pdf.save(`${filenameBase}.pdf`);
  }

  async function exportCsvZip() {
    const zip = new JSZip();
    zip.file('ga4_series.csv', Papa.unparse(exportData.ga4.series));
    zip.file('ga4_top_pages.csv', Papa.unparse(exportData.ga4.pages));
    zip.file('ga4_top_events.csv', Papa.unparse(exportData.ga4.events));
    zip.file('gsc_series.csv', Papa.unparse(exportData.gsc.series));
    zip.file('gsc_top_queries.csv', Papa.unparse(exportData.gsc.queries));
    zip.file('gsc_top_pages.csv', Papa.unparse(exportData.gsc.pages));
    const blob = await zip.generateAsync({ type: 'blob' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `${filenameBase}.zip`;
    a.click();
  }

  return (
    <div className="flex gap-2">
      <button className="px-3 py-1.5 text-sm bg-blue-600 text-white rounded" onClick={exportPdf}>Export PDF</button>
      <button className="px-3 py-1.5 text-sm bg-gray-200 dark:bg-gray-800 rounded" onClick={exportCsvZip}>Export CSV (zip)</button>
    </div>
  );
}

