import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function exportToCsv<T extends Record<string, any>>(filename: string, data: T[]) {
  if (!data || data.length === 0) {
    console.warn("No data to export.");
    return;
  }

  const headers = Object.keys(data[0]);
  const csvRows = [];

  // Add header row
  csvRows.push(headers.join(','));

  // Add data rows
  for (const row of data) {
    const values = headers.map(header => {
      const escaped = ('' + row[header]).replace(/"/g, '""');
      return `"${escaped}"`;
    });
    csvRows.push(values.join(','));
  }

  const csvString = csvRows.join('\n');
  const blob = new Blob([csvString], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement('a');

  if (link.download !== undefined) { // Feature detection for download attribute
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', filename);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  } else {
    // Fallback for browsers that don't support download attribute
    alert('Browser Anda tidak mendukung unduhan otomatis. Silakan salin data berikut:\n\n' + csvString);
  }
}

export async function exportToPdf(elementId: string, filename: string) {
  if (typeof window === 'undefined') {
    console.warn('PDF export is only available in the browser environment.');
    return;
  }

  const element = document.getElementById(elementId);
  if (!element) {
    console.error(`Element with ID "${elementId}" not found for PDF export.`);
    return;
  }

  // Dynamically import html2pdf.js only when needed and in the browser
  const html2pdf = (await import('html2pdf.js')).default;

  const opt = {
    margin: [0.5, 0.5, 0.5, 0.5] as [number, number, number, number],
    filename: filename,
    image: { type: 'jpeg' as 'jpeg', quality: 0.98 },
    html2canvas: { 
      scale: 3,
      logging: false,
      dpi: 192, 
      letterRendering: true,
      useCORS: true,
    },
    jsPDF: { unit: 'in', format: 'letter', orientation: 'portrait' as 'portrait' }, // Penegasan tipe literal di sini
  };

  html2pdf().set(opt).from(element).save();
}