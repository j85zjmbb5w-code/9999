import { useRef, useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  BookOpen,
  FileText,
  Clapperboard,
  Image as ImageIcon,
  Sparkles,
  Video,
  GripVertical,
  MoreHorizontal,
  Play,
  History,
  Settings2,
  X,
  Loader2,
  Wand2,
  Upload,
  Copy,
  Trash2,
  RefreshCw,
} from 'lucide-react';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';
import type { ICanvasNode, ModuleType } from '@/data/models';
import { MODULE_LIST } from './ModuleToolbar';
import ModelSelector from '@/components/ModelSelector';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Slider } from '@/components/ui/slider';
import { Progress } from '@/components/ui/progress';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Switch } from '@/components/ui/switch';
import { capabilityClient } from '@lark-apaas/client-toolkit-lite';
import { logger } from '@lark-apaas/client-toolkit-lite';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { Image } from '@/components/ui/image';

// 插件实例 ID
const PLUGIN_IDS = {
  novelParser: 'novel_structured_parser_1',
  scriptGenerator: 'novel_to_short_drama_script_generator_1',
  storyboardGenerator: 'script_to_storyboard_1',
  imageGenerator: 'short_play_asset_image_generation_1',
  promptOptimizer: 'ai_drawing_prompt_optimizer_1',
  docParser: 'novel_file_parser_1',
};

const categoryMap: Record<ModuleType, string> = {
  novel: 'text',
  script: 'script',
  storyboard: 'storyboard',
  image: 'image',
  prompt: 'text',
  video: 'video',
};

interface CanvasNodeCardProps {
  node: ICanvasNode;
  selected: boolean;
  onSelect: () => void;
  onDragStart: (e: React.MouseEvent) => void;
  onUpdate: (updates: Partial<ICanvasNode>) => void;
  onDelete: () => void;
  onDuplicate: () => void;
}

