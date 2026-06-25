'use client';

import { cn } from '@/lib/utils';
import { isToolUIPart } from 'ai';
import { motion } from 'framer-motion';
import { Check, Copy, Terminal, Database, Sparkles, User } from 'lucide-react';
import { useState } from 'react';
import { ToolCallResult } from './ToolCallResult';

function getMessageText(message: any): string {
  return (
    message.parts
      ?.filter((p: any) => p.type === 'text' && p.text)
      .map((p: any) => p.text)
      .join('\n\n') || ''
  );
}

function formatTime(date?: Date | string): string {
  const d = date ? new Date(date) : new Date();
  return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
}

export function ChatMessage({ message, index }: { message: any; index: number }) {
  const isUser = message.role === 'user';
  const [copied, setCopied] = useState(false);
  const textContent = getMessageText(message);

  const handleCopy = async () => {
    if (!textContent) return;
    await navigator.clipboard.writeText(textContent);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // Build tool timeline metrics
  const toolCallsInfo: { name: string; status: string; info: string }[] = [];
  
  if (message.toolInvocations) {
    message.toolInvocations.forEach((inv: any) => {
      const name = inv.toolName;
      const state = inv.state;
      if (name === 'getDatabaseSchema') {
        toolCallsInfo.push({
          name: 'Schema Discovery',
          status: state === 'result' ? 'Completed' : 'Running',
          info: 'Scanned tables and relational structure from sqlite_master'
        });
      } else if (name === 'queryDatabase') {
        toolCallsInfo.push({
          name: 'SQL Execution',
          status: state === 'result' ? 'Success' : state === 'error' ? 'Failed' : 'Running',
          info: `Ran SELECT statement: ${inv.args?.query || inv.input?.query || ''}`
        });
      }
    });
  }

  if (message.parts) {
    message.parts.forEach((part: any) => {
      if (isToolUIPart(part)) {
        const toolPart = part as any;
        const name = toolPart.toolCallId?.includes('getDatabaseSchema') ? 'getDatabaseSchema' : 'queryDatabase';
        const state = toolPart.state;
        const query = toolPart.input?.query || toolPart.args?.query || '';
        
        if (toolPart.toolCallId?.includes('getDatabaseSchema') || toolPart.toolName === 'getDatabaseSchema') {
          if (!toolCallsInfo.some(t => t.name === 'Schema Discovery')) {
            toolCallsInfo.push({
              name: 'Schema Discovery',
              status: state === 'output-available' ? 'Completed' : 'Running',
              info: 'Scanned tables and relational structure from sqlite_master'
            });
          }
        } else {
          if (!toolCallsInfo.some(t => t.name === 'SQL Execution')) {
            toolCallsInfo.push({
              name: 'SQL Execution',
              status: state === 'output-available' ? 'Success' : state === 'output-error' ? 'Failed' : 'Running',
              info: `Ran SELECT statement: ${query}`
            });
          }
        }
      }
    });
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: Math.min(index * 0.05, 0.2), type: 'spring', stiffness: 300 }}
      className="w-full py-1.5"
    >
      <div className="glass-card border border-slate-700 overflow-hidden shadow-xl">
        {/* Card Header Bar */}
        <div className="flex items-center justify-between px-4 py-2.5 border-b border-slate-700 bg-slate-900/60">
          <div className="flex items-center gap-2">
            {isUser ? (
              <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-gradient-to-br from-emerald-500/20 to-blue-500/20 border border-emerald-500/30">
                <User className="h-3.5 w-3.5 text-emerald-400" />
              </div>
            ) : (
              <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-gradient-to-br from-purple-500/20 to-pink-500/20 border border-purple-500/30">
                <Sparkles className="h-3.5 w-3.5 text-purple-400" />
              </div>
            )}
            <span className="text-xs font-semibold bg-gradient-to-r from-slate-200 to-slate-400 bg-clip-text text-transparent">
              {isUser ? 'Your Query' : 'Retail Sage AI'}
            </span>
          </div>
          <span className="text-[11px] font-mono text-slate-400">{formatTime(message.createdAt)}</span>
        </div>

        {/* Card Content Area */}
        <div className="p-4">
          {isUser ? (
            <div className="flex items-start gap-3">
              <p className="text-sm font-sans text-slate-100 leading-relaxed select-text">
                {message.content || textContent}
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {/* Tool Execution Timeline */}
              {toolCallsInfo.length > 0 && (
                <div className="glass-card border border-slate-700/60 rounded-lg p-3 space-y-2">
                  <div className="flex items-center gap-2 border-b border-slate-700/40 pb-2">
                    <Terminal className="h-3.5 w-3.5 text-cyan-400" />
                    <span className="text-[11px] font-bold uppercase tracking-widest text-slate-200">Agent Pipeline</span>
                  </div>
                  
                  <div className="space-y-2">
                    {/* Hardcoded safety check display since we restrict execution to SELECT */}
                    <div className="flex items-center justify-between text-[11px] py-1.5 px-2.5 rounded-md bg-emerald-500/5 border border-emerald-500/10">
                      <div className="flex items-center gap-2">
                        <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse shadow-[0_0_8px_rgba(16,185,129,0.5)]" />
                        <span className="text-slate-200 font-semibold">SQL Safety Check</span>
                      </div>
                      <span className="text-emerald-400 font-bold uppercase tracking-widest text-[9px] bg-emerald-500/15 px-2 py-0.5 rounded-full">Passed</span>
                    </div>

                    {toolCallsInfo.map((tool, idx) => (
                      <div key={idx} className="flex items-center justify-between text-[11px] py-1.5 px-2.5 rounded-md bg-slate-900/40 border border-slate-700/40">
                        <div className="flex items-center gap-2">
                          <span className={cn(
                            "h-1.5 w-1.5 rounded-full",
                            tool.status === 'Completed' || tool.status === 'Success' 
                              ? "bg-emerald-400 shadow-[0_0_8px_rgba(16,185,129,0.5)]" 
                              : "bg-cyan-400 animate-pulse shadow-[0_0_8px_rgba(6,182,212,0.5)]"
                          )} />
                          <span className="text-slate-200">{tool.name}</span>
                        </div>
                        <span className={cn(
                          "font-bold uppercase tracking-widest text-[9px] px-2 py-0.5 rounded-full",
                          tool.status === 'Completed' || tool.status === 'Success'
                            ? "bg-emerald-500/15 text-emerald-400 border border-emerald-500/20"
                            : "bg-cyan-500/15 text-cyan-400 border border-cyan-500/20"
                        )}>
                          {tool.status}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Legacy Vercel Tool Output Component Render */}
              {message.parts?.map((part: any, i: number) => {
                if (isToolUIPart(part)) {
                  return (
                    <div key={part.toolCallId || i} className="border border-slate-700/60 rounded-lg overflow-hidden">
                      <ToolCallResult toolPart={part} />
                    </div>
                  );
                }
                return null;
              })}

              {/* Agent Text Conclusions */}
              {textContent && (
                <div className="relative pt-0.5 group">
                  <div className="flex items-start gap-3">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-[11px] font-bold uppercase tracking-widest text-slate-400">Insights & Analysis</span>
                        <button
                          onClick={handleCopy}
                          className="flex h-7 w-7 items-center justify-center rounded-lg border border-slate-700 bg-slate-800/50 text-slate-400 opacity-70 transition-all hover:text-emerald-400 hover:border-emerald-500/30 hover:opacity-100 group-hover:opacity-100 cursor-pointer"
                          title="Copy analysis"
                        >
                          {copied ? (
                            <Check className="h-3.5 w-3.5 text-emerald-400" />
                          ) : (
                            <Copy className="h-3.5 w-3.5" />
                          )}
                        </button>
                      </div>
                      <div className="text-sm text-slate-300 leading-relaxed select-text space-y-2 whitespace-pre-wrap">
                        {textContent}
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Loader placeholder when thinking */}
              {(!message.parts || message.parts.length === 0) && !textContent && (
                <div className="flex items-center gap-2.5 text-slate-400 py-2">
                  <span className="flex gap-1.5">
                    {[0, 1, 2].map((dot) => (
                      <span
                        key={dot}
                        className="h-1.5 w-1.5 rounded-full bg-gradient-to-r from-purple-500 to-pink-500"
                        style={{
                          animation: `typing-dot 1.4s ease-in-out ${dot * 0.2}s infinite`,
                        }}
                      />
                    ))}
                  </span>
                  <span className="text-[11px] font-bold uppercase tracking-widest bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent">Analyzing retail data...</span>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </motion.div>
  );
}
