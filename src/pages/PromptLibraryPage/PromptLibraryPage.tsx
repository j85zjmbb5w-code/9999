import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  MessageSquare,
  Search,
  Plus,
  Star,
  Copy,
  Trash2,
  Edit3,
  Tag,
  BookOpen,
  Sparkles,
} from 'lucide-react';
import { toast } from 'sonner';
import { scopedStorage } from '@lark-apaas/client-toolkit-lite';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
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
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from '@/components/ui/tabs';

interface IPromptTemplate {
  id: string;
  name: string;
  category: 'novel' | 'script' | 'storyboard' | 'image' | 'prompt';
  content: string;
  negative?: string;
  tags: string[];
  favorite: boolean;
  createdAt: number;
}

const STORAGE_KEY = 'drama_prompts';

const MOCK_PROMPTS: IPromptTemplate[] = [
  {
    id: 'prompt-1',
    name: '古风庭院场景',
    category: 'image',
    content: 'ancient Chinese courtyard, elegant architecture, red lanterns, plum blossom trees, moonlight, cinematic lighting, ultra detailed, 8k quality, masterpiece',
    negative: 'modern buildings, ugly, deformed, low quality, blurry',
    tags: ['古风', '场景', '夜景'],
    favorite: true,
    createdAt: Date.now() - 86400000 * 3,
  },
  {
    id: 'prompt-2',
    name: '都市霸总特写',
    category: 'image',
    content: 'handsome young businessman, sharp suit, modern office, city skyline background, dramatic lighting, close-up portrait, cinematic, ultra realistic',
    negative: 'cartoon, anime, ugly, deformed, low resolution',
    tags: ['都市', '人物', '写实'],
    favorite: true,
    createdAt: Date.now() - 86400000 * 2,
  },
  {
    id: 'prompt-3',
    name: '甜宠剧本模板',
    category: 'script',
    content: '甜宠风格短剧剧本，男女主角互动甜蜜，有误会有和解，节奏轻快，每集结尾留悬念，台词口语化接地气，人物性格鲜明',
    tags: ['甜宠', '剧本', '模板'],
    favorite: false,
    createdAt: Date.now() - 86400000,
  },
  {
    id: 'prompt-4',
    name: '悬疑氛围分镜',
    category: 'storyboard',
    content: '悬疑风格分镜，多用低角度仰拍、阴影构图、慢推镜头，色调偏冷，营造紧张压抑氛围，每个镜头有明确叙事目的',
    tags: ['悬疑', '分镜', '电影感'],
    favorite: false,
    createdAt: Date.now() - 3600000 * 5,
  },
  {
    id: 'prompt-5',
    name: '小说人物提取',
    category: 'novel',
    content: '从小说中提取主要人物，包括姓名、身份、性格特点、外貌描述、人物关系、关键剧情节点，按重要程度排序',
    tags: ['小说', '人物', '提取'],
    favorite: true,
    createdAt: Date.now() - 3600000 * 10,
  },
  {
    id: 'prompt-6',
    name: '通用画质增强',
    category: 'prompt',
    content: 'masterpiece, best quality, ultra detailed, 8k resolution, sharp focus, depth of field, professional photography, cinematic lighting',
    negative: 'low quality, blurry, pixelated, jpeg artifacts, ugly, deformed',
    tags: ['画质', '通用', '增强'],
    favorite: false,
    createdAt: Date.now() - 7200000,
  },
];

const categoryLabels: Record<string, string> = {
  novel: '小说解析',
  script: '剧本生成',
  storyboard: '分镜生成',
  image: 'AI 绘图',
  prompt: '提示词',
};

const categoryIcons: Record<string, typeof BookOpen> = {
  novel: BookOpen,
  script: MessageSquare,
  storyboard: Sparkles,
  image: Sparkles,
  prompt: Tag,
};

