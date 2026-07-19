import { useState, useEffect, useMemo } from 'react';
import { motion } from 'framer-motion';
import {
  Plus,
  Star,
  Zap,
  Gauge,
  Settings2,
  Search,
  Check,
  AlertTriangle,
  Wrench,
  Trash2,
  Pencil,
  Type,
  Film,
  Clapperboard,
  Image as ImageIcon,
  Video,
  Mic,
} from 'lucide-react';
import { toast } from 'sonner';
import type { IModel, ModelCategory, ModelSpeed, ModelQuality } from '@/data/models';
import { getModels, saveModels, genId } from '@/lib/storage';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Switch } from '@/components/ui/switch';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui/sheet';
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

const CATEGORIES: { value: ModelCategory; label: string; icon: typeof Type }[] = [
  { value: 'text', label: '文本模型', icon: Type },
  { value: 'script', label: '剧本模型', icon: Film },
  { value: 'storyboard', label: '分镜模型', icon: Clapperboard },
  { value: 'image', label: '绘图模型', icon: ImageIcon },
  { value: 'video', label: '视频模型', icon: Video },
  { value: 'tts', label: 'TTS 配音', icon: Mic },
];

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

const statusConfig: Record<string, { label: string; icon: typeof Check; className: string; bg: string }> = {
  available: { label: '可用', icon: Check, className: 'text-emerald-400', bg: 'bg-emerald-500/10' },
  'rate-limited': { label: '限流', icon: AlertTriangle, className: 'text-amber-400', bg: 'bg-amber-500/10' },
  maintenance: { label: '维护中', icon: Wrench, className: 'text-muted-foreground', bg: 'bg-muted' },
};

