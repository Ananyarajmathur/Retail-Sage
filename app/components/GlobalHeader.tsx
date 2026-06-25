'use client';

import { cn } from '@/lib/utils';
import { 
  MessageSquarePlus, 
  Layout, 
  Database,
  Table,
  Sparkles,
  CheckCircle2
} from 'lucide-react';
import { useEffect, useState } from 'react';
import type { ChatStatus } from 'ai';

interface GlobalHeaderProps {
  messageCount: number;
  status: ChatStatus;
  onNewChat: () => void;
  canNewChat: boolean;
  selectedModel: string;
  onModelChange: (model: string) => void;
  desktopFocus: 'split' | 'chat-focus' | 'workspace-focus';
  onFocusChange: (focus: 'split' | 'chat-focus' | 'workspace-focus') => void;
  activeTab: 'schema' | 'explorer';
  onTabChange: (tab: 'schema' | 'explorer') => void;
  hasResults: boolean;
}

export function GlobalHeader({
  messageCount,
  status,
  onNewChat,
  canNewChat,
  selectedModel,
  onModelChange,
  desktopFocus,
  onFocusChange,
  activeTab,
  onTabChange,
  hasResults,
}: GlobalHeaderProps) {
  const [dbStatus, setDbStatus] = useState<'checking' | 'online' | 'offline'>('checking');

  useEffect(() => {
    let cancelled = false;

    async function checkHealth() {
      try {
        const res = await fetch('/api/db-health');
        if (!cancelled) setDbStatus(res.ok ? 'online' : 'offline');
      } catch {
        if (!cancelled) setDbStatus('offline');
      }
    }

    checkHealth();
    const interval = setInterval(checkHealth, 30000);
    return () => {
      cancelled = true;
      clearInterval(interval);
    };
  }, []);

  return (
    <header className="relative z-50 h-20 w-full border-b border-primary/10 bg-gradient-to-r from-[#0F0F1A]/90 via-[#121220]/85 to-[#0F0F1A]/90 backdrop-blur-xl px-8">
      <div className="flex h-full items-center justify-between">
        {/* Left Section: Brand */}
        <div className="flex items-center gap-6">
          <div className="flex items-center gap-4">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-primary to-accent shadow-lg shadow-primary/30 animate-pulse-glow">
              <Sparkles className="h-7 w-7 text-white" />
            </div>
            <div>
              <h1 className="text-2xl font-extrabold font-display gradient-text leading-tight">
                Retail Sage
              </h1>
              <p className="text-sm text-slate-400">AI-Powered Retail Intelligence</p>
            </div>
          </div>
          
          <div className="h-10 w-px bg-gradient-to-b from-transparent via-primary/30 to-transparent" />

          {/* DB Status */}
          <div className={cn(
            "flex items-center gap-3 rounded-2xl px-5 py-2.5 text-sm font-semibold transition-all",
            dbStatus === 'online' 
              ? "bg-gradient-to-r from-emerald-500/10 to-cyan-500/10 text-emerald-400 border border-emerald-500/30"
              : "bg-slate-900/50 text-slate-400 border border-slate-700/50"
          )}>
            {dbStatus === 'online' ? (
              <CheckCircle2 className="h-5 w-5" />
            ) : (
              <Database className="h-5 w-5 animate-pulse" />
            )}
            <span>
              {dbStatus === 'online' ? 'Database Connected' : 'Connecting...'}
            </span>
          </div>
        </div>

        {/* Center Section: Navigation Tabs */}
        <div className="hidden lg:flex items-center gap-3 bg-slate-900/50 p-2 rounded-2xl border border-slate-700/50">
          {[
            { id: 'schema', label: 'Data Schema', icon: Database },
            { id: 'explorer', label: 'Results', icon: Table },
          ].map((tab) => {
            const isActive = activeTab === tab.id;
            const TabIcon = tab.icon;

            return (
              <button
                key={tab.id}
                onClick={() => onTabChange(tab.id as 'schema' | 'explorer')}
                className={cn(
                  'flex items-center gap-2.5 px-5 py-2.5 rounded-xl text-sm font-semibold transition-all cursor-pointer',
                  isActive
                    ? 'bg-gradient-to-r from-primary/30 to-secondary/30 text-white border border-primary/40 shadow-lg shadow-primary/20'
                    : 'text-slate-400 hover:text-white hover:bg-slate-800/50'
                )}
              >
                <TabIcon className="h-5 w-5" />
                <span>{tab.label}</span>
                {tab.id === 'explorer' && hasResults && (
                  <span className="h-3 w-3 rounded-full bg-gradient-to-r from-primary to-accent animate-pulse shadow-[0_0_12px_rgba(124,58,237,0.5)]" />
                )}
              </button>
            );
          })}
        </div>

        {/* Right Section */}
        <div className="flex items-center gap-5">
          {/* Model Selector */}
          <div className="hidden md:flex items-center gap-3">
            <span className="text-sm text-slate-400 font-medium">Model:</span>
            <select
              value={selectedModel}
              onChange={(e) => onModelChange(e.target.value)}
              className="bg-slate-900/60 text-slate-100 text-sm font-medium px-4 py-2.5 rounded-xl border border-slate-700/50 focus:outline-none focus:border-primary/40 cursor-pointer transition-all"
            >
              <option value="gemini-2.5-flash" className="bg-slate-900">Gemini</option>
              <option value="qwen/qwen3-32b" className="bg-slate-900">Qwen</option>
              <option value="openai/gpt-oss-120b" className="bg-slate-900">GPT-OSS</option>
            </select>
          </div>

          {/* Layout Selectors */}
          <div className="hidden lg:flex items-center gap-2 bg-slate-900/50 p-2 rounded-2xl border border-slate-700/50">
            {[
              { id: 'chat-focus', label: 'Chat Only', icon: MessageSquarePlus },
              { id: 'split', label: 'Split View', icon: Layout },
              { id: 'workspace-focus', label: 'Data Only', icon: Table },
            ].map((layout) => {
              const isActive = desktopFocus === layout.id;
              const LayoutIcon = layout.icon;

              return (
                <button
                  key={layout.id}
                  onClick={() => onFocusChange(layout.id as any)}
                  className={cn(
                    'flex h-11 w-11 items-center justify-center rounded-xl transition-all cursor-pointer',
                    isActive
                      ? 'bg-gradient-to-br from-primary to-secondary text-white shadow-lg shadow-primary/30'
                      : 'text-slate-400 hover:text-white hover:bg-slate-800/50'
                  )}
                  title={layout.label}
                >
                  <LayoutIcon className="h-5 w-5" />
                </button>
              );
            })}
          </div>

          {/* New Chat Button */}
          <button
            onClick={onNewChat}
            disabled={!canNewChat}
            className={cn(
              'flex items-center gap-2.5 rounded-2xl px-6 py-3 text-sm font-bold transition-all cursor-pointer',
              canNewChat
                ? 'primary-btn'
                : 'cursor-not-allowed bg-slate-800/50 text-slate-500 border border-slate-700/50'
            )}
            title="Start a new chat"
          >
            <MessageSquarePlus className="h-5 w-5" />
            <span>New Chat</span>
          </button>
        </div>
      </div>
    </header>
  );
}
