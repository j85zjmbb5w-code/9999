import { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { Image as ImageIcon, Upload, Search, FolderOpen, Trash2, Plus, Grid3X3, List } from 'lucide-react';
import { toast } from 'sonner';
import { scopedStorage } from '@lark-apaas/client-toolkit-lite';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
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
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from '@/components/ui/tabs';

interface IMaterialItem {
  id: string;
  name: string;
  type: 'image' | 'audio' | 'video';
  url: string;
  size: string;
  createdAt: number;
}

const STORAGE_KEY = 'drama_materials';

const MOCK_MATERIALS: IMaterialItem[] = [
  { id: 'mat-1', name: '古风场景-庭院', type: 'image', url: '', size: '2.3MB', createdAt: Date.now() - 86400000 * 2 },
  { id: 'mat-2', name: '都市夜景-写字楼', type: 'image', url: '', size: '1.8MB', createdAt: Date.now() - 86400000 },
  { id: 'mat-3', name: '悬疑氛围-BGM', type: 'audio', url: '', size: '3.5MB', createdAt: Date.now() - 3600000 * 5 },
  { id: 'mat-4', name: '甜宠浪漫-配乐', type: 'audio', url: '', size: '4.2MB', createdAt: Date.now() - 3600000 * 3 },
  { id: 'mat-5', name: '人物立绘-女主', type: 'image', url: '', size: '1.2MB', createdAt: Date.now() - 3600000 * 8 },
  { id: 'mat-6', name: '转场特效-闪白', type: 'video', url: '', size: '5.1MB', createdAt: Date.now() - 7200000 },
];

export default function MaterialLibraryPage() {
  const [materials, setMaterials] = useState<IMaterialItem[]>([]);
  const [search, setSearch] = useState('');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    try {
      const raw = scopedStorage.getItem(STORAGE_KEY);
      if (raw) {
        setMaterials(JSON.parse(raw));
      } else {
        setMaterials(MOCK_MATERIALS);
        scopedStorage.setItem(STORAGE_KEY, JSON.stringify(MOCK_MATERIALS));
      }
    } catch {
      setMaterials(MOCK_MATERIALS);
    }
  }, []);

  function saveMaterials(items: IMaterialItem[]) {
    setMaterials(items);
    try {
      scopedStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {
      // ignore
    }
  }

  function handleUpload() {
    fileInputRef.current?.click?.();
  }

  function onFileSelected(e: React.ChangeEvent<HTMLInputElement>) {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    const newItems: IMaterialItem[] = Array.from(files).map((f, i) => ({
      id: `mat-${Date.now()}-${i}`,
      name: f.name,
      type: f.type.startsWith('image') ? 'image' : f.type.startsWith('audio') ? 'audio' : 'video',
      url: '',
      size: formatSize(f.size),
      createdAt: Date.now(),
    }));
    saveMaterials([...newItems, ...materials]);
    toast.success(`已添加 ${newItems.length} 个素材`);
    e.target.value = '';
  }

  function handleDelete(id: string) {
    saveMaterials(materials.filter((m) => m.id !== id));
    setDeleteId(null);
    toast.success('素材已删除');
  }

  function formatSize(bytes: number): string {
    if (bytes < 1024) return bytes + 'B';
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + 'KB';
    return (bytes / (1024 * 1024)).toFixed(1) + 'MB';
  }

  function formatDate(ts: number): string {
    const diff = Date.now() - ts;
    const hours = Math.floor(diff / 3600000);
    const days = Math.floor(hours / 24);
    if (hours < 1) return '刚刚';
    if (hours < 24) return `${hours}小时前`;
    if (days < 7) return `${days}天前`;
    return new Date(ts).toLocaleDateString('zh-CN');
  }

  const filtered = materials.filter((m) =>
    search ? m.name.toLowerCase().includes(search.toLowerCase()) : true,
  );

  const images = filtered.filter((m) => m.type === 'image');
  const audios = filtered.filter((m) => m.type === 'audio');
  const videos = filtered.filter((m) => m.type === 'video');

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
            <FolderOpen className="size-5 text-primary" />
            <span className="text-sm font-medium text-primary">素材库</span>
          </div>
          <h1 className="text-2xl font-bold tracking-tight md:text-3xl">我的素材</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            管理图片、音频、视频等创作素材
          </p>
        </motion.div>

        {/* 工具栏 */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
          className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between"
        >
          <div className="relative w-full sm:w-72">
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="搜索素材名称"
              className="pl-9"
            />
          </div>
          <div className="flex items-center gap-2">
            <div className="flex rounded-md border border-border/50 bg-card/50 p-0.5">
              <Button
                size="icon"
                variant={viewMode === 'grid' ? 'secondary' : 'ghost'}
                className="size-7"
                onClick={() => setViewMode('grid')}
              >
                <Grid3X3 className="size-3.5" />
              </Button>
              <Button
                size="icon"
                variant={viewMode === 'list' ? 'secondary' : 'ghost'}
                className="size-7"
                onClick={() => setViewMode('list')}
              >
                <List className="size-3.5" />
              </Button>
            </div>
            <input
              ref={fileInputRef}
              type="file"
              multiple
              accept="image/*,audio/*,video/*"
              className="hidden"
              onChange={onFileSelected}
            />
            <Button className="gap-2 shadow-lg shadow-primary/20" onClick={handleUpload}>
              <Plus className="size-4" />
              上传素材
            </Button>
          </div>
        </motion.div>

        {/* 分类标签 */}
        <Tabs defaultValue="all" className="mb-6">
          <TabsList>
            <TabsTrigger value="all">全部 ({filtered.length})</TabsTrigger>
            <TabsTrigger value="image">图片 ({images.length})</TabsTrigger>
            <TabsTrigger value="audio">音频 ({audios.length})</TabsTrigger>
            <TabsTrigger value="video">视频 ({videos.length})</TabsTrigger>
          </TabsList>

          <TabsContent value="all">
            <MaterialGrid items={filtered} viewMode={viewMode} onDelete={setDeleteId} formatDate={formatDate} />
          </TabsContent>
          <TabsContent value="image">
            <MaterialGrid items={images} viewMode={viewMode} onDelete={setDeleteId} formatDate={formatDate} />
          </TabsContent>
          <TabsContent value="audio">
            <MaterialGrid items={audios} viewMode={viewMode} onDelete={setDeleteId} formatDate={formatDate} />
          </TabsContent>
          <TabsContent value="video">
            <MaterialGrid items={videos} viewMode={viewMode} onDelete={setDeleteId} formatDate={formatDate} />
          </TabsContent>
        </Tabs>
      </div>

      <AlertDialog open={!!deleteId} onOpenChange={(o) => !o && setDeleteId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>确认删除素材？</AlertDialogTitle>
            <AlertDialogDescription>
              删除后素材将无法恢复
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

function MaterialGrid({
  items,
  viewMode,
  onDelete,
  formatDate,
}: {
  items: IMaterialItem[];
  viewMode: 'grid' | 'list';
  onDelete: (id: string) => void;
  formatDate: (ts: number) => string;
}) {
  if (items.length === 0) {
    return (
      <Card className="border-dashed">
        <CardContent className="flex flex-col items-center justify-center py-16">
          <ImageIcon className="mb-4 size-8 text-muted-foreground" />
          <p className="mb-4 text-sm text-muted-foreground">暂无素材</p>
        </CardContent>
      </Card>
    );
  }

  if (viewMode === 'list') {
    return (
      <div className="overflow-hidden rounded-xl border border-border/50 bg-card/50">
        {items.map((item, i) => (
          <motion.div
            key={item.id}
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.3, delay: i * 0.02 }}
            className="flex items-center gap-4 border-b border-border/40 px-4 py-3 last:border-b-0 hover:bg-accent/30"
          >
            <div className="flex size-10 shrink-0 items-center justify-center rounded-md bg-primary/10">
              {item.type === 'image' && <ImageIcon className="size-5 text-primary" />}
              {item.type === 'audio' && <svg className="size-5 text-primary" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M9 18V5l12-2v13" /><circle cx="6" cy="18" r="3" /><circle cx="18" cy="16" r="3" /></svg>}
              {item.type === 'video' && <svg className="size-5 text-primary" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polygon points="23 7 16 12 23 17 23 7" /><rect x="1" y="5" width="15" height="14" rx="2" ry="2" /></svg>}
            </div>
            <div className="min-w-0 flex-1">
              <div className="truncate text-sm font-medium">{item.name}</div>
              <div className="text-xs text-muted-foreground">
                {item.size} · {formatDate(item.createdAt)}
              </div>
            </div>
            <Badge variant="secondary" className="shrink-0 text-[10px]">
              {item.type === 'image' ? '图片' : item.type === 'audio' ? '音频' : '视频'}
            </Badge>
            <Button
              size="icon"
              variant="ghost"
              className="size-7 text-destructive hover:text-destructive"
              onClick={() => onDelete(item.id)}
            >
              <Trash2 className="size-3.5" />
            </Button>
          </motion.div>
        ))}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
      {items.map((item, i) => (
        <motion.div
          key={item.id}
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.3, delay: i * 0.03 }}
          whileHover={{ y: -2 }}
        >
          <Card className="group overflow-hidden border-border/50 bg-card/50 transition-all hover:border-primary/30 hover:shadow-lg hover:shadow-primary/5">
            <div className="relative aspect-square bg-gradient-to-br from-primary/10 via-purple-500/10 to-pink-500/10">
              <div className="absolute inset-0 flex items-center justify-center">
                {item.type === 'image' && <ImageIcon className="size-10 text-primary/40" />}
                {item.type === 'audio' && <svg className="size-10 text-primary/40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M9 18V5l12-2v13" /><circle cx="6" cy="18" r="3" /><circle cx="18" cy="16" r="3" /></svg>}
                {item.type === 'video' && <svg className="size-10 text-primary/40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><polygon points="23 7 16 12 23 17 23 7" /><rect x="1" y="5" width="15" height="14" rx="2" ry="2" /></svg>}
              </div>
              <Badge
                variant="secondary"
                className="absolute right-2 top-2 bg-background/60 backdrop-blur-sm text-[10px]"
              >
                {item.type === 'image' ? '图片' : item.type === 'audio' ? '音频' : '视频'}
              </Badge>
              <Button
                size="icon"
                variant="destructive"
                className="absolute right-2 bottom-2 size-7 opacity-0 transition-opacity group-hover:opacity-100"
                onClick={() => onDelete(item.id)}
              >
                <Trash2 className="size-3.5" />
              </Button>
            </div>
            <CardContent className="p-3">
              <div className="truncate text-xs font-medium">{item.name}</div>
              <div className="mt-0.5 flex items-center justify-between text-[10px] text-muted-foreground">
                <span>{item.size}</span>
                <span>{formatDate(item.createdAt)}</span>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      ))}
    </div>
  );
}
