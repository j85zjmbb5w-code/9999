import {
  BookOpen,
  FileText,
  Clapperboard,
  Image as ImageIcon,
  Sparkles,
  Video,
  GripVertical,
  type LucideIcon,
} from 'lucide-react';
import type { ModuleType } from '@/data/models';
import { cn } from '@/lib/utils';

export interface ModuleItem {
  type: ModuleType;
  label: string;
  icon: LucideIcon;
  color: string;
  desc: string;
}

export const MODULE_LIST: ModuleItem[] = [
  { type: 'novel', label: '小说解析', icon: BookOpen, color: 'from-blue-500 to-cyan-500', desc: '导入小说，拆分章节人物' },
  { type: 'script', label: '剧本生成', icon: FileText, color: 'from-purple-500 to-pink-500', desc: '小说转标准短剧剧本' },
  { type: 'storyboard', label: '分镜生成', icon: Clapperboard, color: 'from-amber-500 to-orange-500', desc: '剧本转分镜帧序列' },
  { type: 'image', label: 'AI 绘图', icon: ImageIcon, color: 'from-emerald-500 to-teal-500', desc: '分镜画面生成资产图' },
  { type: 'prompt', label: '提示词优化', icon: Sparkles, color: 'from-rose-500 to-red-500', desc: '专业级正/负提示词' },
  { type: 'video', label: '视频合成', icon: Video, color: 'from-indigo-500 to-violet-500', desc: '分镜序列合成 MP4' },
];

interface ModuleToolbarProps {
  onDragStart: (type: ModuleType) => void;
  onAddModule: (type: ModuleType) => void;
}

export default function ModuleToolbar({ onDragStart, onAddModule }: ModuleToolbarProps) {
  return (
    <div className="flex h-full flex-col gap-1 p-2">
      <div className="px-2 py-2">
        <div className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
          模块库
        </div>
      </div>
      <div className="flex-1 space-y-1 overflow-y-auto">
        {MODULE_LIST.map((m) => {
          const Icon = m.icon;
          return (
            <div
              key={m.type}
              draggable
              onDragStart={(e) => {
                e.dataTransfer.setData('moduleType', m.type);
                onDragStart(m.type);
              }}
              onClick={() => onAddModule(m.type)}
              className="group flex cursor-grab items-center gap-2.5 rounded-lg border border-transparent px-2 py-2 transition-all hover:border-border/50 hover:bg-accent/50 active:cursor-grabbing"
            >
              <div
                className={cn(
                  'flex size-8 shrink-0 items-center justify-center rounded-md bg-gradient-to-br text-white shadow-sm',
                  m.color,
                )}
              >
                <Icon className="size-4" />
              </div>
              <div className="min-w-0 flex-1">
                <div className="truncate text-xs font-medium">{m.label}</div>
                <div className="truncate text-[10px] text-muted-foreground">{m.desc}</div>
              </div>
              <GripVertical className="size-3.5 text-muted-foreground opacity-0 transition-opacity group-hover:opacity-100" />
            </div>
          );
        })}
      </div>
    </div>
  );
}