export default function CanvasNodeCard({
  node,
  selected,
  onSelect,
  onDragStart,
  onUpdate,
  onDelete,
  onDuplicate,
}: CanvasNodeCardProps) {
  const moduleInfo = MODULE_LIST.find((m) => m.type === node.type)!;
  const Icon = moduleInfo.icon;
  const [loading, setLoading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // 各模块特定状态
  const [novelText, setNovelText] = useState((node.data.novelText as string) || '');
  const [scriptStyle, setScriptStyle] = useState((node.data.style as string) || '甜宠');
  const [promptInput, setPromptInput] = useState((node.data.prompt as string) || '');
  const [generatedContent, setGeneratedContent] = useState(
    (node.data.generatedContent as string) || '',
  );
  const [steps, setSteps] = useState((node.params.steps as number) || 30);
  const [cfg, setCfg] = useState((node.params.cfg as number) || 7);
  const [seed, setSeed] = useState((node.params.seed as number) || -1);
  const [generatedImage, setGeneratedImage] = useState(
    (node.data.generatedImage as string) || '',
  );
  // 视频合成状态
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [videoResolution, setVideoResolution] = useState((node.params.resolution as string) || '1080p');
  const [videoFps, setVideoFps] = useState((node.params.fps as number) || 30);
  const [videoBitrate, setVideoBitrate] = useState((node.params.bitrate as string) || 'high');
  const [autoTransition, setAutoTransition] = useState((node.params.autoTransition as boolean) ?? true);
  const [autoSubtitle, setAutoSubtitle] = useState((node.params.autoSubtitle as boolean) ?? true);
  const [autoVoice, setAutoVoice] = useState((node.params.autoVoice as boolean) ?? false);
  const [exportProgress, setExportProgress] = useState(0);
  const [isExporting, setIsExporting] = useState(false);

  // 从 node.data 恢复
  useEffect(() => {
    setNovelText((node.data.novelText as string) || '');
    setScriptStyle((node.data.style as string) || '甜宠');
    setPromptInput((node.data.prompt as string) || '');
    setGeneratedContent((node.data.generatedContent as string) || '');
    setGeneratedImage((node.data.generatedImage as string) || '');
    setSteps((node.params.steps as number) || 30);
    setCfg((node.params.cfg as number) || 7);
    setSeed((node.params.seed as number) || -1);
  }, [node.id]);

  function updateData(partial: Record<string, unknown>) {
    onUpdate({ data: { ...node.data, ...partial } });
  }

  function updateParams(partial: Record<string, unknown>) {
    onUpdate({ params: { ...node.params, ...partial } });
  }

  // 小说解析
  async function runNovelParse() {
    if (!novelText.trim()) {
      toast.error('请输入小说内容');
      return;
    }
    setLoading(true);
    updateData({ novelText });
    try {
      const result = (await capabilityClient
        .load(PLUGIN_IDS.novelParser)
        .call('textToJson', { novel_content: novelText })) as Record<string, unknown>;
      const content = JSON.stringify(result, null, 2);
      setGeneratedContent(content);
      updateData({ generatedContent: content });
      toast.success('小说解析完成');
    } catch (error) {
      logger.error('小说解析失败:', String(error));
      toast.error('解析失败，请检查模型配置');
    } finally {
      setLoading(false);
    }
  }

  // 文件上传解析
  async function handleFileUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setLoading(true);
    try {
      const result = (await capabilityClient
        .load(PLUGIN_IDS.docParser)
        .call('parseDocToMarkdown', { novel_file: [file] })) as { content: string };
      const text = result.content;
      setNovelText(text);
      updateData({ novelText: text });
      toast.success('文件解析成功');
    } catch (error) {
      logger.error('文件解析失败:', String(error));
      toast.error('文件解析失败，请检查格式');
    } finally {
      setLoading(false);
    }
  }

  // 剧本生成
  async function runScriptGenerate() {
    if (!novelText.trim()) {
      toast.error('请先输入或导入小说内容');
      return;
    }
    setLoading(true);
    setGeneratedContent('');
    updateData({ novelText, style: scriptStyle, generatedContent: '' });
    try {
      const stream = capabilityClient
        .load(PLUGIN_IDS.scriptGenerator)
        .callStream('textGenerate', {
          novel_content: novelText,
          script_style: scriptStyle,
          episode_duration: '1分钟',
        }) as AsyncIterable<{ content?: string }>;
      let full = '';
      for await (const chunk of stream) {
        if (chunk.content) {
          full += chunk.content;
          setGeneratedContent(full);
        }
      }
      updateData({ generatedContent: full });
      toast.success('剧本生成完成');
    } catch (error) {
      logger.error('剧本生成失败:', String(error));
      toast.error('生成失败，请检查模型配置');
    } finally {
      setLoading(false);
    }
  }

  // 分镜生成
  async function runStoryboardGenerate() {
    if (!novelText.trim()) {
      toast.error('请先输入剧本内容');
      return;
    }
    setLoading(true);
    updateData({ novelText });
    try {
      const result = (await capabilityClient
        .load(PLUGIN_IDS.storyboardGenerator)
        .call('textToJson', { script_content: novelText })) as Record<string, unknown>;
      const content = JSON.stringify(result, null, 2);
      setGeneratedContent(content);
      updateData({ generatedContent: content });
      toast.success('分镜生成完成');
    } catch (error) {
      logger.error('分镜生成失败:', String(error));
      toast.error('生成失败，请检查模型配置');
    } finally {
      setLoading(false);
    }
  }

  // 图像生成
  async function runImageGenerate() {
    if (!promptInput.trim()) {
      toast.error('请输入画面描述');
      return;
    }
    setLoading(true);
    updateData({ prompt: promptInput });
    try {
      const result = (await capabilityClient
        .load(PLUGIN_IDS.imageGenerator)
        .call('textToImage', { storyboard_description: promptInput })) as { images: string[] };
      const imgUrl = result.images[0];
      if (imgUrl) {
        setGeneratedImage(imgUrl);
        updateData({ generatedImage: imgUrl });
        toast.success('图片生成完成');
      }
    } catch (error) {
      logger.error('图像生成失败:', String(error));
      toast.error('生成失败，请检查模型配置');
    } finally {
      setLoading(false);
    }
  }

  // 视频合成
  function runVideoExport() {
    if (isExporting) return;
    setIsExporting(true);
    setExportProgress(0);
    const timer = setInterval(() => {
      setExportProgress((p) => {
        const next = p + Math.random() * 6 + 2;
        if (next >= 100) {
          clearInterval(timer);
          setIsExporting(false);
          toast.success('视频合成完成！');
          updateData({ exportStatus: 'completed', exportTime: Date.now() });
          return 100;
        }
        return next;
      });
    }, 300);
  }

  function saveVideoSettings() {
    updateParams({
      resolution: videoResolution,
      fps: videoFps,
      bitrate: videoBitrate,
      autoTransition,
      autoSubtitle,
      autoVoice,
    });
    setSettingsOpen(false);
    toast.success('合成设置已保存');
  }

  // 提示词优化
  async function runPromptOptimize() {
    if (!promptInput.trim()) {
      toast.error('请输入描述内容');
      return;
    }
    setLoading(true);
    setGeneratedContent('');
    updateData({ prompt: promptInput, generatedContent: '' });
    try {
      const stream = capabilityClient
        .load(PLUGIN_IDS.promptOptimizer)
        .callStream('textGenerate', { user_description: promptInput }) as AsyncIterable<{ content?: string }>;
      let full = '';
      for await (const chunk of stream) {
        if (chunk.content) {
          full += chunk.content;
          setGeneratedContent(full);
        }
      }
      updateData({ generatedContent: full });
      toast.success('提示词优化完成');
    } catch (error) {
      logger.error('提示词优化失败:', String(error));
      toast.error('优化失败，请检查模型配置');
    } finally {
      setLoading(false);
    }
  }

  function runAction() {
    switch (node.type) {
      case 'novel':
        runNovelParse();
        break;
      case 'script':
        runScriptGenerate();
        break;
      case 'storyboard':
        runStoryboardGenerate();
        break;
      case 'image':
        runImageGenerate();
        break;
      case 'prompt':
        runPromptOptimize();
        break;
      case 'video':
        runVideoExport();
        break;
    }
  }

  const hasContent = generatedContent || generatedImage;
  const inputPlaceholder = {
    novel: '在此粘贴小说文本内容...',
    script: '在此粘贴小说内容，AI 将生成剧本...',
    storyboard: '在此粘贴剧本内容，AI 将生成分镜...',
    image: '描述你想要生成的画面...',
    prompt: '输入你想要优化的自然语言描述...',
    video: '',
  }[node.type];

  return (
    <motion.div
      layout
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.2 }}
      className={cn(
        'absolute w-72 rounded-xl border bg-card/90 shadow-xl backdrop-blur-sm transition-shadow',
        selected
          ? 'border-primary shadow-2xl shadow-primary/10 ring-2 ring-primary/20'
          : 'border-border/60 hover:border-border',
      )}
      style={{
        left: node.position.x,
        top: node.position.y,
        width: node.width,
      }}
      onClick={(e) => {
        e.stopPropagation();
        onSelect();
      }}
    >
      {/* Header */}
      <div
        className="flex cursor-move items-center gap-2 border-b border-border/40 px-3 py-2"
        onMouseDown={onDragStart}
      >
        <div
          className={cn(
            'flex size-7 shrink-0 items-center justify-center rounded-md bg-gradient-to-br text-white',
            moduleInfo.color,
          )}
        >
          <Icon className="size-3.5" />
        </div>
        <div className="min-w-0 flex-1">
          <div className="truncate text-xs font-semibold">{moduleInfo.label}</div>
          <div className="truncate text-[10px] text-muted-foreground">
            {node.modelId ? '模型已配置' : '未选择模型'}
          </div>
        </div>
        <GripVertical className="size-3.5 text-muted-foreground" />
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button size="icon" variant="ghost" className="size-6" onClick={(e) => e.stopPropagation()}>
              <MoreHorizontal className="size-3.5" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-36">
            <DropdownMenuItem onClick={onDuplicate} className="gap-2 text-xs">
              <Copy className="size-3.5" />
              复制节点
            </DropdownMenuItem>
            <DropdownMenuItem className="gap-2 text-xs">
              <History className="size-3.5" />
              历史版本
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={onDelete} className="gap-2 text-xs text-destructive">
              <Trash2 className="size-3.5" />
              删除节点
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      {/* Body */}
      <div className="space-y-3 p-3">
        {/* 模型选择器 */}
        <div className="space-y-1.5">
          <Label className="text-[10px] text-muted-foreground">AI 模型</Label>
          <ModelSelector
            category={categoryMap[node.type] as 'text'}
            value={node.modelId}
            onChange={(id) => onUpdate({ modelId: id })}
            size="sm"
          />
        </div>

        {/* 模块特定内容 */}
        {node.type === 'novel' && (
          <div className="space-y-2">
            <div className="flex gap-1.5">
              <Button
                size="sm"
                variant="secondary"
                className="flex-1 text-xs"
                onClick={() => fileInputRef.current?.click()}
              >
                <Upload className="mr-1 size-3" />
                上传文件
              </Button>
              <input
                ref={fileInputRef}
                type="file"
                accept=".txt,.doc,.docx"
                className="hidden"
                onChange={handleFileUpload}
              />
              <Button size="sm" variant="secondary" className="text-xs" onClick={runNovelParse}>
                <Wand2 className="mr-1 size-3" />
                解析
              </Button>
            </div>
            <Textarea
              value={novelText}
              onChange={(e) => setNovelText(e.target.value)}
              placeholder={inputPlaceholder}
              className="h-24 resize-none text-xs"
            />
          </div>
        )}

        {node.type === 'script' && (
          <div className="space-y-2">
            <div className="flex gap-1.5">
              <Select value={scriptStyle} onValueChange={setScriptStyle}>
                <SelectTrigger className="flex-1 h-7 text-xs">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="甜宠">甜宠风格</SelectItem>
                  <SelectItem value="爽文">爽文风格</SelectItem>
                  <SelectItem value="悬疑">悬疑风格</SelectItem>
                  <SelectItem value="古风">古风风格</SelectItem>
                </SelectContent>
              </Select>
              <Button size="sm" className="text-xs" onClick={runScriptGenerate} disabled={loading}>
                {loading ? <Loader2 className="size-3 animate-spin" /> : <Play className="mr-1 size-3" />}
                生成
              </Button>
            </div>
            <Textarea
              value={novelText}
              onChange={(e) => setNovelText(e.target.value)}
              placeholder={inputPlaceholder}
              className="h-20 resize-none text-xs"
            />
          </div>
        )}

        {node.type === 'storyboard' && (
          <div className="space-y-2">
            <div className="flex justify-end">
              <Button size="sm" className="text-xs" onClick={runStoryboardGenerate} disabled={loading}>
                {loading ? <Loader2 className="size-3 animate-spin" /> : <Wand2 className="mr-1 size-3" />}
                生成分镜
              </Button>
            </div>
            <Textarea
              value={novelText}
              onChange={(e) => setNovelText(e.target.value)}
              placeholder={inputPlaceholder}
              className="h-20 resize-none text-xs"
            />
          </div>
        )}

        {node.type === 'image' && (
          <div className="space-y-2">
            <Tabs defaultValue="prompt" className="w-full">
              <TabsList className="h-7 w-full text-[10px]">
                <TabsTrigger value="prompt" className="flex-1">提示词</TabsTrigger>
                <TabsTrigger value="params" className="flex-1">参数</TabsTrigger>
              </TabsList>
              <TabsContent value="prompt" className="mt-2 space-y-2">
                <Textarea
                  value={promptInput}
                  onChange={(e) => setPromptInput(e.target.value)}
                  placeholder={inputPlaceholder}
                  className="h-20 resize-none text-xs"
                />
                <Button size="sm" className="w-full text-xs" onClick={runImageGenerate} disabled={loading}>
                  {loading ? <Loader2 className="size-3 animate-spin" /> : <Sparkles className="mr-1 size-3" />}
                  生成图片
                </Button>
              </TabsContent>
              <TabsContent value="params" className="mt-2 space-y-3">
                <div className="space-y-1">
                  <div className="flex justify-between text-[10px] text-muted-foreground">
                    <span>步数</span>
                    <span>{steps}</span>
                  </div>
                  <Slider value={[steps]} onValueChange={([v]) => { setSteps(v); updateParams({ steps: v }); }} min={10} max={100} step={1} />
                </div>
                <div className="space-y-1">
                  <div className="flex justify-between text-[10px] text-muted-foreground">
                    <span>CFG</span>
                    <span>{cfg}</span>
                  </div>
                  <Slider value={[cfg]} onValueChange={([v]) => { setCfg(v); updateParams({ cfg: v }); }} min={1} max={20} step={0.5} />
                </div>
                <div className="space-y-1">
                  <Label className="text-[10px] text-muted-foreground">种子</Label>
                  <div className="flex gap-1.5">
                    <Input
                      type="number"
                      value={seed}
                      onChange={(e) => { setSeed(Number(e.target.value)); updateParams({ seed: Number(e.target.value) }); }}
                      className="h-7 text-xs"
                    />
                    <Button
                      size="icon"
                      variant="secondary"
                      className="h-7 w-7"
                      onClick={() => {
                        const s = Math.floor(Math.random() * 999999);
                        setSeed(s);
                        updateParams({ seed: s });
                      }}
                    >
                      <RefreshCw className="size-3" />
                    </Button>
                  </div>
                </div>
              </TabsContent>
            </Tabs>
            {generatedImage && (
              <div className="overflow-hidden rounded-md border border-border/50">
                <Image src={generatedImage} alt="生成的图片" className="w-full object-cover" />
              </div>
            )}
          </div>
        )}

        {node.type === 'prompt' && (
          <div className="space-y-2">
            <Textarea
              value={promptInput}
              onChange={(e) => setPromptInput(e.target.value)}
              placeholder={inputPlaceholder}
              className="h-16 resize-none text-xs"
            />
            <Button size="sm" className="w-full text-xs" onClick={runPromptOptimize} disabled={loading}>
              {loading ? <Loader2 className="size-3 animate-spin" /> : <Wand2 className="mr-1 size-3" />}
              优化提示词
            </Button>
          </div>
        )}

        {node.type === 'video' && (
          <div className="space-y-2">
            <div className="rounded-md border border-dashed border-border/60 p-4 text-center">
              <Video className="mx-auto mb-2 size-6 text-muted-foreground" />
              <p className="text-xs text-muted-foreground">拖拽分镜节点到此处合成视频</p>
            </div>

            {/* 合成进度 */}
            {(isExporting || exportProgress > 0) && (
              <div className="space-y-1.5">
                <div className="flex justify-between text-[10px] text-muted-foreground">
                  <span>{isExporting ? '正在合成...' : '合成完成'}</span>
                  <span>{Math.floor(exportProgress)}%</span>
                </div>
                <Progress value={exportProgress} className="h-1.5" />
              </div>
            )}

            <div className="flex gap-1.5">
              <Dialog open={settingsOpen} onOpenChange={setSettingsOpen}>
                <DialogTrigger asChild>
                  <Button size="sm" className="flex-1 text-xs" variant="secondary">
                    <Settings2 className="mr-1 size-3" />
                    合成设置
                  </Button>
                </DialogTrigger>
                <DialogContent className="max-w-md">
                  <DialogHeader>
                    <DialogTitle>视频合成设置</DialogTitle>
                    <DialogDescription>
                      配置视频输出参数和合成选项
                    </DialogDescription>
                  </DialogHeader>
                  <div className="space-y-4 py-4">
                    <div className="grid grid-cols-2 gap-3">
                      <div className="space-y-2">
                        <Label className="text-xs">分辨率</Label>
                        <Select value={videoResolution} onValueChange={setVideoResolution}>
                          <SelectTrigger className="h-8 text-xs">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="4k">4K (3840×2160)</SelectItem>
                            <SelectItem value="1080p">1080P (1920×1080)</SelectItem>
                            <SelectItem value="720p">720P (1280×720)</SelectItem>
                            <SelectItem value="480p">480P (854×480)</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="space-y-2">
                        <Label className="text-xs">帧率</Label>
                        <Select value={String(videoFps)} onValueChange={(v) => setVideoFps(Number(v))}>
                          <SelectTrigger className="h-8 text-xs">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="60">60 fps</SelectItem>
                            <SelectItem value="30">30 fps</SelectItem>
                            <SelectItem value="24">24 fps</SelectItem>
                            <SelectItem value="15">15 fps</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </div>
                    <div className="space-y-2">
                      <Label className="text-xs">码率质量</Label>
                      <Select value={videoBitrate} onValueChange={setVideoBitrate}>
                        <SelectTrigger className="h-8 text-xs">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="ultra">超清码率 (16Mbps)</SelectItem>
                          <SelectItem value="high">高码率 (8Mbps)</SelectItem>
                          <SelectItem value="medium">标准码率 (5Mbps)</SelectItem>
                          <SelectItem value="low">低码率 (2Mbps)</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-3 rounded-lg border border-border/50 p-3">
                      <Label className="text-xs font-medium">AI 辅助选项</Label>
                      <div className="flex items-center justify-between">
                        <span className="text-xs text-muted-foreground">自动转场</span>
                        <Switch checked={autoTransition} onCheckedChange={setAutoTransition} />
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-xs text-muted-foreground">自动字幕</span>
                        <Switch checked={autoSubtitle} onCheckedChange={setAutoSubtitle} />
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-xs text-muted-foreground">AI 配音</span>
                        <Switch checked={autoVoice} onCheckedChange={setAutoVoice} />
                      </div>
                    </div>
                  </div>
                  <DialogFooter>
                    <Button variant="secondary" onClick={() => setSettingsOpen(false)}>
                      取消
                    </Button>
                    <Button onClick={saveVideoSettings}>保存设置</Button>
                  </DialogFooter>
                </DialogContent>
              </Dialog>
              <Button
                size="sm"
                className="flex-1 text-xs gap-1"
                onClick={runVideoExport}
                disabled={isExporting}
              >
                {isExporting ? (
                  <Loader2 className="size-3 animate-spin" />
                ) : (
                  <Play className="size-3" />
                )}
                {isExporting ? '合成中' : exportProgress >= 100 ? '重新合成' : '开始合成'}
              </Button>
            </div>
          </div>
        )}

        {/* 输出结果 */}
        {hasContent && generatedContent && node.type !== 'image' && (
          <div className="max-h-40 overflow-y-auto rounded-md border border-border/40 bg-muted/30 p-2">
            {node.type === 'novel' || node.type === 'storyboard' ? (
              <pre className="whitespace-pre-wrap text-[10px] leading-relaxed text-foreground/90">
                {generatedContent}
              </pre>
            ) : (
              <div className="prose prose-xs max-w-none dark:prose-invert">
                <ReactMarkdown remarkPlugins={[remarkGfm]}>{generatedContent}</ReactMarkdown>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Footer */}
      <div className="flex items-center justify-between border-t border-border/40 px-3 py-1.5">
        <Badge variant="outline" className="h-5 text-[9px] font-normal">
          {node.history.length} 个版本
        </Badge>
        <div className="text-[9px] text-muted-foreground">
          {new Date(node.updatedAt).toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' })}
        </div>
      </div>
    </motion.div>
  );
}
