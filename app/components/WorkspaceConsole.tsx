'use client';

import { Check, Copy, History, Play, Terminal } from 'lucide-react';
import { useState } from 'react';

type QueryLog = {
  query: string;
  success: boolean;
  count?: number;
  error?: string;
  timestamp: string;
};

interface WorkspaceConsoleProps {
  logs: QueryLog[];
  onLoadQuery: (query: string) => void;
}

export function WorkspaceConsole({ logs, onLoadQuery }: WorkspaceConsoleProps) {
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);

  const handleCopy = async (query: string, index: number) => {
    await navigator.clipboard.writeText(query);
    setCopiedIndex(index);
    setTimeout(() => setCopiedIndex(null), 2000);
  };

  return (
    <div className="flex flex-1 flex-col overflow-hidden h-full bg-slate-900/30">
      {/* Activity Header */}
      <div className="flex items-center justify-between border-b border-primary/10 bg-slate-900/60 px-6 py-4">
        <div className="flex items-center gap-3 text-slate-400">
          <Terminal className="h-5 w-5 text-primary" />
          <span className="text-xs font-mono font-bold uppercase tracking-widest gradient-text">Activity Logs</span>
        </div>
        <div className="flex items-center gap-2 rounded-xl border border-primary/30 bg-primary-muted px-4 py-2 font-mono text-xs text-primary font-bold">
          <History className="h-3.5 w-3.5 text-primary" />
          <span>{logs.length} executed</span>
        </div>
      </div>

      {/* Main Console Feed */}
      <div className="flex-1 overflow-y-auto p-4 space-y-3.5 bg-slate-900/30">
        {logs.length === 0 ? (
          <div className="flex h-full flex-col items-center justify-center py-16 text-center">
            <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl border border-slate-700/50 bg-slate-900/70 text-slate-400">
              <Terminal className="h-6 w-6" />
            </div>
            <p className="text-xs font-bold text-slate-200 uppercase tracking-widest">No Activity Logged</p>
            <p className="max-w-xs text-sm text-slate-400 mt-2 leading-relaxed font-sans">
              Executed queries from your AI investigations will log here.
            </p>
          </div>
        ) : (
          logs.map((log, index) => (
            <div
              key={index}
              className={`overflow-hidden rounded-2xl border transition-all duration-300 glass-card ${
                log.success ? 'border-slate-700/50' : 'border-red-500/30 bg-red-500/5'
              }`}
            >
              {/* Header log status bar */}
              <div className="flex items-center justify-between gap-3 border-b border-slate-700/40 px-5 py-3 bg-slate-900/70">
                <div className="flex items-center gap-3 text-xs font-mono font-bold">
                  <span className="text-slate-400">{log.timestamp}</span>
                  <span className="text-slate-700">•</span>
                  {log.success ? (
                    <span className="text-emerald-400 uppercase tracking-widest text-[10px] bg-emerald-500/10 px-2.5 py-1 rounded-full border border-emerald-500/30">
                      Success
                    </span>
                  ) : (
                    <span className="text-red-400 uppercase tracking-widest text-[10px] bg-red-500/10 px-2.5 py-1 rounded-full border border-red-500/30">
                      Exception
                    </span>
                  )}
                  {log.count !== undefined && (
                    <>
                      <span className="text-slate-700">•</span>
                      <span className="text-slate-300 font-normal">{log.count} rows</span>
                    </>
                  )}
                </div>

                <div className="flex items-center gap-2.5">
                  <button
                    onClick={() => handleCopy(log.query, index)}
                    className="flex items-center gap-2 rounded-xl border border-slate-700/50 bg-slate-900/70 px-3.5 py-2 text-xs font-mono font-bold text-slate-300 hover:text-white hover:bg-slate-900 hover:border-primary/40 cursor-pointer transition-all"
                    title="Copy query code"
                  >
                    {copiedIndex === index ? (
                      <>
                        <Check className="h-3.5 w-3.5 text-emerald-400" />
                        <span>Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5" />
                        <span>Copy</span>
                      </>
                    )}
                  </button>
                  <button
                    onClick={() => onLoadQuery(log.query)}
                    className="flex items-center gap-2 rounded-xl border border-primary/40 bg-primary-muted px-3.5 py-2 text-xs font-mono font-bold text-primary hover:text-white hover:bg-primary hover:shadow-lg hover:shadow-primary/20 cursor-pointer transition-all"
                    title="Load into capsule editor"
                  >
                    <Play className="h-3.5 w-3.5" />
                    <span>Run</span>
                  </button>
                </div>
              </div>

              {/* Code display */}
              <div className="p-5 bg-slate-950/60 font-mono text-xs leading-relaxed text-slate-100 overflow-x-auto select-text">
                <pre>{log.query}</pre>
              </div>

              {/* Exception details */}
              {!log.success && log.error && (
                <div className="border-t border-slate-700/40 bg-red-500/5 px-5 py-3.5 text-xs font-mono text-red-400 leading-relaxed select-text">
                  <span className="font-bold uppercase tracking-wider block mb-1.5 text-red-300">Exception trace:</span>
                  {log.error}
                </div>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
}