export default function ModelManagerPage() {
  const [models, setModels] = useState<IModel[]>([]);
  const [activeCategory, setActiveCategory] = useState<ModelCategory>('text');
  const [search, setSearch] = useState('');
  const [sheetOpen, setSheetOpen] = useState(false);
  const [editingModel, setEditingModel] = useState<IModel | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  // 表单状态
  const [formName, setFormName] = useState('');
  const [formVendor, setFormVendor] = useState('');
  const [formCategory, setFormCategory] = useState<ModelCategory>('text');
  const [formSpeed, setFormSpeed] = useState<ModelSpeed>('normal');
  const [formQuality, setFormQuality] = useState<ModelQuality>('normal');
  const [formApiUrl, setFormApiUrl] = useState('');
  const [formApiKey, setFormApiKey] = useState('');

  useEffect(() => {
    setModels(getModels());
  }, []);

  const filteredModels = useMemo(() => {
    return models
      .filter((m) => m.category === activeCategory)
      .filter((m) =>
        search
          ? m.name.toLowerCase().includes(search.toLowerCase()) ||
            m.vendor.toLowerCase().includes(search.toLowerCase())
          : true,
      )
      .sort((a, b) => {
        if (a.favorite !== b.favorite) return a.favorite ? -1 : 1;
        return a.sortOrder - b.sortOrder;
      });
  }, [models, activeCategory, search]);

  const categoryStats = useMemo(() => {
    const stats: Record<string, number> = {};
    CATEGORIES.forEach((c) => {
      stats[c.value] = models.filter((m) => m.category === c.value && m.enabled).length;
    });
    return stats;
  }, [models]);

  function openAddSheet() {
    setEditingModel(null);
    setFormName('');
    setFormVendor('');
    setFormCategory(activeCategory);
    setFormSpeed('normal');
    setFormQuality('normal');
    setFormApiUrl('');
    setFormApiKey('');
    setSheetOpen(true);
  }

  function openEditSheet(model: IModel) {
    setEditingModel(model);
    setFormName(model.name);
    setFormVendor(model.vendor);
    setFormCategory(model.category);
    setFormSpeed(model.speed);
    setFormQuality(model.quality);
    setFormApiUrl(model.apiUrl ?? '');
    setFormApiKey(model.apiKey ?? '');
    setSheetOpen(true);
  }

  function handleSave() {
    if (!formName.trim() || !formVendor.trim()) {
      toast.error('请填写模型名称和厂商');
      return;
    }

    let updated: IModel[];
    if (editingModel) {
      updated = models.map((m) =>
        m.id === editingModel.id
          ? {
              ...m,
              name: formName.trim(),
              vendor: formVendor.trim(),
              category: formCategory,
              speed: formSpeed,
              quality: formQuality,
              apiUrl: formApiUrl.trim() || undefined,
              apiKey: formApiKey.trim() || undefined,
            }
          : m,
      );
      toast.success('模型已更新');
    } else {
      const newModel: IModel = {
        id: genId('model'),
        name: formName.trim(),
        vendor: formVendor.trim(),
        category: formCategory,
        type: 'custom',
        speed: formSpeed,
        quality: formQuality,
        status: 'available',
        favorite: false,
        enabled: true,
        sortOrder: models.length + 1,
        source: 'user',
        apiUrl: formApiUrl.trim() || undefined,
        apiKey: formApiKey.trim() || undefined,
      };
      updated = [...models, newModel];
      toast.success('模型已添加');
    }

    setModels(updated);
    saveModels(updated);
    setSheetOpen(false);
  }

  function toggleFavorite(id: string) {
    const updated = models.map((m) => (m.id === id ? { ...m, favorite: !m.favorite } : m));
    setModels(updated);
    saveModels(updated);
  }

  function toggleEnabled(id: string) {
    const updated = models.map((m) => (m.id === id ? { ...m, enabled: !m.enabled } : m));
    setModels(updated);
    saveModels(updated);
  }

  function handleDelete(id: string) {
    const updated = models.filter((m) => m.id !== id);
    setModels(updated);
    saveModels(updated);
    setDeleteId(null);
    toast.success('模型已删除');
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-primary/5">
      <div className="mx-auto max-w-7xl px-4 py-8 md:px-6 md:py-12">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="mb-8"
        >
          <div className="mb-2 flex items-center gap-2">
            <Settings2 className="size-5 text-primary" />
            <span className="text-sm font-medium text-primary">模型管理</span>
          </div>
          <h1 className="text-2xl font-bold tracking-tight md:text-3xl">AI 模型中心</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            管理所有 AI 模型配置，支持添加自定义 API
          </p>
        </motion.div>

        <div className="flex flex-col gap-6 lg:flex-row">
          {/* 左侧分类 */}
          <motion.aside
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="w-full shrink-0 lg:w-56"
          >
            <Card className="border-border/50 bg-card/50">
              <CardContent className="p-2">
                {CATEGORIES.map((cat) => {
                  const Icon = cat.icon;
                  const isActive = activeCategory === cat.value;
                  return (
                    <button
                      key={cat.value}
                      onClick={() => setActiveCategory(cat.value)}
                      className={cn(
                        'flex w-full items-center justify-between rounded-lg px-3 py-2.5 text-left text-sm transition-colors',
                        isActive
                          ? 'bg-primary/15 text-primary font-medium'
                          : 'text-muted-foreground hover:bg-accent/50 hover:text-foreground',
                      )}
                    >
                      <span className="flex items-center gap-2.5">
                        <Icon className="size-4" />
                        {cat.label}
                      </span>
                      <Badge
                        variant="secondary"
                        className={cn(
                          'h-5 text-[10px]',
                          isActive ? 'bg-primary/20 text-primary' : '',
                        )}
                      >
                        {categoryStats[cat.value] ?? 0}
                      </Badge>
                    </button>
                  );
                })}
              </CardContent>
            </Card>
          </motion.aside>

          {/* 右侧列表 */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.15 }}
            className="flex-1 min-w-0"
          >
            <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="relative w-full sm:w-72">
                <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="搜索模型名称或厂商"
                  className="pl-9"
                />
              </div>
              <Sheet open={sheetOpen} onOpenChange={setSheetOpen}>
                <SheetTrigger asChild>
                  <Button className="gap-2 shadow-lg shadow-primary/20">
                    <Plus className="size-4" />
                    添加模型
                  </Button>
                </SheetTrigger>
                <SheetContent>
                  <SheetHeader>
                    <SheetTitle>{editingModel ? '编辑模型' : '添加自定义模型'}</SheetTitle>
                    <SheetDescription>
                      配置模型的基本信息和 API 参数
                    </SheetDescription>
                  </SheetHeader>
                  <div className="space-y-4 py-6">
                    <div className="space-y-2">
                      <Label>模型名称 *</Label>
                      <Input
                        value={formName}
                        onChange={(e) => setFormName(e.target.value)}
                        placeholder="输入模型名称"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>厂商 *</Label>
                      <Input
                        value={formVendor}
                        onChange={(e) => setFormVendor(e.target.value)}
                        placeholder="如 OpenAI、Midjourney"
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <div className="space-y-2">
                        <Label>分类</Label>
                        <Select
                          value={formCategory}
                          onValueChange={(v) => setFormCategory(v as ModelCategory)}
                        >
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            {CATEGORIES.map((c) => (
                              <SelectItem key={c.value} value={c.value}>
                                {c.label}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="space-y-2">
                        <Label>速度</Label>
                        <Select
                          value={formSpeed}
                          onValueChange={(v) => setFormSpeed(v as ModelSpeed)}
                        >
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="fast">极速</SelectItem>
                            <SelectItem value="normal">标准</SelectItem>
                            <SelectItem value="slow">高质量</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </div>
                    <div className="space-y-2">
                      <Label>质量等级</Label>
                      <Select
                        value={formQuality}
                        onValueChange={(v) => setFormQuality(v as ModelQuality)}
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="high">高质量</SelectItem>
                          <SelectItem value="normal">标准</SelectItem>
                          <SelectItem value="basic">基础</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label>API 地址</Label>
                      <Input
                        value={formApiUrl}
                        onChange={(e) => setFormApiUrl(e.target.value)}
                        placeholder="https://api.example.com/v1"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>API Key</Label>
                      <Input
                        type="password"
                        value={formApiKey}
                        onChange={(e) => setFormApiKey(e.target.value)}
                        placeholder="sk-..."
                      />
                    </div>
                  </div>
                  <SheetFooter>
                    <Button variant="secondary" onClick={() => setSheetOpen(false)}>
                      取消
                    </Button>
                    <Button onClick={handleSave}>保存</Button>
                  </SheetFooter>
                </SheetContent>
              </Sheet>
            </div>

            {/* 模型卡片列表 */}
            {filteredModels.length === 0 ? (
              <Card className="border-dashed">
                <CardContent className="flex flex-col items-center justify-center py-16">
                  <Settings2 className="mb-4 size-8 text-muted-foreground" />
                  <p className="mb-4 text-sm text-muted-foreground">暂无模型</p>
                  <Button onClick={openAddSheet} className="gap-2" size="sm">
                    <Plus className="size-4" />
                    添加模型
                  </Button>
                </CardContent>
              </Card>
            ) : (
              <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                {filteredModels.map((m, i) => {
                  const status = statusConfig[m.status];
                  const StatusIcon = status.icon;
                  return (
                    <motion.div
                      key={m.id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.4, delay: 0.2 + i * 0.03 }}
                    >
                      <Card
                        className={cn(
                          'group border-border/50 bg-card/50 transition-all hover:border-primary/30 hover:bg-card',
                          !m.enabled && 'opacity-60',
                        )}
                      >
                        <CardHeader className="pb-2">
                          <div className="flex items-start justify-between gap-2">
                            <div className="min-w-0 flex-1">
                              <div className="flex items-center gap-2">
                                <button
                                  onClick={() => toggleFavorite(m.id)}
                                  className="shrink-0 transition-colors hover:scale-110"
                                >
                                  <Star
                                    className={cn(
                                      'size-4',
                                      m.favorite
                                        ? 'fill-amber-400 text-amber-400'
                                        : 'text-muted-foreground hover:text-amber-400',
                                    )}
                                  />
                                </button>
                                <CardTitle className="truncate text-sm font-semibold">
                                  {m.name}
                                </CardTitle>
                              </div>
                              <div className="mt-1 text-xs text-muted-foreground">
                                {m.vendor} · {m.type === 'built-in' ? '内置' : '自定义'}
                              </div>
                            </div>
                            <div className={`flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] ${status.bg} ${status.className}`}>
                              <StatusIcon className="size-3" />
                              {status.label}
                            </div>
                          </div>
                        </CardHeader>
                        <CardContent className="space-y-3 pb-3">
                          <div className="flex items-center gap-4 text-xs text-muted-foreground">
                            <span className="flex items-center gap-1">
                              <Zap className="size-3" />
                              {speedLabel[m.speed]}
                            </span>
                            <span className="flex items-center gap-1">
                              <Gauge className="size-3" />
                              {qualityLabel[m.quality]}
                            </span>
                          </div>
                          <div className="flex items-center justify-between pt-2 border-t border-border/40">
                            <div className="flex items-center gap-2">
                              <span className="text-xs text-muted-foreground">启用</span>
                              <Switch checked={m.enabled} onCheckedChange={() => toggleEnabled(m.id)} />
                            </div>
                            <div className="flex items-center gap-1">
                              <Button
                                size="icon"
                                variant="ghost"
                                className="size-7"
                                onClick={() => openEditSheet(m)}
                              >
                                <Pencil className="size-3.5" />
                              </Button>
                              {m.type === 'custom' && (
                                <Button
                                  size="icon"
                                  variant="ghost"
                                  className="size-7 text-destructive hover:text-destructive"
                                  onClick={() => setDeleteId(m.id)}
                                >
                                  <Trash2 className="size-3.5" />
                                </Button>
                              )}
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    </motion.div>
                  );
                })}
              </div>
            )}
          </motion.div>
        </div>
      </div>

      <AlertDialog open={!!deleteId} onOpenChange={(o) => !o && setDeleteId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>确认删除模型？</AlertDialogTitle>
            <AlertDialogDescription>
              删除后该模型配置将无法恢复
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