export default function PromptLibraryPage() {
  const [prompts, setPrompts] = useState<IPromptTemplate[]>([]);
  const [search, setSearch] = useState('');
  const [filterCategory, setFilterCategory] = useState('all');
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<IPromptTemplate | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const [formName, setFormName] = useState('');
  const [formCategory, setFormCategory] = useState<'novel' | 'script' | 'storyboard' | 'image' | 'prompt'>('image');
  const [formContent, setFormContent] = useState('');
  const [formNegative, setFormNegative] = useState('');
  const [formTags, setFormTags] = useState('');

  useEffect(() => {
    try {
      const raw = scopedStorage.getItem(STORAGE_KEY);
      if (raw) {
        setPrompts(JSON.parse(raw));
      } else {
        setPrompts(MOCK_PROMPTS);
        scopedStorage.setItem(STORAGE_KEY, JSON.stringify(MOCK_PROMPTS));
      }
    } catch {
      setPrompts(MOCK_PROMPTS);
    }
  }, []);

  function savePrompts(items: IPromptTemplate[]) {
    setPrompts(items);
    try {
      scopedStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {
      // ignore
    }
  }

  function openAddDialog() {
    setEditing(null);
    setFormName('');
    setFormCategory('image');
    setFormContent('');
    setFormNegative('');
    setFormTags('');
    setDialogOpen(true);
  }

  function openEditDialog(prompt: IPromptTemplate) {
    setEditing(prompt);
    setFormName(prompt.name);
    setFormCategory(prompt.category);
    setFormContent(prompt.content);
    setFormNegative(prompt.negative ?? '');
    setFormTags(prompt.tags.join(', '));
    setDialogOpen(true);
  }

  function handleSave() {
    if (!formName.trim() || !formContent.trim()) {
      toast.error('请填写名称和内容');
      return;
    }
    const tags = formTags
      .split(/[,，]/)
      .map((t) => t.trim())
      .filter(Boolean);

    let updated: IPromptTemplate[];
    if (editing) {
      updated = prompts.map((p) =>
        p.id === editing.id
          ? { ...p, name: formName.trim(), category: formCategory, content: formContent.trim(), negative: formNegative.trim() || undefined, tags }
          : p,
      );
      toast.success('提示词已更新');
    } else {
      const newPrompt: IPromptTemplate = {
        id: `prompt-${Date.now()}`,
        name: formName.trim(),
        category: formCategory,
        content: formContent.trim(),
        negative: formNegative.trim() || undefined,
        tags,
        favorite: false,
        createdAt: Date.now(),
      };
      updated = [newPrompt, ...prompts];
      toast.success('提示词已添加');
    }
    savePrompts(updated);
    setDialogOpen(false);
  }

  function toggleFavorite(id: string) {
    savePrompts(prompts.map((p) => (p.id === id ? { ...p, favorite: !p.favorite } : p)));
  }

  function handleCopy(content: string) {
    navigator.clipboard.writeText(content).then(() => {
      toast.success('已复制到剪贴板');
    });
  }

  function handleDelete(id: string) {
    savePrompts(prompts.filter((p) => p.id !== id));
    setDeleteId(null);
    toast.success('提示词已删除');
  }

  const filtered = prompts.filter((p) => {
    const matchSearch = search
      ? p.name.toLowerCase().includes(search.toLowerCase()) ||
        p.content.toLowerCase().includes(search.toLowerCase()) ||
        p.tags.some((t) => t.toLowerCase().includes(search.toLowerCase()))
      : true;
    const matchCategory = filterCategory === 'all' || p.category === filterCategory;
    return matchSearch && matchCategory;
  });

  const favoriteItems = filtered.filter((p) => p.favorite);
  const otherItems = filtered.filter((p) => !p.favorite);

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-primary/5">
      <div className="mx-auto max-w-7xl px-4 py-8 md:px-6 md:py-12">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="mb-8"
        >
          <div className="mb-2 flex items-center gap-2">
            <MessageSquare className="size-5 text-primary" />
            <span className="text-sm font-medium text-primary">提示词库</span>
          </div>
          <h1 className="text-2xl font-bold tracking-tight md:text-3xl">提示词模板</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            管理和复用你的 AI 提示词模板，提升创作效率
          </p>
        </motion.div>

        {/* 工具栏 */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
          className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between"
        >
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
            <div className="relative w-full sm:w-64">
              <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="搜索提示词..."
                className="pl-9"
              />
            </div>
            <Select value={filterCategory} onValueChange={setFilterCategory}>
              <SelectTrigger className="w-full sm:w-36">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">全部分类</SelectItem>
                <SelectItem value="novel">小说解析</SelectItem>
                <SelectItem value="script">剧本生成</SelectItem>
                <SelectItem value="storyboard">分镜生成</SelectItem>
                <SelectItem value="image">AI 绘图</SelectItem>
                <SelectItem value="prompt">提示词</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
            <DialogTrigger asChild>
              <Button className="gap-2 shadow-lg shadow-primary/20" onClick={openAddDialog}>
                <Plus className="size-4" />
                新建提示词
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-lg">
              <DialogHeader>
                <DialogTitle>{editing ? '编辑提示词' : '新建提示词'}</DialogTitle>
                <DialogDescription>
                  创建或编辑提示词模板，支持分类和标签管理
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-4 py-4 max-h-[70vh] overflow-y-auto">
                <div className="space-y-2">
                  <Label>名称 *</Label>
                  <Input
                    value={formName}
                    onChange={(e) => setFormName(e.target.value)}
                    placeholder="输入提示词名称"
                  />
                </div>
                <div className="space-y-2">
                  <Label>分类</Label>
                  <Select value={formCategory} onValueChange={(v) => setFormCategory(v as typeof formCategory)}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="novel">小说解析</SelectItem>
                      <SelectItem value="script">剧本生成</SelectItem>
                      <SelectItem value="storyboard">分镜生成</SelectItem>
                      <SelectItem value="image">AI 绘图</SelectItem>
                      <SelectItem value="prompt">提示词</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>正向提示词 *</Label>
                  <Textarea
                    value={formContent}
                    onChange={(e) => setFormContent(e.target.value)}
                    placeholder="输入正向提示词内容..."
                    className="min-h-[100px] resize-y"
                  />
                </div>
                <div className="space-y-2">
                  <Label>负向提示词（可选）</Label>
                  <Textarea
                    value={formNegative}
                    onChange={(e) => setFormNegative(e.target.value)}
                    placeholder="输入负向提示词内容..."
                    className="min-h-[60px] resize-y"
                  />
                </div>
                <div className="space-y-2">
                  <Label>标签（逗号分隔）</Label>
                  <Input
                    value={formTags}
                    onChange={(e) => setFormTags(e.target.value)}
                    placeholder="如: 古风, 场景, 夜景"
                  />
                </div>
              </div>
              <DialogFooter>
                <Button variant="secondary" onClick={() => setDialogOpen(false)}>
                  取消
                </Button>
                <Button onClick={handleSave}>保存</Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </motion.div>

        {/* 提示词列表 */}
        <Tabs defaultValue="all" className="mb-6">
          <TabsList>
            <TabsTrigger value="all">全部 ({filtered.length})</TabsTrigger>
            <TabsTrigger value="favorite">收藏 ({favoriteItems.length})</TabsTrigger>
          </TabsList>
          <TabsContent value="all">
            <PromptList
              items={filtered}
              onEdit={openEditDialog}
              onDelete={setDeleteId}
              onCopy={handleCopy}
              onFavorite={toggleFavorite}
            />
          </TabsContent>
          <TabsContent value="favorite">
            <PromptList
              items={favoriteItems}
              onEdit={openEditDialog}
              onDelete={setDeleteId}
              onCopy={handleCopy}
              onFavorite={toggleFavorite}
            />
          </TabsContent>
        </Tabs>
      </div>

      <AlertDialog open={!!deleteId} onOpenChange={(o) => !o && setDeleteId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>确认删除提示词？</AlertDialogTitle>
            <AlertDialogDescription>
              删除后提示词模板将无法恢复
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

function PromptList({
  items,
  onEdit,
  onDelete,
  onCopy,
  onFavorite,
}: {
  items: IPromptTemplate[];
  onEdit: (p: IPromptTemplate) => void;
  onDelete: (id: string) => void;
  onCopy: (content: string) => void;
  onFavorite: (id: string) => void;
}) {
  if (items.length === 0) {
    return (
      <Card className="border-dashed">
        <CardContent className="flex flex-col items-center justify-center py-16">
          <MessageSquare className="mb-4 size-8 text-muted-foreground" />
          <p className="mb-4 text-sm text-muted-foreground">暂无提示词模板</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
      {items.map((item, i) => {
        const Icon = categoryIcons[item.category] ?? MessageSquare;
        return (
          <motion.div
            key={item.id}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: i * 0.03 }}
            whileHover={{ y: -2 }}
          >
            <Card className="group h-full border-border/50 bg-card/50 transition-all hover:border-primary/30 hover:shadow-lg hover:shadow-primary/5">
              <CardHeader className="pb-2">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex min-w-0 items-center gap-2">
                    <div className="flex size-7 shrink-0 items-center justify-center rounded-md bg-primary/15 text-primary">
                      <Icon className="size-3.5" />
                    </div>
                    <CardTitle className="truncate text-sm font-semibold">{item.name}</CardTitle>
                  </div>
                  <button
                    onClick={() => onFavorite(item.id)}
                    className="shrink-0 transition-colors hover:scale-110"
                  >
                    <Star
                      className={cn(
                        'size-4',
                        item.favorite
                          ? 'fill-amber-400 text-amber-400'
                          : 'text-muted-foreground hover:text-amber-400',
                      )}
                    />
                  </button>
                </div>
                <div className="flex items-center gap-2">
                  <Badge variant="secondary" className="h-5 text-[10px]">
                    {categoryLabels[item.category]}
                  </Badge>
                  {item.tags.slice(0, 2).map((tag) => (
                    <Badge key={tag} variant="outline" className="h-5 text-[10px] font-normal">
                      {tag}
                    </Badge>
                  ))}
                </div>
              </CardHeader>
              <CardContent className="space-y-3 pb-3">
                <div>
                  <div className="mb-1 text-[10px] font-medium text-muted-foreground">正向</div>
                  <div className="line-clamp-3 rounded-md bg-muted/30 p-2 text-xs leading-relaxed">
                    {item.content}
                  </div>
                </div>
                {item.negative && (
                  <div>
                    <div className="mb-1 text-[10px] font-medium text-muted-foreground">负向</div>
                    <div className="line-clamp-2 rounded-md bg-destructive/5 p-2 text-xs leading-relaxed text-destructive/80">
                      {item.negative}
                    </div>
                  </div>
                )}
                <div className="flex items-center gap-1.5 pt-1">
                  <Button
                    size="sm"
                    variant="secondary"
                    className="flex-1 h-7 text-xs gap-1"
                    onClick={() => onCopy(item.content)}
                  >
                    <Copy className="size-3" />
                    复制
                  </Button>
                  <Button
                    size="icon"
                    variant="ghost"
                    className="size-7"
                    onClick={() => onEdit(item)}
                  >
                    <Edit3 className="size-3.5" />
                  </Button>
                  <Button
                    size="icon"
                    variant="ghost"
                    className="size-7 text-destructive hover:text-destructive"
                    onClick={() => onDelete(item.id)}
                  >
                    <Trash2 className="size-3.5" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        );
      })}
    </div>
  );
}
