'use client';

import { cn } from '@/lib/utils';
import { motion } from 'framer-motion';
import {
  BarChart3,
  ChevronDown,
  ChevronRight,
  Database,
  Loader2,
  PanelLeftClose,
  PanelLeftOpen,
  RefreshCw,
  Table2,
} from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';

type SchemaTable = {
  name: string;
  definition: string;
};

function parseColumns(definition: string): string[] {
  const match = definition.match(/\(([\s\S]+)\)/);
  if (!match) return [];

  return match[1]
    .split(',')
    .map((col) => col.trim().split(/\s+/)[0].replace(/[`"']/g, ''))
    .filter((col) => col && !col.startsWith('FOREIGN') && !col.startsWith('PRIMARY'));
}

interface SchemaSidebarProps {
  open?: boolean;
  onToggle?: () => void;
  inline?: boolean;
  activeQuery?: string;
}

export function SchemaSidebar({ open = true, onToggle, inline = false, activeQuery }: SchemaSidebarProps) {
  const [tables, setTables] = useState<SchemaTable[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [expanded, setExpanded] = useState<Record<string, boolean>>({});
  const [copiedTable, setCopiedTable] = useState<string | null>(null);

  const fetchSchema = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/schema');
      const data = await res.json();
      if (!data.ok) throw new Error(data.error || 'Failed to load schema');
      setTables(data.tables);
      setExpanded(Object.fromEntries(data.tables.map((t: SchemaTable) => [t.name, true])));
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to load schema');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchSchema();
  }, [fetchSchema]);

  if (!open && !inline) {
    return (
      <button
        onClick={onToggle}
        className="fixed left-6 top-28 z-50 flex h-12 w-12 items-center justify-center rounded-2xl border border-primary/30 bg-slate-900/80 text-slate-400 hover:text-primary cursor-pointer transition-all"
        title="Show database schema"
      >
        <PanelLeftOpen className="h-6 w-6" />
      </button>
    );
  }

  const content = (
    <div className="flex h-full w-full flex-col bg-slate-900/60">
      <div className="flex items-center justify-between border-b border-primary/10 px-5 py-5 bg-slate-900/50">
        <div className="flex items-center gap-3">
          <Database className="h-5 w-5 text-primary" />
          <div>
            <p className="text-base font-bold font-display text-slate-100">Data Schema</p>
            <p className="text-xs text-slate-400">Your database structure</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={fetchSchema}
            disabled={loading}
            className="rounded-lg p-2 text-slate-400 hover:bg-slate-800/50 hover:text-primary transition-all cursor-pointer"
            title="Refresh schema"
          >
            <RefreshCw className={cn('h-4 w-4', loading && 'animate-spin')} />
          </button>
          {!inline && onToggle && (
            <button
              onClick={onToggle}
              className="rounded-lg p-2 text-slate-400 hover:bg-slate-800/50 hover:text-primary transition-all cursor-pointer"
              title="Hide schema"
            >
              <PanelLeftClose className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-3 select-none">
        {loading && (
          <div className="flex flex-col items-center justify-center gap-4 py-20 text-sm text-slate-400">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
            <span className="font-medium">Loading schema...</span>
          </div>
        )}

        {error && (
          <div className="rounded-2xl border border-red-500/20 bg-red-500/10 p-5 text-sm text-red-400">
            {error}
          </div>
        )}

        {!loading && !error && tables.map((table) => {
          const columns = parseColumns(table.definition);
          const isExpanded = expanded[table.name];

          // Substring regex match to see if table is mentioned in activeQuery
          const isTableActive = activeQuery
            ? new RegExp(`\\b${table.name}\\b`, 'i').test(activeQuery)
            : false;

          return (
            <div
              key={table.name}
              className={cn(
                'overflow-hidden rounded-xl border transition-all duration-300',
                isTableActive
                  ? 'border-primary/40 bg-primary/10 shadow-lg shadow-primary/10'
                  : 'border-slate-700/50 bg-slate-900/40'
              )}
            >
              <button
                onClick={() => setExpanded((prev) => ({ ...prev, [table.name]: !prev[table.name] }))}
                className="flex w-full items-center gap-3 px-4 py-3 text-left hover:bg-slate-800/30 cursor-pointer transition-all"
              >
                <Table2 className={cn('h-4 w-4 shrink-0', isTableActive ? 'text-primary' : 'text-slate-400')} />
                <span className="flex-1 truncate text-sm font-bold tracking-tight text-slate-100 font-display">
                  {table.name}
                </span>
                
                {isTableActive && (
                  <span className="rounded-full bg-primary/20 border border-primary/40 px-2.5 py-0.5 text-[9px] font-bold text-primary uppercase tracking-widest">
                    Active
                  </span>
                )}
                
                <span className="text-xs text-slate-400 font-mono">
                  ({columns.length})
                </span>
                {isExpanded ? (
                  <ChevronDown className="h-4 w-4 text-slate-400" />
                ) : (
                  <ChevronRight className="h-4 w-4 text-slate-400" />
                )}
              </button>

              {isExpanded && (
                <div className="border-t border-slate-700/40 bg-slate-900/50 px-4 py-3 space-y-2">
                  <div className="flex items-center justify-between mb-2 border-b border-slate-700/40 pb-2">
                    <span className="text-xs font-bold uppercase tracking-widest text-slate-400">Columns</span>
                    <button
                      onClick={async (e) => {
                        e.stopPropagation();
                        await navigator.clipboard.writeText(table.definition);
                        setCopiedTable(table.name);
                        setTimeout(() => setCopiedTable(null), 2000);
                      }}
                      className="text-xs font-bold uppercase tracking-widest text-slate-400 hover:text-primary bg-slate-800/50 border border-slate-700/50 rounded-lg px-2.5 py-1 cursor-pointer transition-all"
                    >
                      {copiedTable === table.name ? 'Copied!' : 'Copy DDL'}
                    </button>
                  </div>
                  {columns.map((col) => (
                    <div
                      key={col}
                      className="flex items-center justify-between py-1 text-xs text-slate-400 hover:text-slate-200 transition-all"
                    >
                      <div className="flex items-center gap-2">
                        <span className="text-slate-600">•</span>
                        <span className="font-mono">{col}</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </div>

      <div className="border-t border-primary/10 p-4 bg-slate-900/50 text-center">
        <p className="text-xs font-bold uppercase tracking-widest text-slate-400 whitespace-nowrap truncate">
          Read-Only Access
        </p>
      </div>
    </div>
  );

  if (inline) {
    return content;
  }

  return (
    <motion.aside
      initial={{ x: -20, opacity: 0 }}
      animate={{ x: 0, opacity: 1 }}
      className="flex h-full w-80 shrink-0 flex-col border-r border-primary/10"
    >
      {content}
    </motion.aside>
  );
}
