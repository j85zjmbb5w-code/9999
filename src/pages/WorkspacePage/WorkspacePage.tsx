import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Plus,
  Clock,
  MoreHorizontal,
  Trash2,
  Copy,
  Pencil,
  LayoutGrid,
  Image as ImageIcon,
  MessageSquare,
  Settings2,
  Sparkles,
} from 'lucide-react';
import { toast } from 'sonner';
import type { IProject, AspectRatio } from '@/data/models';
import { getProjects, deleteProject, createProject, updateProject } from '@/lib/storage';
import { genId } from '@/lib/storage';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';

const ASPECT_RATIOS: { value: AspectRatio; label: string }[] = [
  { value: '9:16', label: '9:16 竖屏' },
  { value: '16:9', label: '16:9 横屏' },
  { value: '4:3', label: '4:3 标准' },
  { value: '3:4', label: '3:4 竖幅' },
];

const QUICK_ENTRIES = [
  { icon: ImageIcon, label: '素材库', desc: '图片/音视频素材管理', color: 'from-blue-500 to-cyan-500' },
  { icon: MessageSquare, label: '提示词库', desc: '常用提示词模板收藏', color: 'from-purple-500 to-pink-500' },
  { icon: Settings2, label: '模型管理', desc: 'AI 模型配置与管理', color: 'from-amber-500 to-orange-500' },
];

