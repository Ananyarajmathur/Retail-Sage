'use client';

import { Download, Table, FileJson, AlertCircle } from 'lucide-react';
import { useState } from 'react';

type QueryResult = {
  query: string;
  success: boolean;
  rows?: Record<string, unknown>[];
  count?: number;
  error?: string;
};

interface ResultSpreadsheetProps {
  result: QueryResult | null;
}

function rowsToCsv(rows: Record<string, unknown>[]): string {
  if (!rows.length) return '';
  const headers = Object.keys(rows[0]);
  const lines = [
    headers.join(','),
    ...rows.map((row) =>
      headers
        .map((h) => {
          const val = row[h];
          const str = val == null ? '' : String(val);
          return str.includes(',') || str.includes('"') ? `"${str.replace(/"/g, '""')}"` : str;
        })
        .join(',')
    ),
  ];
  return lines.join('\n');
}

export function ResultSpreadsheet({ result }: ResultSpreadsheetProps) {
  if (!result) {
    return (
      <div className="flex flex-1 flex-col items-center justify-center p-10 text-center h-full bg-slate-900/30">
        <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl border border-primary/30 bg-primary-muted text-primary animate-pulse-glow">
          <Table className="h-6 w-6" />
        </div>
        <p className="text-xs font-bold gradient-text uppercase tracking-widest">Spreadsheet Vacant</p>
        <p className="max-w-xs text-sm text-slate-400 mt-3 leading-relaxed font-sans">
          Execute a query in the prompt. Output rows will populate here as evidence.
        </p>
      </div>
    );
  }

  if (!result.success) {
    return (
      <div className="flex flex-1 flex-col items-center justify-center p-10 text-center h-full bg-slate-900/30">
        <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl border border-red-500/30 bg-red-500/10 text-red-400">
          <AlertCircle className="h-6 w-6" />
        </div>
        <p className="text-xs font-bold text-red-400 uppercase tracking-widest">Query Error</p>
        <p className="max-w-xs text-sm text-slate-400 mt-3 leading-relaxed font-sans">
          Syntax issue or table constraint failed. Check the execution logs for details.
        </p>
      </div>
    );
  }

  const rows = result.rows || [];
  if (rows.length === 0) {
    return (
      <div className="flex flex-1 flex-col items-center justify-center p-10 text-center h-full bg-slate-900/30">
        <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl border border-slate-700/50 bg-slate-900/70 text-slate-400">
          <Table className="h-6 w-6" />
        </div>
        <p className="text-xs font-bold text-slate-200 uppercase tracking-widest">Empty Set</p>
        <p className="max-w-xs text-sm text-slate-400 mt-3 leading-relaxed font-sans">
          Query completed successfully but returned 0 rows.
        </p>
      </div>
    );
  }

  const headers = Object.keys(rows[0]);

  const handleExportCsv = () => {
    const csv = rowsToCsv(rows);
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'query-results.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleExportJson = () => {
    const jsonStr = JSON.stringify(rows, null, 2);
    const blob = new Blob([jsonStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'query-results.json';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="flex flex-1 flex-col overflow-hidden h-full bg-slate-900/30">
      {/* Evidence Tools Bar */}
      <div className="flex items-center justify-between border-b border-primary/10 bg-slate-900/60 px-6 py-4">
        <div className="flex items-center gap-3">
          <Table className="h-5 w-5 text-primary" />
          <span className="text-xs font-mono font-bold uppercase tracking-widest gradient-text">
            Evidence Grid
          </span>
          <span className="rounded-xl border border-primary/30 bg-primary-muted px-3.5 py-1.5 text-xs font-mono text-primary font-bold">
            {rows.length} rows
          </span>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            onClick={handleExportCsv}
            className="flex items-center gap-2 rounded-xl border border-slate-700/50 bg-slate-900/70 px-4 py-2.5 text-xs font-mono font-bold text-slate-300 hover:text-white hover:bg-slate-900 hover:border-primary/40 cursor-pointer transition-all"
          >
            <Download className="h-3.5 w-3.5" />
            <span>CSV</span>
          </button>
          <button
            onClick={handleExportJson}
            className="flex items-center gap-2 rounded-xl border border-slate-700/50 bg-slate-900/70 px-4 py-2.5 text-xs font-mono font-bold text-slate-300 hover:text-white hover:bg-slate-900 hover:border-primary/40 cursor-pointer transition-all"
          >
            <FileJson className="h-3.5 w-3.5" />
            <span>JSON</span>
          </button>
        </div>
      </div>

      {/* Database Monospace Grid */}
      <div className="flex-1 overflow-auto">
        <table className="min-w-full divide-y divide-slate-700/50 text-xs font-mono text-slate-300">
          <thead className="bg-slate-950/40 sticky top-0 z-10">
            <tr>
              {headers.map((h) => (
                <th
                  key={h}
                  className="whitespace-nowrap px-6 py-3 text-left font-bold text-slate-100 border-b border-slate-700/50 bg-gradient-to-r from-primary-muted to-transparent"
                >
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-700/40 bg-slate-900/10">
            {rows.map((row, i) => (
              <tr key={i} className="hover:bg-primary-muted transition-colors">
                {headers.map((h) => (
                  <td key={h} className="whitespace-nowrap px-6 py-3 border-r border-slate-700/30 text-slate-200">
                    {row[h] == null ? (
                      <span className="text-slate-500 italic">NULL</span>
                    ) : (
                      String(row[h])
                    )}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
