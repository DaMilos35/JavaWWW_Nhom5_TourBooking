/**
 * Shared CSV export helper for Vietnamese Excel compatibility (UTF-8 BOM + CRLF + clean formatting).
 */

const SAFE_SIGNED_NUMBER_RE = /^-[0-9][0-9.,]*\s*%?$/;

export const escapeCsvCell = (value) => {
  if (value === null || value === undefined) return '';
  let str = String(value).replace(/\r\n|\r|\n/g, ' ').trim();
  if (!str) return '';

  // Prevent spreadsheet formula injection while keeping valid negative numbers/percentages intact.
  if (/^[=+@]/.test(str) || (str.startsWith('-') && !SAFE_SIGNED_NUMBER_RE.test(str))) {
    str = "'" + str;
  }

  if (/[",;\t]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
};

export const formatCsvMoney = (amount) => {
  const num = Math.round(Number(amount || 0));
  return Number.isFinite(num) ? num.toLocaleString('vi-VN') : '0';
};

export const formatCsvDate = (input) => {
  if (!input) return '—';
  const raw = String(input).trim();
  const isoDateMatch = raw.match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (isoDateMatch && raw.length === 10) {
    return `${isoDateMatch[3]}/${isoDateMatch[2]}/${isoDateMatch[1]}`;
  }
  const d = new Date(raw);
  if (Number.isNaN(d.getTime())) return raw;
  return d.toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit', year: 'numeric' });
};

export const formatCsvDateTime = (input) => {
  if (!input) return '—';
  const d = new Date(input);
  if (Number.isNaN(d.getTime())) return String(input);
  return d.toLocaleString('vi-VN', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
};

export const downloadCsv = ({ filename, headers, rows, summaryRow = null }) => {
  const lines = [
    headers.map(escapeCsvCell).join(','),
    ...rows.map((row) => row.map(escapeCsvCell).join(',')),
  ];
  if (Array.isArray(summaryRow) && summaryRow.length > 0) {
    lines.push(summaryRow.map(escapeCsvCell).join(','));
  }

  const csvContent = '\uFEFF' + lines.join('\r\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
};

