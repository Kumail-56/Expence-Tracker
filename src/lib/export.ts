import type { Transaction } from '../types';
import { formatCurrency } from './format';

export function exportTransactionsCSV(transactions: Transaction[], _currency = 'USD') {
  const headers = ['Date', 'Type', 'Category', 'Description', 'Amount', 'Note'];
  const rows = transactions.map((t) => [
    t.date,
    t.type,
    t.category?.name ?? 'Uncategorized',
    t.description,
    t.amount.toFixed(2),
    t.note ?? '',
  ]);
  const csv = [headers, ...rows]
    .map((row) => row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(','))
    .join('\n');
  downloadFile(csv, `transactions-${new Date().toISOString().slice(0, 10)}.csv`, 'text/csv');
}

export function exportReportPDF(
  title: string,
  summary: Array<{ label: string; value: number }>,
  currency = 'USD'
) {
  // Lightweight printable HTML report — opens print dialog, user can "Save as PDF"
  const win = window.open('', '_blank');
  if (!win) return;
  const rows = summary
    .map(
      (s) =>
        `<tr><td style="padding:10px 16px;border-bottom:1px solid #eee">${s.label}</td>` +
        `<td style="padding:10px 16px;border-bottom:1px solid #eee;text-align:right;font-variant-numeric:tabular-nums">${formatCurrency(
          s.value,
          currency
        )}</td></tr>`
    )
    .join('');
  win.document.write(`<!doctype html><html><head><title>${title}</title>
  <style>
    body{font-family:Inter,system-ui,sans-serif;padding:48px;color:#0f172a;max-width:680px;margin:0 auto}
    h1{font-size:24px;margin:0 0 4px}
    .sub{color:#64748b;font-size:14px;margin-bottom:32px}
    table{width:100%;border-collapse:collapse;font-size:14px}
    th{text-align:left;padding:10px 16px;border-bottom:2px solid #0f172a;color:#64748b;font-weight:600;font-size:12px;text-transform:uppercase;letter-spacing:0.05em}
    .brand{display:flex;align-items:center;gap:10px;margin-bottom:24px}
    .dot{width:32px;height:32px;border-radius:8px;background:#10b981;display:flex;align-items:center;justify-content:center;color:#fff;font-weight:800}
  </style></head><body>
  <div class="brand"><div class="dot">F</div><div style="font-weight:700;font-size:18px">FinTrack</div></div>
  <h1>${title}</h1>
  <div class="sub">Generated ${new Date().toLocaleString()}</div>
  <table><thead><tr><th>Metric</th><th style="text-align:right">Value</th></tr></thead><tbody>${rows}</tbody></table>
  <script>setTimeout(()=>window.print(),300)</script>
  </body></html>`);
  win.document.close();
}

function downloadFile(content: string, filename: string, type: string) {
  const blob = new Blob([content], { type });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}
