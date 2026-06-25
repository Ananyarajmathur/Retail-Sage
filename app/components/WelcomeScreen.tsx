'use client';

import { Sparkles, Zap, TrendingUp, ShoppingBag, Users } from 'lucide-react';

interface WelcomeScreenProps {
  onSuggestionClick: (query: string) => void;
  disabled: boolean;
}

export function WelcomeScreen({ onSuggestionClick, disabled }: WelcomeScreenProps) {
  const templates = [
    {
      title: 'Top Products',
      query: 'Show me the top 5 products with the highest total sales',
      desc: 'Discover which products are driving your revenue',
      icon: TrendingUp
    },
    {
      title: 'Regional Analysis',
      query: 'What are the total sales by region?',
      desc: 'Compare performance across different locations',
      icon: ShoppingBag
    },
    {
      title: 'Customer Insights',
      query: 'Who are my top 5 customers by total spending?',
      desc: 'Identify your most valuable customers',
      icon: Users
    },
  ];

  return (
    <div className="flex flex-1 flex-col items-center justify-center py-8 px-6 max-w-full select-none animate-slide-up-fade">
      {/* Hero Section */}
      <div className="text-center mb-10">
        <div className="inline-flex items-center justify-center w-20 h-20 rounded-2xl bg-gradient-to-br from-primary to-accent mb-6 animate-pulse-glow">
          <Sparkles className="h-10 w-10 text-white" />
        </div>
        <h1 className="text-3xl md:text-4xl font-extrabold font-display mb-3 gradient-text">
          Retail Sage
        </h1>
        <p className="text-base md:text-lg text-slate-400 max-w-md mx-auto">
          Unlock retail intelligence with AI. Ask any question and get instant insights
        </p>
      </div>

      {/* Suggestion Cards */}
      <div className="grid grid-cols-1 gap-4 w-full mb-8">
        {templates.map((tpl, i) => (
          <button
            key={i}
            onClick={() => !disabled && onSuggestionClick(tpl.query)}
            disabled={disabled}
            className="glass-card rounded-2xl p-5 text-left group disabled:opacity-50 disabled:cursor-not-allowed hover:border-primary/40"
            style={{ animationDelay: `${i * 80}ms` }}
          >
            <div className="flex items-start gap-3 mb-3">
              <div className="p-2.5 rounded-xl bg-gradient-to-br from-primary-muted to-accent-muted border border-primary/20 text-primary group-hover:border-primary/40 transition-all">
                <tpl.icon className="h-5 w-5" />
              </div>
            </div>
            <h3 className="text-base font-bold font-display mb-1.5 text-slate-100 group-hover:gradient-text transition-all">
              {tpl.title}
            </h3>
            <p className="text-xs text-slate-400 mb-3 leading-relaxed">
              {tpl.desc}
            </p>
            <div className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-wider text-secondary">
              <Zap className="h-3 w-3" />
              <span>Try Query</span>
            </div>
          </button>
        ))}
      </div>

      {/* Info Bar */}
      <div className="glass-panel px-6 py-4 rounded-2xl text-center border border-primary/20">
        <p className="text-xs text-slate-400">
          <span className="font-semibold gradient-text">Pro Tip:</span> Just ask in plain English! Try "show me sales trends for this month"
        </p>
      </div>
    </div>
  );
}
