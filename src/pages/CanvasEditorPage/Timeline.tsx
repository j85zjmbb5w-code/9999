import { useState, useEffect } from 'react';
import { Play, Download, Clock, Film, Subtitles, Volume2, Music, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

interface TimelineProps {
  nodeCount: number;
  aspectRatio: string;
}

const TRACKS = [
  { id: 'video', label: '画面', icon: Film, color: 'bg-primary' },
  { id: 'subtitle', label: '字幕', icon: Subtitles, color: 'bg-blue-500' },
  { id: 'voice', label: '配音', icon: Volume2, color: 'bg-emerald-500' },
  { id: 'bgm', label: 'BGM', icon: Music, color: 'bg-amber-500' },
];

export default function Timeline({ nodeCount, aspectRatio }: TimelineProps) {
  const [exporting, setExporting] = useState(false);
  const [progress, setProgress] = useState(0);
  const [quality, setQuality] = useState('1080p');

  const totalDuration = nodeCount * 3; // 每个分镜约3秒
  const minutes = Math.floor(totalDuration / 60);
  const seconds = totalDuration % 60;

  useEffect(() => {
    if (exporting && progress < 100) {
      const timer = setTimeout(() => {
        setProgress((p) => Math.min(p + Math.random() * 8 + 2, 100));
      }, 300);
      return () => clearTimeout(timer);
    }
    if (progress >= 100 && exporting) {
      setExporting(false);
      toast.success('视频合成完成！');
    }
  }, [exporting, progress]);

  function handleExport() {
    if (nodeCount === 0) {
      toast.error('请先添加内容节点');
      return;
    }
    setExporting(true);
    setProgress(0);
  }

  return (
    <div className="flex h-full flex-col border-t border-border/50 bg-card/80 backdrop-blur-sm">
      {/* 顶部控制栏 */}
      <div className="flex items-center justify-between border-b border-border/40 px-3 py-2">
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
            <Clock className="size-3.5" />
            <span>{minutes}:{seconds.toString().padStart(2, '0')}</span>
          </div>
          <Badge variant="outline" className="h-5 text-[10px]">
            {aspectRatio}
          </Badge>
          <Badge variant="secondary" className="h-5 text-[10px]">
            {nodeCount} 个节点
          </Badge>
        </div>
        <div className="flex items-center gap-2">
          <Select value={quality} onValueChange={setQuality}>
            <SelectTrigger className="h-7 w-24 text-xs">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="4k">4K 超清</SelectItem>
              <SelectItem value="1080p">1080P 全高清</SelectItem>
              <SelectItem value="720p">720P 高清</SelectItem>
            </SelectContent>
          </Select>
          <Button
            size="sm"
            onClick={handleExport}
            disabled={exporting}
            className="gap-1.5 text-xs shadow-lg shadow-primary/20"
          >
            {exporting ? (
              <>
                <Loader2 className="size-3.5 animate-spin" />
                合成中 {Math.floor(progress)}%
              </>
            ) : (
              <>
                <Download className="size-3.5" />
                导出视频
              </>
            )}
          </Button>
        </div>
      </div>

      {/* 进度条 */}
      {exporting && (
        <div className="border-b border-border/40 px-3 py-2">
          <div className="mb-1 flex items-center justify-between text-[10px] text-muted-foreground">
            <span>正在合成视频...</span>
            <span>{Math.floor(progress)}%</span>
          </div>
          <Progress value={progress} className="h-1" />
        </div>
      )}

      {/* 时间轴轨道 */}
      <div className="flex-1 overflow-hidden">
        <div className="flex h-full">
          {/* 轨道标签 */}
          <div className="flex w-20 shrink-0 flex-col border-r border-border/40">
            {TRACKS.map((track) => {
              const Icon = track.icon;
              return (
                <div
                  key={track.id}
                  className="flex h-10 items-center gap-1.5 border-b border-border/30 px-2 text-[10px] text-muted-foreground last:border-b-0"
                >
                  <Icon className="size-3" />
                  {track.label}
                </div>
              );
            })}
          </div>

          {/* 轨道内容 */}
          <div className="relative flex-1 overflow-x-auto">
            {/* 时间刻度 */}
            <div className="sticky top-0 z-10 flex h-6 border-b border-border/30 bg-card/90 backdrop-blur-sm">
              {Array.from({ length: Math.max(12, Math.ceil(totalDuration / 5)) }).map((_, i) => (
                <div
                  key={i}
                  className="flex w-20 shrink-0 items-end border-r border-border/20 px-1 pb-0.5 text-[9px] text-muted-foreground"
                >
                  {Math.floor((i * 5) / 60)}:{((i * 5) % 60).toString().padStart(2, '0')}
                </div>
              ))}
            </div>

            {/* 轨道行 */}
            {TRACKS.map((track) => (
              <div
                key={track.id}
                className="relative flex h-10 border-b border-border/30 last:border-b-0"
              >
                {/* 网格线 */}
                {Array.from({ length: Math.max(12, Math.ceil(totalDuration / 5)) }).map((_, i) => (
                  <div
                    key={i}
                    className="w-20 shrink-0 border-r border-border/20"
                  />
                ))}
                {/* 示例片段（视频轨道显示节点） */}
                {track.id === 'video' &&
                  Array.from({ length: Math.min(nodeCount, 8) }).map((_, i) => (
                    <div
                      key={i}
                      className={cn(
                        'absolute top-1 h-8 rounded-md bg-gradient-to-r opacity-80',
                        track.color,
                        i % 2 === 0 ? 'from-primary/80 to-purple-500/80' : 'from-blue-500/80 to-cyan-500/80',
                      )}
                      style={{
                        left: `${i * 60 + 4}px`,
                        width: '52px',
                      }}
                    >
                      <div className="flex h-full items-center justify-center text-[9px] font-medium text-white">
                        镜 {i + 1}
                      </div>
                    </div>
                  ))}
                {track.id === 'subtitle' && nodeCount > 0 && (
                  <div
                    className="absolute top-1.5 h-7 rounded-md bg-blue-500/30"
                    style={{ left: '8px', width: `${Math.min(nodeCount * 60 - 8, 400)}px` }}
                  >
                    <div className="flex h-full items-center px-2 text-[9px] text-blue-300">
                      字幕轨道
                    </div>
                  </div>
                )}
                {track.id === 'voice' && nodeCount > 0 && (
                  <div
                    className="absolute top-1.5 h-7 rounded-md bg-emerald-500/30"
                    style={{ left: '8px', width: `${Math.min(nodeCount * 60 - 8, 350)}px` }}
                  >
                    <div className="flex h-full items-center px-2 text-[9px] text-emerald-300">
                      AI 配音
                    </div>
                  </div>
                )}
                {track.id === 'bgm' && nodeCount > 0 && (
                  <div
                    className="absolute top-1.5 h-7 rounded-md bg-amber-500/30"
                    style={{ left: '8px', width: `${Math.min(nodeCount * 60 - 8, 380)}px` }}
                  >
                    <div className="flex h-full items-center px-2 text-[9px] text-amber-300">
                      背景音乐
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
