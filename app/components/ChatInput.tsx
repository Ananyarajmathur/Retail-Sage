'use client';

import { cn } from '@/lib/utils';
import { ArrowDown, Loader2, Send, Square } from 'lucide-react';
import { FormEvent, KeyboardEvent, useEffect, useRef } from 'react';

interface ChatInputProps {
  input: string;
  setInput: (value: string) => void;
  onSubmit: (e: FormEvent<HTMLFormElement>) => void;
  isLoading: boolean;
  onStop?: () => void;
  showScrollButton?: boolean;
  onScrollToBottom?: () => void;
}

export function ChatInput({
  input,
  setInput,
  onSubmit,
  isLoading,
  onStop,
  showScrollButton,
  onScrollToBottom,
}: ChatInputProps) {
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = `${Math.min(el.scrollHeight, 200)}px`;
  }, [input]);

  const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      if (input.trim() && !isLoading) {
        e.currentTarget.form?.requestSubmit();
      }
    }
  };

  return (
    <div className="relative border-t border-primary/10 bg-slate-900/70 backdrop-blur-xl px-6 py-6">
      {showScrollButton && onScrollToBottom && (
        <button
          onClick={onScrollToBottom}
          className="absolute -top-5 left-1/2 z-50 flex h-10 w-10 -translate-x-1/2 items-center justify-center rounded-xl border border-primary/30 bg-slate-900/80 text-slate-400 hover:text-primary hover:border-primary/50 transition-all cursor-pointer shadow-lg"
          title="Scroll to bottom"
        >
          <ArrowDown className="h-5 w-5" />
        </button>
      )}

      <form onSubmit={onSubmit} className="mx-auto max-w-full">
        <div className="relative rounded-2xl border border-slate-700/50 bg-slate-900/80 focus-within:border-primary/40 focus-within:ring-2 focus-within:ring-primary/20 transition-all overflow-hidden">
          <textarea
            ref={textareaRef}
            rows={1}
            className="w-full resize-none bg-transparent px-5 py-4 pr-20 text-sm leading-relaxed text-slate-100 placeholder-slate-500 focus:outline-none font-sans"
            value={input}
            placeholder="Ask about your retail data... (e.g., show me top products by revenue)"
            onChange={(e) => setInput(e.currentTarget.value)}
            onKeyDown={handleKeyDown}
            disabled={isLoading}
          />

          <div className="absolute bottom-4 right-4 flex items-center gap-3">
            {isLoading && onStop ? (
              <button
                type="button"
                onClick={onStop}
                className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-red-500/30 bg-red-500/10 text-red-400 hover:bg-red-500/20 cursor-pointer transition-all"
                title="Stop executing"
              >
                <Square className="h-4 w-4 fill-current" />
              </button>
            ) : (
              <button
                type="submit"
                disabled={!input.trim() || isLoading}
                className={cn(
                  'inline-flex h-10 w-10 items-center justify-center rounded-xl transition-all cursor-pointer',
                  !input.trim() || isLoading
                    ? 'bg-slate-800/50 text-slate-500 border border-slate-700/50'
                    : 'primary-btn'
                )}
              >
                {isLoading ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Send className="h-4 w-4" />
                )}
              </button>
            )}
          </div>
        </div>

        <div className="mt-3 flex items-center justify-between text-[11px] text-slate-500 hidden sm:flex">
          <div className="flex items-center gap-3">
            <span>↵ Enter to send</span>
            <span className="text-slate-700">•</span>
            <span>⇧ Shift+Enter for new line</span>
          </div>
          <span className="text-gradient-text font-bold">Read-only mode</span>
        </div>
      </form>
    </div>
  );
}
