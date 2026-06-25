'use client';

import { useChat } from '@ai-sdk/react';
import { DefaultChatTransport, isToolUIPart, getToolName } from 'ai';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Background } from '@/app/components/Background';
import { GlobalHeader } from '@/app/components/GlobalHeader';
import { ChatInput } from '@/app/components/ChatInput';
import { ChatMessage } from '@/app/components/ChatMessage';
import { SchemaSidebar } from '@/app/components/SchemaSidebar';
import { WelcomeScreen } from '@/app/components/WelcomeScreen';
import { ResultSpreadsheet } from '@/app/components/ResultSpreadsheet';
import { WorkspaceConsole } from '@/app/components/WorkspaceConsole';
import { MessageSquare, Database, Table, Terminal } from 'lucide-react';
import { cn } from '@/lib/utils';

export default function Home() {
  const [input, setInput] = useState('');
  const [showScrollButton, setShowScrollButton] = useState(false);
  const [activeTab, setActiveTab] = useState<'schema' | 'explorer'>('schema');
  const [activeMobileTab, setActiveMobileTab] = useState<'chat' | 'schema' | 'explorer' | 'activity'>('chat');
  const [desktopFocus, setDesktopFocus] = useState<'split' | 'chat-focus' | 'workspace-focus'>('split');
  const [selectedModel, setSelectedModel] = useState<string>('gemini-2.5-flash');

  const selectedModelRef = useRef(selectedModel);
  useEffect(() => {
    selectedModelRef.current = selectedModel;
  }, [selectedModel]);

  const { messages, sendMessage, error, status, setMessages, stop } = useChat({
    transport: new DefaultChatTransport({
      api: '/api/chat',
      body: () => ({
        modelId: selectedModelRef.current,
      }),
    }),
  });

  const isLoading = status === 'submitted' || status === 'streaming';

  const mainRef = useRef<HTMLElement>(null);
  const messagesEndRef = useRef<HTMLDivElement | null>(null);

  const scrollToBottom = useCallback((smooth = true) => {
    messagesEndRef.current?.scrollIntoView({ behavior: smooth ? 'smooth' : 'instant' });
  }, []);

  useEffect(() => {
    scrollToBottom();
  }, [messages, isLoading, scrollToBottom]);

  useEffect(() => {
    const main = mainRef.current;
    if (!main) return;

    const handleScroll = () => {
      const distanceFromBottom = main.scrollHeight - main.scrollTop - main.clientHeight;
      setShowScrollButton(distanceFromBottom > 200);
    };

    main.addEventListener('scroll', handleScroll);
    return () => main.removeEventListener('scroll', handleScroll);
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isLoading) return;
    sendMessage({ text: input });
    setInput('');
  };

  const handleSuggestion = (query: string) => {
    if (isLoading) return;
    sendMessage({ text: query });
  };

  const handleNewChat = () => {
    if (isLoading) stop();
    setMessages([]);
    setInput('');
  };

  // Compute live SQL queries executed and query outputs
  const queryLogs: { query: string; success: boolean; count?: number; error?: string; timestamp: string }[] = [];
  let activeQueryResult: any = null;

  messages.forEach((m) => {
    const msg = m as any;

    const processToolCall = (toolName: string, state: string, query: string, output: any, errorText?: string) => {
      if (toolName !== 'queryDatabase') return;
      if (!query) return;

      const timestamp = msg.createdAt 
        ? new Date(msg.createdAt).toLocaleTimeString() 
        : new Date().toLocaleTimeString();

      if (state === 'result' || state === 'output-available') {
        const log = {
          query,
          success: output?.success ?? false,
          count: output?.count,
          error: output?.error,
          timestamp,
        };
        queryLogs.push(log);
        activeQueryResult = {
          query,
          success: output?.success ?? false,
          rows: output?.rows,
          count: output?.count,
          error: output?.error,
        };
      } else if (state === 'error' || state === 'output-error') {
        const errorMsg = errorText || output?.error || 'Unknown execution error';
        const log = {
          query,
          success: false,
          error: errorMsg,
          timestamp,
        };
        queryLogs.push(log);
        activeQueryResult = {
          query,
          success: false,
          error: errorMsg,
        };
      }
    };

    // 1. Process from toolInvocations (standard in Vercel AI SDK)
    if (msg.toolInvocations && msg.toolInvocations.length > 0) {
      msg.toolInvocations.forEach((part: any) => {
        const query = part.args?.query || part.input?.query;
        const state = part.state;
        const output = part.result || part.output;
        const errorText = part.error || part.errorText;
        processToolCall(part.toolName, state, query, output, errorText);
      });
    }

    // 2. Process from parts (Vercel AI SDK parts)
    if (msg.parts && msg.parts.length > 0) {
      msg.parts.forEach((part: any) => {
        if (isToolUIPart(part)) {
          const toolPart = part as any;
          const toolName = getToolName(toolPart);
          const query = toolPart.input?.query || toolPart.args?.query;
          const state = toolPart.state;
          const output = toolPart.result || toolPart.output;
          const errorText = toolPart.error || toolPart.errorText;
          processToolCall(toolName, state, query, output, errorText);
        }
      });
    }
  });

  // Automatically switch tab to Explorer Grid when a new query executes
  const lastQueryCountRef = useRef<number>(0);
  useEffect(() => {
    if (queryLogs.length === 0) {
      lastQueryCountRef.current = 0;
      return;
    }
    if (queryLogs.length > lastQueryCountRef.current) {
      lastQueryCountRef.current = queryLogs.length;
      setActiveTab('explorer');
      setActiveMobileTab('explorer'); // Switch mobile view automatically
    }
  }, [queryLogs.length]);

  return (
    <div className="relative flex h-screen w-screen overflow-hidden bg-[#0F0F1A] text-slate-100 selection:bg-primary/30 font-sans flex-col">
      <Background />

      <GlobalHeader
        messageCount={messages.length}
        status={status}
        onNewChat={handleNewChat}
        canNewChat={messages.length > 0 || isLoading}
        selectedModel={selectedModel}
        onModelChange={setSelectedModel}
        desktopFocus={desktopFocus}
        onFocusChange={setDesktopFocus}
        activeTab={activeTab}
        onTabChange={(tab) => {
          setActiveTab(tab);
          setActiveMobileTab(tab);
        }}
        hasResults={!!activeQueryResult && activeQueryResult.success && !!activeQueryResult.rows && activeQueryResult.rows.length > 0}
      />

      <div className="relative z-10 flex flex-1 min-h-0 w-full flex-col lg:flex-row pb-24 lg:pb-0">
        {/* LEFT COLUMN: Schema Sidebar */}
        <div className={cn(
          "h-full border-r border-primary/10 bg-slate-900/50 relative z-10 transition-all duration-500 min-h-0 flex-col w-80 shrink-0",
          // Desktop: show in split and workspace-focus, hide only in chat-focus
          desktopFocus === 'chat-focus' ? 'lg:hidden' : 'lg:flex'
        )}>
          <SchemaSidebar inline open={true} activeQuery={activeQueryResult?.query} />
        </div>

        {/* MIDDLE COLUMN: Chat Panel */}
        <div className={cn(
          "flex flex-col border-r border-primary/10 bg-slate-900/30 relative z-10 transition-all duration-500 min-h-0 h-full",
          // Mobile visibility
          activeMobileTab === 'chat' ? 'flex' : 'hidden lg:flex',
          // Desktop sizing
          desktopFocus === 'split' && "w-full lg:w-[450px] min-w-0 lg:flex-none",
          desktopFocus === 'chat-focus' && "w-full lg:w-full lg:flex-1",
          desktopFocus === 'workspace-focus' && "lg:hidden"
        )}>
          <main ref={mainRef} className="flex-1 overflow-y-auto px-6 py-8 bg-transparent scrollbar-thin">
            <div className="mx-auto flex min-h-full w-full flex-col max-w-none">
              {messages.length === 0 ? (
                <WelcomeScreen onSuggestionClick={handleSuggestion} disabled={isLoading} />
              ) : (
                <div className="flex flex-col gap-4 max-w-[400px] lg:max-w-none mx-auto w-full">
                  {messages.map((m, i) => (
                    <ChatMessage key={m.id} message={m} index={i} />
                  ))}
                </div>
              )}

              {error && (
                <div className="my-8 flex items-start gap-4 rounded-2xl border border-red-500/20 bg-red-500/10 p-5 text-sm text-red-400 font-mono max-w-full">
                  <div>
                    <p className="font-bold text-red-300 uppercase tracking-wider leading-tight">Something went wrong</p>
                    <p className="mt-2 text-red-400/80 leading-relaxed">{error.message}</p>
                  </div>
                </div>
              )}

              <div ref={messagesEndRef} className="h-5" />
            </div>
          </main>

          <ChatInput
            input={input}
            setInput={setInput}
            onSubmit={handleSubmit}
            isLoading={isLoading}
            onStop={stop}
            showScrollButton={showScrollButton && messages.length > 0}
            onScrollToBottom={() => scrollToBottom()}
          />
        </div>

        {/* RIGHT COLUMN: Results & Activity */}
        <div className={cn(
          "flex flex-col min-h-0 h-full bg-slate-900/50 overflow-hidden relative z-10 transition-all duration-500",
          // Mobile visibility
          activeMobileTab !== 'chat' ? 'flex' : 'hidden lg:flex',
          // Desktop sizing
          desktopFocus === 'split' && "flex-1",
          desktopFocus === 'chat-focus' && "hidden lg:hidden",
          desktopFocus === 'workspace-focus' && "flex-1 w-full lg:w-full"
        )}>
          {/* Mobile Schema View */}
          <div className={cn("flex-1 flex-col overflow-hidden lg:hidden", activeMobileTab === 'schema' ? 'flex' : 'hidden')}>
            <SchemaSidebar inline open={true} activeQuery={activeQueryResult?.query} />
          </div>

          {/* Results Spreadsheet */}
          <div className={cn("flex-1 flex-col overflow-hidden min-h-0", activeMobileTab === 'explorer' ? 'flex' : 'hidden lg:flex')}>
            <ResultSpreadsheet result={activeQueryResult} />
          </div>

          {/* Activity Logs */}
          <div className={cn("h-[40%] flex-col overflow-hidden border-t border-primary/10 shrink-0 min-h-0", activeMobileTab === 'activity' ? 'flex' : 'hidden lg:flex')}>
            <WorkspaceConsole logs={queryLogs} onLoadQuery={(q) => setInput(q)} />
          </div>
        </div>
      </div>

      {/* Mobile Bottom Navigation */}
      <div className="fixed bottom-0 left-0 right-0 h-24 z-50 mobile-bottom-nav flex lg:hidden items-center justify-around px-4 py-3 bg-gradient-to-t from-[#0F0F1A] via-[#0F0F1A]/95 to-transparent border-t border-primary/10">
        {[
          { tab: 'chat', label: 'Chat', icon: MessageSquare },
          { tab: 'schema', label: 'Schema', icon: Database },
          { tab: 'explorer', label: 'Results', icon: Table },
          { tab: 'activity', label: 'Logs', icon: Terminal },
        ].map(({ tab, label, icon: Icon }) => {
          const isActive = activeMobileTab === tab;
          return (
            <button
              key={tab}
              onClick={() => {
                setActiveMobileTab(tab as any);
                if (tab !== 'chat' && tab !== 'activity') {
                  setActiveTab(tab as any);
                }
              }}
              className={cn(
                'flex flex-col items-center justify-center gap-2 px-6 py-3 rounded-2xl transition-all duration-300 cursor-pointer flex-1',
                isActive ? 'bg-gradient-to-r from-primary/30 to-secondary/30 text-white border border-primary/40 shadow-lg shadow-primary/20' : 'text-slate-400 hover:text-slate-200'
              )}
            >
              <Icon className="h-6 w-6" />
              <span className="text-xs font-bold uppercase tracking-wider">{label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