export default function WorkspacePage() {
  const navigate = useNavigate();
  const [projects, setProjects] = useState<IProject[]>([]);
  const [createOpen, setCreateOpen] = useState(false);
  const [newName, setNewName] = useState('');
  const [newRatio, setNewRatio] = useState<AspectRatio>('9:16');
  const [deleteId, setDeleteId] = useState<string | null>(null);

  useEffect(() => {
    setProjects(getProjects());
  }, []);

  const recentProjects = [...projects]
    .sort((a, b) => b.updatedAt - a.updatedAt)
    .slice(0, 5);

  function handleCreate() {
    if (!newName.trim()) {
      toast.error('请输入项目名称');
      return;
    }
    const project: IProject = {
      id: genId('proj'),
      name: newName.trim(),
      aspectRatio: newRatio,
      progress: 0,
      usedModels: [],
      createdAt: Date.now(),
      updatedAt: Date.now(),
      source: 'user',
    };
    createProject(project);
    setProjects(getProjects());
    setCreateOpen(false);
    setNewName('');
    setNewRatio('9:16');
    toast.success('项目创建成功');
    navigate(`/editor/${project.id}`);
  }

  function handleDelete(id: string) {
    deleteProject(id);
    setProjects(getProjects());
    setDeleteId(null);
    toast.success('项目已删除');
  }

  function handleDuplicate(project: IProject) {
    const copy: IProject = {
      ...project,
      id: genId('proj'),
      name: `${project.name} 副本`,
      createdAt: Date.now(),
      updatedAt: Date.now(),
      source: 'user',
    };
    createProject(copy);
    setProjects(getProjects());
    toast.success('项目已复制');
  }

  function handleRename(project: IProject) {
    const newName = window.prompt('重命名项目', project.name);
    if (newName && newName.trim()) {
      updateProject(project.id, { name: newName.trim() });
      setProjects(getProjects());
      toast.success('重命名成功');
    }
  }

  function formatDate(ts: number) {
    const diff = Date.now() - ts;
    const hours = Math.floor(diff / 3600000);
    const days = Math.floor(hours / 24);
    if (hours < 1) return '刚刚';
    if (hours < 24) return `${hours} 小时前`;
    if (days < 7) return `${days} 天前`;
    return new Date(ts).toLocaleDateString('zh-CN');
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-primary/5">
      <div className="mx-auto max-w-7xl px-4 py-8 md:px-6 md:py-12">
        {/* Hero */}
        <motion.section
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="mb-10"
        >
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div>
              <div className="mb-2 flex items-center gap-2">
                <Sparkles className="size-5 text-primary" />
                <span className="text-sm font-medium text-primary">AI 短剧创作平台</span>
              </div>
              <h1 className="text-2xl font-bold tracking-tight md:text-3xl">
                我的工作台
              </h1>
              <p className="mt-1 text-sm text-muted-foreground">
                管理你的短剧项目，从小说到视频一站式创作
              </p>
            </div>
            <Dialog open={createOpen} onOpenChange={setCreateOpen}>
              <DialogTrigger asChild>
                <Button className="gap-2 shadow-lg shadow-primary/20">
                  <Plus className="size-4" />
                  新建画布项目
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>新建画布项目</DialogTitle>
                  <DialogDescription>
                    创建一个新的短剧创作项目，选择输出比例开始创作
                  </DialogDescription>
                </DialogHeader>
                <div className="space-y-4 py-4">
                  <div className="space-y-2">
                    <Label htmlFor="project-name">项目名称</Label>
                    <Input
                      id="project-name"
                      value={newName}
                      onChange={(e) => setNewName(e.target.value)}
                      placeholder="输入项目名称"
                      autoFocus
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>输出比例</Label>
                    <Select value={newRatio} onValueChange={(v) => setNewRatio(v as AspectRatio)}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {ASPECT_RATIOS.map((r) => (
                          <SelectItem key={r.value} value={r.value}>
                            {r.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <DialogFooter>
                  <Button variant="secondary" onClick={() => setCreateOpen(false)}>
                    取消
                  </Button>
                  <Button onClick={handleCreate}>创建项目</Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          </div>
        </motion.section>

        {/* 最近编辑 */}
        {recentProjects.length > 0 && (
          <motion.section
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="mb-10"
          >
            <div className="mb-4 flex items-center gap-2">
              <Clock className="size-4 text-muted-foreground" />
              <h2 className="text-sm font-semibold">最近编辑</h2>
            </div>
            <div className="flex gap-3 overflow-x-auto pb-2">
              {recentProjects.map((p, i) => (
                <motion.button
                  key={p.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.4, delay: 0.15 + i * 0.05 }}
                  whileHover={{ y: -2 }}
                  onClick={() => navigate(`/editor/${p.id}`)}
                  className="group flex shrink-0 items-center gap-3 rounded-xl border border-border/50 bg-card/50 p-3 text-left transition-colors hover:border-primary/50 hover:bg-card"
                >
                  <div
                    className={`flex size-12 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br ${
                      i % 3 === 0
                        ? 'from-primary to-purple-500'
                        : i % 3 === 1
                          ? 'from-blue-500 to-cyan-500'
                          : 'from-pink-500 to-rose-500'
                    } text-primary-foreground`}
                  >
                    <LayoutGrid className="size-5" />
                  </div>
                  <div className="min-w-0">
                    <div className="truncate text-sm font-medium">{p.name}</div>
                    <div className="text-xs text-muted-foreground">
                      {formatDate(p.updatedAt)} · {p.aspectRatio}
                    </div>
                  </div>
                </motion.button>
              ))}
            </div>
          </motion.section>
        )}

        {/* 快捷入口 */}
        <motion.section
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="mb-10"
        >
          <h2 className="mb-4 text-sm font-semibold">快捷入口</h2>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            {QUICK_ENTRIES.map((entry, i) => {
              const Icon = entry.icon;
              return (
                <motion.button
                  key={entry.label}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.4, delay: 0.25 + i * 0.05 }}
                  whileHover={{ y: -2 }}
                  onClick={() => {
                    if (entry.label === '模型管理') navigate('/models');
                    else if (entry.label === '素材库') navigate('/materials');
                    else if (entry.label === '提示词库') navigate('/prompts');
                    else toast.info(`${entry.label} 功能开发中`);
                  }}
                  className="group flex items-start gap-4 rounded-xl border border-border/50 bg-card/50 p-5 text-left transition-all hover:border-primary/30 hover:bg-card"
                >
                  <div
                    className={`flex size-10 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br ${entry.color} text-white shadow-md`}
                  >
                    <Icon className="size-5" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="font-medium">{entry.label}</div>
                    <div className="mt-0.5 text-xs text-muted-foreground">{entry.desc}</div>
                  </div>
                </motion.button>
              );
            })}
          </div>
        </motion.section>

        {/* 全部项目 */}
        <motion.section
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.3 }}
        >
          <h2 className="mb-4 text-sm font-semibold">全部项目</h2>
          {projects.length === 0 ? (
            <Card className="border-dashed">
              <CardContent className="flex flex-col items-center justify-center py-16">
                <div className="mb-4 flex size-16 items-center justify-center rounded-full bg-primary/10">
                  <LayoutGrid className="size-8 text-primary" />
                </div>
                <p className="mb-4 text-sm text-muted-foreground">还没有项目，开始创建第一个吧</p>
                <Button onClick={() => setCreateOpen(true)} className="gap-2">
                  <Plus className="size-4" />
                  新建项目
                </Button>
              </CardContent>
            </Card>
          ) : (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {projects.map((p, i) => (
                <motion.div
                  key={p.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.4, delay: 0.35 + i * 0.05 }}
                  whileHover={{ y: -4 }}
                >
                  <Card className="group h-full cursor-pointer overflow-hidden border-border/50 bg-card/50 transition-all hover:border-primary/30 hover:shadow-lg hover:shadow-primary/5">
                    <div
                      className={`relative aspect-video bg-gradient-to-br ${
                        i % 4 === 0
                          ? 'from-primary/20 via-purple-500/20 to-pink-500/20'
                          : i % 4 === 1
                            ? 'from-blue-500/20 via-cyan-500/20 to-teal-500/20'
                            : i % 4 === 2
                              ? 'from-amber-500/20 via-orange-500/20 to-rose-500/20'
                              : 'from-emerald-500/20 via-green-500/20 to-lime-500/20'
                      }`}
                      onClick={() => navigate(`/editor/${p.id}`)}
                    >
                      <div className="absolute inset-0 flex items-center justify-center">
                        <LayoutGrid className="size-12 text-foreground/20" />
                      </div>
                      <div className="absolute right-2 top-2">
                        <Badge variant="secondary" className="bg-background/60 backdrop-blur-sm">
                          {p.aspectRatio}
                        </Badge>
                      </div>
                    </div>
                    <CardHeader className="pb-2">
                      <div className="flex items-start justify-between gap-2">
                        <CardTitle
                          className="truncate text-base"
                          onClick={() => navigate(`/editor/${p.id}`)}
                        >
                          {p.name}
                        </CardTitle>
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button
                              size="icon"
                              variant="ghost"
                              className="size-7 shrink-0 opacity-0 transition-opacity group-hover:opacity-100"
                              onClick={(e) => e.stopPropagation()}
                            >
                              <MoreHorizontal className="size-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end" className="w-36">
                            <DropdownMenuItem
                              onClick={() => handleRename(p)}
                              className="gap-2 text-xs"
                            >
                              <Pencil className="size-3.5" />
                              重命名
                            </DropdownMenuItem>
                            <DropdownMenuItem
                              onClick={() => handleDuplicate(p)}
                              className="gap-2 text-xs"
                            >
                              <Copy className="size-3.5" />
                              复制项目
                            </DropdownMenuItem>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem
                              onClick={() => setDeleteId(p.id)}
                              className="gap-2 text-xs text-destructive"
                            >
                              <Trash2 className="size-3.5" />
                              删除项目
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </div>
                    </CardHeader>
                    <CardContent className="pb-3">
                      <div className="space-y-2">
                        <div className="flex items-center justify-between text-xs">
                          <span className="text-muted-foreground">制作进度</span>
                          <span className="font-medium">{p.progress}%</span>
                        </div>
                        <Progress value={p.progress} className="h-1.5" />
                      </div>
                    </CardContent>
                    <CardFooter className="flex items-center justify-between border-t border-border/40 pt-3 text-xs text-muted-foreground">
                      <span>{formatDate(p.updatedAt)}</span>
                      <span>{p.usedModels.length} 个模型</span>
                    </CardFooter>
                  </Card>
                </motion.div>
              ))}
            </div>
          )}
        </motion.section>
      </div>

      <AlertDialog open={!!deleteId} onOpenChange={(o) => !o && setDeleteId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>确认删除项目？</AlertDialogTitle>
            <AlertDialogDescription>
              删除后项目数据将无法恢复，包括画布内容和配置
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>取消</AlertDialogCancel>
            <AlertDialogAction
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              onClick={() => deleteId && handleDelete(deleteId)}
            >
              删除
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
