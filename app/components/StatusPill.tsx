import { cn } from '@/lib/utils';
import type { ChatStatus } from 'ai';
import { Brain, Database, Search, Sparkles } from 'lucide-react';

const STATUS_CONFIG: Record<
  ChatStatus,
  { label: string; icon: typeof Sparkles; color: string; bgColor: string; borderColor: string; pulse?: boolean }
> = {
  ready: { 
    label: 'Ready', 
    icon: Sparkles, 
    color: 'text-emerald-400', 
    bgColor: 'bg-emerald-500/10', 
    borderColor: 'border-emerald-500/30' 
  },
  submitted: { 
    label: 'Sending...', 
    icon: Brain, 
    color: 'text-amber-400', 
    bgColor: 'bg-amber-500/10', 
    borderColor: 'border-amber-500/30',
    pulse: true 
  },
  streaming: { 
    label: 'Analyzing data...', 
    icon: Database, 
    color: 'text-primary', 
    bgColor: 'bg-primary/10', 
    borderColor: 'border-primary/30',
    pulse: true 
  },
  error: { 
    label: 'Error', 
    icon: Search, 
    color: 'text-red-400', 
    bgColor: 'bg-red-500/10', 
    borderColor: 'border-red-500/30' 
  },
};

export function StatusPill({ status }: { status: ChatStatus }) {
  const config = STATUS_CONFIG[status];
  const Icon = config.icon;

  return (
    <div className={cn(
      "flex items-center gap-2.5 rounded-full px-4 py-2 text-xs font-semibold border",
      config.bgColor,
      config.borderColor
    )}>
      <span className="relative flex h-2.5 w-2.5">
        {config.pulse && (
          <span
            className={cn(
              'absolute inline-flex h-full w-full animate-ping rounded-full opacity-75',
              status === 'streaming' ? 'bg-primary' : 'bg-amber-400'
            )}
          />
        )}
        <span
          className={cn(
            'relative inline-flex h-2.5 w-2.5 rounded-full',
            status === 'ready' && 'bg-emerald-500',
            status === 'submitted' && 'bg-amber-400',
            status === 'streaming' && 'bg-primary',
            status === 'error' && 'bg-red-400'
          )}
        />
      </span>
      <Icon className={cn('h-4 w-4', config.color)} />
      <span className={config.color}>{config.label}</span>
    </div>
  );
}
