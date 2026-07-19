import { useState, useRef, useEffect } from 'react';
import { ChevronDown, Star, Zap, Gauge, Check, AlertTriangle, Wrench } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { IModel, ModelCategory } from '@/data/models';
import { getModelsByCategory } from '@/lib/storage';
import { Button } from '@/components/ui/button';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';

interface ModelSelectorProps {
  category: ModelCategory;
  value: string;
  onChange: (modelId: string) => void;
  label?: string;
  size?: 'sm' | 'md';
}

const speedLabel: Record<string, string> = {
  fast: '极速',
  normal: '标准',
  slow: '高质量',
};

const qualityLabel: Record<string, string> = {
  high: '高质量',
  normal: '标准',
  basic: '基础',
};

const statusConfig: Record<string, { label: string; icon: typeof Check; className: string }> = {
  available: { label: '可用', icon: Check, className: 'text-emerald-400' },
  'rate-limited': { label: '限流', icon: AlertTriangle, className: 'text-amber-400' },
  maintenance: { label: '维护中', icon: Wrench, className: 'text-muted-foreground' },
};

export default function ModelSelector({
  category,
  value,
  onChange,
  label = '选择模型',
  size = 'md',
}: ModelSelectorProps) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const models = getModelsByCategory(category);
  const current = models.find((m) => m.id === value) ?? models[0];

  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  const favoriteModels = models.filter((m) => m.favorite);
  const otherModels = models.filter((m) => !m.favorite);

  function selectModel(model: IModel) {
    if (model.status === 'maintenance') return;
    onChange(model.id);
    setOpen(false);
  }

  return (
    <TooltipProvider>
      <div ref={containerRef} className="relative w-full">
        <Button
          type="button"
          variant="secondary"
          onClick={() => setOpen(!open)}
          className={cn(
            'w-full justify-between border border-border/50 bg-card/50 font-normal hover:bg-accent/50',
            size === 'sm' ? 'h-8 text-xs' : 'h-9 text-sm',
          )}
        >
          <span className="flex items-center gap-2 min-w-0">
            <span className="size-1.5 shrink-0 rounded-full bg-primary" />
            <span className="truncate">{current?.name ?? label}</span>
          </span>
          <ChevronDown className={cn('size-3.5 shrink-0 transition-transform', open && 'rotate-180')} />
        </Button>

        {open && (
          <div className="absolute left-0 right-0 top-full z-50 mt-1 max-h-72 overflow-y-auto rounded-lg border border-border/50 bg-card/95 p-1 shadow-xl backdrop-blur-md">
            {favoriteModels.length > 0 && (
              <>
                <div className="px-2 py-1.5 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                  收藏
                </div>
                {favoriteModels.map((m) => (
                  <ModelOption
                    key={m.id}
                    model={m}
                    selected={m.id === value}
                    onClick={() => selectModel(m)}
                  />
                ))}
                {otherModels.length > 0 && (
                  <div className="my-1 border-t border-border/40" />
                )}
              </>
            )}
            {otherModels.length > 0 && (
              <div className="px-2 py-1.5 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                全部模型
              </div>
            )}
            {otherModels.map((m) => (
              <ModelOption
                key={m.id}
                model={m}
                selected={m.id === value}
                onClick={() => selectModel(m)}
              />
            ))}
          </div>
        )}
      </div>
    </TooltipProvider>
  );
}

function ModelOption({
  model,
  selected,
  onClick,
}: {
  model: IModel;
  selected: boolean;
  onClick: () => void;
}) {
  const status = statusConfig[model.status];
  const StatusIcon = status.icon;
  const disabled = model.status === 'maintenance';

  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className={cn(
        'flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-left text-xs transition-colors',
        selected ? 'bg-primary/15 text-primary' : 'hover:bg-accent/50',
        disabled && 'cursor-not-allowed opacity-50',
      )}
    >
      <div className="flex min-w-0 flex-1 flex-col">
        <div className="flex items-center gap-1.5">
          {model.favorite && <Star className="size-3 fill-amber-400 text-amber-400" />}
          <span className="truncate font-medium">{model.name}</span>
        </div>
        <div className="flex items-center gap-2 text-[10px] text-muted-foreground">
          <span>{model.vendor}</span>
          <span className="flex items-center gap-0.5">
            <Zap className="size-2.5" />
            {speedLabel[model.speed]}
          </span>
          <span className="flex items-center gap-0.5">
            <Gauge className="size-2.5" />
            {qualityLabel[model.quality]}
          </span>
        </div>
      </div>
      <Tooltip>
        <TooltipTrigger asChild>
          <StatusIcon className={cn('size-3.5 shrink-0', status.className)} />
        </TooltipTrigger>
        <TooltipContent side="left" className="text-xs">
          {status.label}
        </TooltipContent>
      </Tooltip>
    </button>
  );
}
