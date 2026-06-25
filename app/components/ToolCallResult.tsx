'use client';

import { cn } from '@/lib/utils';
import { getToolName } from 'ai';
import {
  AlertCircle,
  Check,
  ChevronRight,
  Copy,
  Database,
  Download,
  LayoutList,
  Search,
} from 'lucide-react';
import { useState } from 'react';

type ToolResult = {
  success?: boolean;
  count?: number;
  rows?: Record<string, unknown>[];
  schema?: unknown[];
  error?: string;
};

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

export function ToolCallResult({ toolPart }: { toolPart: any }) {
  const [expanded, setExpanded] = useState(false);
  const [copied, setCopied] = useState(false);

  const toolName = getToolName(toolPart);
  const isPending =
    toolPart.state === 'input-streaming' ||
    toolPart.state === 'input-available' ||
    toolPart.state === 'approval-requested' ||
    toolPart.state === 'approval-responded';

  const result: ToolResult | undefined =
    toolPart.state === 'output-available'
      ? (toolPart.output as ToolResult)
      : toolPart.state === 'output-error'
        ? { success: false, error: toolPart.errorText }
        : undefined;

  const isSchemaTool = toolName === 'getDatabaseSchema';
  const isQueryTool = toolName === 'queryDatabase';
  const sqlQuery = toolPart.input?.query as string | undefined;

  let Icon = Database;
  let label = 'Working...';
  let color = 'text-secondary';
  let bg = 'bg-secondary-muted';
  let accentBorder = 'border-secondary/20';

  if (isSchemaTool) {
    Icon = LayoutList;
    label = isPending ? 'Fetching schema...' : 'Schema analyzed';
    color = 'text-secondary';
    bg = 'bg-secondary-muted';
    accentBorder = 'border-secondary/30';
  } else if (isQueryTool) {
    Icon = Search;
    label = isPending ? 'Running SQL...' : 'Query executed';
    color = 'text-primary';
    bg = 'bg-primary-muted';
    accentBorder = 'border-primary/30';
  }

  const handleCopySql = async () => {
    if (!sqlQuery) return;
    await navigator.clipboard.writeText(sqlQuery);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleExportCsv = () => {
    if (!result?.rows?.length) return;
    const csv = rowsToCsv(result.rows);
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'query-results.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div
      className={cn(
        'my-4 overflow-hidden rounded-2xl border bg-slate-900/40 shadow-xl transition-all duration-300',
        accentBorder,
        !isPending && 'hover:border-primary/40 hover:shadow-2xl'
      )}
    >
      <button
        onClick={() => !isPending && setExpanded(!expanded)}
        className={cn(
          'flex w-full items-center justify-between p-4.5 text-left transition-colors',
          bg,
          !isPending && 'cursor-pointer hover:bg-slate-900/50'
        )}
      >
        <div className="flex items-center gap-3.5">
          <div
            className={cn(
              'flex h-10 w-10 items-center justify-center rounded-2xl border border-slate-700/50 bg-slate-900/70 shadow-lg',
              color
            )}
          >
            {isPending ? (
              <span className="relative flex h-3.5 w-3.5">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-current opacity-75" />
                <span className="relative inline-flex h-3.5 w-3.5 rounded-full bg-current" />
              </span>
            ) : (
              <Icon className="h-5 w-5" />
            )}
          </div>
          <div>
            <p className={cn('text-sm font-bold uppercase tracking-wider', color)}>{label}</p>
            {!isPending && result && (
              <p className="mt-0.5 text-xs font-medium text-slate-400">
                {isQueryTool && result.success && `${result.count} row${result.count !== 1 ? 's' : ''} returned`}
                {isSchemaTool && result.success && `${result.schema?.length || 0} tables found`}
                {!result.success && <span className="text-red-400 font-bold uppercase tracking-wide">Failed</span>}
              </p>
            )}
          </div>
        </div>

        {!isPending && (
          <ChevronRight
            className={cn(
              'h-5 w-5 text-slate-400 transition-transform duration-300',
              expanded && 'rotate-90 text-primary'
            )}
          />
        )}
      </button>

      {expanded && !isPending && result && (
        <div className="border-t border-slate-700/40 bg-slate-900/60 p-5 space-y-5">
          {isQueryTool && sqlQuery && (
            <div className="relative">
              <div className="mb-3 flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-widest text-slate-400">
                  SQL Query
                </span>
                <div className="flex items-center gap-2.5">
                  <button
                    onClick={handleCopySql}
                    className="flex items-center gap-2 rounded-xl border border-slate-700/50 bg-slate-900/70 px-3.5 py-2 text-xs text-slate-300 font-semibold tracking-wide transition-all hover:border-primary/40 hover:text-white hover:bg-slate-900 cursor-pointer"
                  >
                    {copied ? (
                      <Check className="h-3.5 w-3.5 text-emerald-400" />
                    ) : (
                      <Copy className="h-3.5 w-3.5" />
                    )}
                    Copy
                  </button>
                  {result.rows && result.rows.length > 0 && (
                    <button
                      onClick={handleExportCsv}
                      className="flex items-center gap-2 rounded-xl border border-slate-700/50 bg-slate-900/70 px-3.5 py-2 text-xs text-slate-300 font-semibold tracking-wide transition-all hover:border-primary/40 hover:text-white hover:bg-slate-900 cursor-pointer"
                    >
                      <Download className="h-3.5 w-3.5" />
                      Export CSV
                    </button>
                  )}
                </div>
              </div>
              <pre className="overflow-x-auto rounded-2xl border border-slate-700/50 bg-slate-950/70 p-5 font-mono text-sm leading-relaxed text-primary shadow-inner">
                {sqlQuery}
              </pre>
            </div>
          )}

          {result.success ? (
            <div className="text-base text-slate-200">
              {isQueryTool && Array.isArray(result.rows) && result.rows.length > 0 ? (
                <div className="rounded-2xl border border-primary/20 bg-primary-muted p-5 text-center">
                  <p className="text-sm font-semibold text-slate-300">
                    Query output loaded into workspace dashboard.
                  </p>
                  <p className="text-xs text-primary font-bold uppercase tracking-widest mt-2.5 animate-pulse shadow-[0_0_10px_rgba(124,58,237,0.3)]">
                    See Right Spreadsheet Panel
                  </p>
                </div>
              ) : (
                <pre className="max-h-60 overflow-auto rounded-2xl bg-slate-950/70 p-5 font-mono text-xs text-slate-400 leading-normal border border-slate-700/50">
                  {JSON.stringify(result, null, 2)}
                </pre>
              )}
            </div>
          ) : (
            <div className="flex items-start gap-3 rounded-2xl border border-red-500/20 bg-red-500/5 p-5 text-sm text-red-400 leading-relaxed">
              <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-red-500" />
              <div>
                <p className="font-bold uppercase tracking-wider text-red-300">Query Exception</p>
                <p className="mt-1.5 text-red-400/80">{result.error || 'An unknown database error occurred'}</p>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
