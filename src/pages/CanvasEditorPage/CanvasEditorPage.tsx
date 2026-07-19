import { useState, useEffect, useRef, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  ZoomIn,
  ZoomOut,
  Maximize2,
  Undo2,
  Redo2,
  Grid3X3,
  ArrowLeft,
  Settings2,
  MousePointer2,
  Hand,
} from 'lucide-react';
import { toast } from 'sonner';
import type { ICanvasNode, ICanvasData, IProject, ModuleType } from '@/data/models';
import { getProject, getCanvasData, saveCanvasData, getModelPrefs, saveModelPref, updateProject, genId } from '@/lib/storage';
import { cn } from '@/lib/utils';
import ModuleToolbar from './ModuleToolbar';
import CanvasNodeCard from './CanvasNodeCard';
import Timeline from './Timeline';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';

const NODE_WIDTH = 288;
const NODE_HEIGHT = 320;

export default function CanvasEditorPage() {
  const { projectId } = useParams<{ projectId: string }>();
  const navigate = useNavigate();
  const canvasRef = useRef<HTMLDivElement>(null);
  const [project, setProject] = useState<IProject | null>(null);
  const [canvasData, setCanvasData] = useState<ICanvasData>({
    nodes: [],
    edges: [],
    viewport: { x: 0, y: 0, zoom: 1 },
  });
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [isPanning, setIsPanning] = useState(false);
  const [isDraggingNode, setIsDraggingNode] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
  const [nodeDragStart, setNodeDragStart] = useState({ x: 0, y: 0, nodeX: 0, nodeY: 0 });
  const [spacePressed, setSpacePressed] = useState(false);
  const [showGrid, setShowGrid] = useState(true);
  const [history, setHistory] = useState<ICanvasData[]>([]);
  const [historyIndex, setHistoryIndex] = useState(-1);

  // 推入历史记录
  function recordHistory(data: ICanvasData) {
    const newHistory = history.slice(0, historyIndex + 1);
    newHistory.push(JSON.parse(JSON.stringify(data)));
    if (newHistory.length > 50) newHistory.shift();
    setHistory(newHistory);
    setHistoryIndex(newHistory.length - 1);
  }

  // 撤销
  function handleUndo() {
    if (historyIndex > 0) {
      const newIndex = historyIndex - 1;
      setHistoryIndex(newIndex);
      const data = history[newIndex];
      setCanvasData(data);
      if (projectId) saveCanvasData(projectId, data);
    }
  }

  // 重做
  function handleRedo() {
    if (historyIndex < history.length - 1) {
      const newIndex = historyIndex + 1;
      setHistoryIndex(newIndex);
      const data = history[newIndex];
      setCanvasData(data);
      if (projectId) saveCanvasData(projectId, data);
    }
  }

  // 加载项目和画布数据
  useEffect(() => {
    if (!projectId) return;
    const p = getProject(projectId);
    if (!p) {
      toast.error('项目不存在');
      navigate('/');
      return;
    }
    setProject(p);
    const data = getCanvasData(projectId);
    if (data.nodes.length === 0) {
      // 首次进入，创建一个示例节点
      const prefs = getModelPrefs();
      const defaultNode: ICanvasNode = {
        id: genId('node'),
        type: 'novel',
        position: { x: 100, y: 100 },
        width: NODE_WIDTH,
        height: NODE_HEIGHT,
        modelId: prefs.novel,
        params: {},
        data: {},
        history: [],
        createdAt: Date.now(),
        updatedAt: Date.now(),
      };
      const newData = { ...data, nodes: [defaultNode] };
      setCanvasData(newData);
      saveCanvasData(projectId, newData);
    } else {
      setCanvasData(data);
      setHistory([data]);
      setHistoryIndex(0);
    }
  }, [projectId, navigate]);

  // 保存画布数据
  const saveData = useCallback(
    (data: ICanvasData, pushHistory = true) => {
      setCanvasData(data);
      if (projectId) {
        saveCanvasData(projectId, data);
      }
      if (pushHistory) {
        recordHistory(data);
      }
    },
    [projectId, history, historyIndex],
  );

  // 空格键监听
  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if (e.code === 'Space' && !spacePressed) {
        e.preventDefault();
        setSpacePressed(true);
      }
      if (e.code === 'Delete' && selectedId) {
        handleDeleteNode(selectedId);
      }
      if ((e.ctrlKey || e.metaKey) && e.code === 'KeyZ' && !e.shiftKey) {
        e.preventDefault();
        handleUndo();
      }
      if ((e.ctrlKey || e.metaKey) && (e.code === 'KeyY' || (e.code === 'KeyZ' && e.shiftKey))) {
        e.preventDefault();
        handleRedo();
      }
    }
    function handleKeyUp(e: KeyboardEvent) {
      if (e.code === 'Space') {
        setSpacePressed(false);
        setIsPanning(false);
      }
    }
    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [spacePressed, selectedId]);

  // 画布缩放
  function handleWheel(e: React.WheelEvent) {
    e.preventDefault();
    const delta = e.deltaY > 0 ? 0.9 : 1.1;
    const newZoom = Math.max(0.25, Math.min(2, canvasData.viewport.zoom * delta));
    const rect = canvasRef.current?.getBoundingClientRect();
    if (!rect) return;

    const mouseX = e.clientX - rect.left;
    const mouseY = e.clientY - rect.top;

    const newX = mouseX - (mouseX - canvasData.viewport.x) * (newZoom / canvasData.viewport.zoom);
    const newY = mouseY - (mouseY - canvasData.viewport.y) * (newZoom / canvasData.viewport.zoom);

    saveData({
      ...canvasData,
      viewport: { x: newX, y: newY, zoom: newZoom },
    });
  }

  // 画布拖拽平移
  function handleCanvasMouseDown(e: React.MouseEvent) {
    if (e.button !== 0 && e.button !== 1) return;
    if (spacePressed || e.button === 1) {
      e.preventDefault();
      setIsPanning(true);
      setDragStart({ x: e.clientX - canvasData.viewport.x, y: e.clientY - canvasData.viewport.y });
    } else {
      setSelectedId(null);
    }
  }

  function handleCanvasMouseMove(e: React.MouseEvent) {
    if (isPanning) {
      saveData({
        ...canvasData,
        viewport: {
          ...canvasData.viewport,
          x: e.clientX - dragStart.x,
          y: e.clientY - dragStart.y,
        },
      });
    }
    if (isDraggingNode && selectedId) {
      const dx = (e.clientX - nodeDragStart.x) / canvasData.viewport.zoom;
      const dy = (e.clientY - nodeDragStart.y) / canvasData.viewport.zoom;
      const updatedNodes = canvasData.nodes.map((n) =>
        n.id === selectedId
          ? { ...n, position: { x: nodeDragStart.nodeX + dx, y: nodeDragStart.nodeY + dy } }
          : n,
      );
      setCanvasData({ ...canvasData, nodes: updatedNodes });
    }
  }

  function handleCanvasMouseUp() {
    if (isPanning) {
      setIsPanning(false);
    }
    if (isDraggingNode) {
      setIsDraggingNode(false);
      saveData(canvasData);
      // 更新项目进度
      if (projectId && project) {
        const progress = Math.min(100, canvasData.nodes.length * 15);
        updateProject(projectId, { progress });
        setProject({ ...project, progress });
      }
    }
  }

  // 节点拖拽
  function handleNodeDragStart(nodeId: string, e: React.MouseEvent) {
    e.stopPropagation();
    const node = canvasData.nodes.find((n) => n.id === nodeId);
    if (!node) return;
    setSelectedId(nodeId);
    setIsDraggingNode(true);
    setNodeDragStart({
      x: e.clientX,
      y: e.clientY,
      nodeX: node.position.x,
      nodeY: node.position.y,
    });
  }

  // 添加节点
  function handleAddModule(type: ModuleType) {
    const prefs = getModelPrefs();
    const modelKey = type as keyof typeof prefs;
    const newNode: ICanvasNode = {
      id: genId('node'),
      type,
      position: {
        x: (200 - canvasData.viewport.x) / canvasData.viewport.zoom,
        y: (150 - canvasData.viewport.y) / canvasData.viewport.zoom,
      },
      width: NODE_WIDTH,
      height: NODE_HEIGHT,
      modelId: prefs[modelKey] || '',
      params: {},
      data: {},
      history: [],
      createdAt: Date.now(),
      updatedAt: Date.now(),
    };
    const newData = { ...canvasData, nodes: [...canvasData.nodes, newNode] };
    saveData(newData);
    setSelectedId(newNode.id);
    toast.success(`已添加${type === 'novel' ? '小说解析' : type === 'script' ? '剧本生成' : type === 'storyboard' ? '分镜生成' : type === 'image' ? 'AI绘图' : type === 'prompt' ? '提示词优化' : '视频合成'}模块`);
  }

  // 更新节点
  function handleUpdateNode(id: string, updates: Partial<ICanvasNode>) {
    const updatedNodes = canvasData.nodes.map((n) =>
      n.id === id ? { ...n, ...updates, updatedAt: Date.now() } : n,
    );
    const newData = { ...canvasData, nodes: updatedNodes };
    saveData(newData);
    // 如果更新了模型，保存偏好
    if (updates.modelId) {
      const node = canvasData.nodes.find((n) => n.id === id);
      if (node) {
        saveModelPref(node.type, updates.modelId);
      }
    }
  }

  // 删除节点
  function handleDeleteNode(id: string) {
    const newData = {
      ...canvasData,
      nodes: canvasData.nodes.filter((n) => n.id !== id),
    };
    saveData(newData);
    if (selectedId === id) setSelectedId(null);
    toast.success('节点已删除');
  }

  // 复制节点
  function handleDuplicateNode(id: string) {
    const node = canvasData.nodes.find((n) => n.id === id);
    if (!node) return;
    const newNode: ICanvasNode = {
      ...node,
      id: genId('node'),
      position: { x: node.position.x + 30, y: node.position.y + 30 },
      createdAt: Date.now(),
      updatedAt: Date.now(),
    };
    const newData = { ...canvasData, nodes: [...canvasData.nodes, newNode] };
    saveData(newData);
    setSelectedId(newNode.id);
    toast.success('节点已复制');
  }

  // 缩放控制
  function handleZoom(delta: number) {
    const newZoom = Math.max(0.25, Math.min(2, canvasData.viewport.zoom + delta));
    saveData({
      ...canvasData,
      viewport: { ...canvasData.viewport, zoom: newZoom },
    });
  }

  function handleResetView() {
    saveData({
      ...canvasData,
      viewport: { x: 0, y: 0, zoom: 1 },
    });
  }

  // 拖放添加节点
  function handleDrop(e: React.DragEvent) {
    e.preventDefault();
    const type = e.dataTransfer.getData('moduleType') as ModuleType;
    if (!type) return;
    const rect = canvasRef.current?.getBoundingClientRect();
    if (!rect) return;
    const x = (e.clientX - rect.left - canvasData.viewport.x) / canvasData.viewport.zoom - NODE_WIDTH / 2;
    const y = (e.clientY - rect.top - canvasData.viewport.y) / canvasData.viewport.zoom - 40;

    const prefs = getModelPrefs();
    const modelKey = type as keyof typeof prefs;
    const newNode: ICanvasNode = {
      id: genId('node'),
      type,
      position: { x, y },
      width: NODE_WIDTH,
      height: NODE_HEIGHT,
      modelId: prefs[modelKey] || '',
      params: {},
      data: {},
      history: [],
      createdAt: Date.now(),
      updatedAt: Date.now(),
    };
    const newData = { ...canvasData, nodes: [...canvasData.nodes, newNode] };
    saveData(newData);
    setSelectedId(newNode.id);
  }

  const cursor = isPanning || spacePressed ? 'grabbing' : isDraggingNode ? 'move' : 'default';

  return (
    <TooltipProvider>
      <div className="flex h-[calc(100vh-3.5rem)] flex-col bg-background">
        {/* 顶部工具栏 */}
        <div className="flex items-center justify-between border-b border-border/40 bg-card/50 px-3 py-1.5 backdrop-blur-sm">
          <div className="flex items-center gap-2">
            <Button
              size="icon"
              variant="ghost"
              className="size-7"
              onClick={() => navigate('/')}
            >
              <ArrowLeft className="size-4" />
            </Button>
            <div className="flex flex-col">
              <span className="text-sm font-medium">{project?.name ?? '加载中...'}</span>
              <span className="text-[10px] text-muted-foreground">
                {canvasData.nodes.length} 个节点 · {project?.aspectRatio ?? '9:16'}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-1">
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  size="icon"
                  variant="ghost"
                  className="size-7"
                  disabled={historyIndex <= 0}
                  onClick={handleUndo}
                >
                  <Undo2 className="size-4" />
                </Button>
              </TooltipTrigger>
              <TooltipContent side="bottom" className="text-xs">撤销 (Ctrl+Z)</TooltipContent>
            </Tooltip>
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  size="icon"
                  variant="ghost"
                  className="size-7"
                  disabled={historyIndex >= history.length - 1}
                  onClick={handleRedo}
                >
                  <Redo2 className="size-4" />
                </Button>
              </TooltipTrigger>
              <TooltipContent side="bottom" className="text-xs">重做 (Ctrl+Y)</TooltipContent>
            </Tooltip>
            <div className="mx-1 h-5 w-px bg-border" />
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  size="icon"
                  variant="ghost"
                  className={cn('size-7', showGrid && 'bg-accent')}
                  onClick={() => setShowGrid(!showGrid)}
                >
                  <Grid3X3 className="size-4" />
                </Button>
              </TooltipTrigger>
              <TooltipContent side="bottom" className="text-xs">网格</TooltipContent>
            </Tooltip>
            <div className="mx-1 h-5 w-px bg-border" />
            <Tooltip>
              <TooltipTrigger asChild>
                <Button size="icon" variant="ghost" className="size-7" onClick={() => handleZoom(-0.1)}>
                  <ZoomOut className="size-4" />
                </Button>
              </TooltipTrigger>
              <TooltipContent side="bottom" className="text-xs">缩小</TooltipContent>
            </Tooltip>
            <Badge variant="secondary" className="h-6 w-14 justify-center font-mono text-[10px]">
              {Math.round(canvasData.viewport.zoom * 100)}%
            </Badge>
            <Tooltip>
              <TooltipTrigger asChild>
                <Button size="icon" variant="ghost" className="size-7" onClick={() => handleZoom(0.1)}>
                  <ZoomIn className="size-4" />
                </Button>
              </TooltipTrigger>
              <TooltipContent side="bottom" className="text-xs">放大</TooltipContent>
            </Tooltip>
            <Tooltip>
              <TooltipTrigger asChild>
                <Button size="icon" variant="ghost" className="size-7" onClick={handleResetView}>
                  <Maximize2 className="size-4" />
                </Button>
              </TooltipTrigger>
              <TooltipContent side="bottom" className="text-xs">重置视图</TooltipContent>
            </Tooltip>
          </div>

          <div className="flex items-center gap-2">
            <Badge variant="outline" className="h-6 gap-1 text-[10px]">
              {spacePressed ? <Hand className="size-3" /> : <MousePointer2 className="space-3" />}
              {spacePressed ? '拖拽模式' : '选择模式'}
            </Badge>
            <Button size="sm" variant="secondary" className="h-7 text-xs gap-1.5">
              <Settings2 className="size-3.5" />
              全局模型
            </Button>
          </div>
        </div>

        {/* 主区域：左工具栏 + 画布 + 右属性面板 */}
        <div className="flex flex-1 overflow-hidden">
          {/* 左侧模块工具栏 */}
          <aside className="w-56 shrink-0 border-r border-border/40 bg-card/30">
            <ModuleToolbar
              onDragStart={() => {}}
              onAddModule={handleAddModule}
            />
          </aside>

          {/* 中央画布 */}
          <div
            ref={canvasRef}
            className={cn(
              'relative flex-1 overflow-hidden',
              cursor === 'grabbing' ? 'cursor-grabbing' : cursor === 'move' ? 'cursor-move' : 'cursor-default',
            )}
            style={{
              cursor: isPanning ? 'grabbing' : spacePressed ? 'grab' : 'default',
            }}
            onWheel={handleWheel}
            onMouseDown={handleCanvasMouseDown}
            onMouseMove={handleCanvasMouseMove}
            onMouseUp={handleCanvasMouseUp}
            onMouseLeave={handleCanvasMouseUp}
            onDragOver={(e) => e.preventDefault()}
            onDrop={handleDrop}
          >
            {/* 网格背景 */}
            {showGrid && (
              <div
                className="absolute inset-0 pointer-events-none"
                style={{
                  backgroundImage: `
                    linear-gradient(to right, hsl(var(--border) / 0.15) 1px, transparent 1px),
                    linear-gradient(to bottom, hsl(var(--border) / 0.15) 1px, transparent 1px)
                  `,
                  backgroundSize: `${20 * canvasData.viewport.zoom}px ${20 * canvasData.viewport.zoom}px`,
                  backgroundPosition: `${canvasData.viewport.x}px ${canvasData.viewport.y}px`,
                }}
              />
            )}

            {/* 空画布提示 */}
            {canvasData.nodes.length === 0 && (
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="text-center">
                  <div className="mx-auto mb-4 flex size-16 items-center justify-center rounded-full bg-primary/10">
                    <Grid3X3 className="size-8 text-primary" />
                  </div>
                  <p className="text-sm font-medium text-muted-foreground">空白画布</p>
                  <p className="mt-1 text-xs text-muted-foreground">
                    从左侧拖入模块，或双击添加节点开始创作
                  </p>
                  <p className="mt-2 text-[10px] text-muted-foreground/60">
                    提示：按住空格键拖动画布 · 滚轮缩放
                  </p>
                </div>
              </div>
            )}

            {/* 节点层 */}
            <div
              className="absolute top-0 left-0 origin-top-left"
              style={{
                transform: `translate(${canvasData.viewport.x}px, ${canvasData.viewport.y}px) scale(${canvasData.viewport.zoom})`,
              }}
            >
              {canvasData.nodes.map((node) => (
                <CanvasNodeCard
                  key={node.id}
                  node={node}
                  selected={selectedId === node.id}
                  onSelect={() => setSelectedId(node.id)}
                  onDragStart={(e) => handleNodeDragStart(node.id, e)}
                  onUpdate={(updates) => handleUpdateNode(node.id, updates)}
                  onDelete={() => handleDeleteNode(node.id)}
                  onDuplicate={() => handleDuplicateNode(node.id)}
                />
              ))}
            </div>
          </div>

          {/* 右侧属性面板 */}
          <aside className="w-64 shrink-0 border-l border-border/40 bg-card/30 overflow-y-auto">
            <div className="p-3">
              <div className="mb-3 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                属性面板
              </div>
              {selectedId ? (
                <div className="space-y-3">
                  <div className="rounded-lg border border-border/50 bg-card/50 p-3">
                    <div className="text-xs font-medium">选中节点</div>
                    <div className="mt-1 text-[10px] text-muted-foreground">
                      ID: {selectedId.slice(0, 12)}...
                    </div>
                  </div>
                  <div className="text-xs text-muted-foreground">
                    在节点卡片上直接编辑内容和参数
                  </div>
                  <div className="space-y-2">
                    <div className="text-[10px] font-semibold text-muted-foreground">快捷操作</div>
                    <div className="grid grid-cols-2 gap-1.5">
                      <Button size="sm" variant="secondary" className="text-xs h-8" onClick={() => handleDuplicateNode(selectedId)}>
                        复制
                      </Button>
                      <Button size="sm" variant="secondary" className="text-xs h-8 text-destructive" onClick={() => handleDeleteNode(selectedId)}>
                        删除
                      </Button>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="rounded-lg border border-dashed border-border/50 p-6 text-center">
                  <Settings2 className="mx-auto mb-2 size-5 text-muted-foreground" />
                  <p className="text-xs text-muted-foreground">选中节点查看属性</p>
                </div>
              )}

              {/* 画布信息 */}
              <div className="mt-6 space-y-2">
                <div className="text-[10px] font-semibold text-muted-foreground">画布信息</div>
                <div className="space-y-1.5 text-[11px]">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">节点数量</span>
                    <span className="font-medium">{canvasData.nodes.length}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">缩放比例</span>
                    <span className="font-medium">{Math.round(canvasData.viewport.zoom * 100)}%</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">输出比例</span>
                    <span className="font-medium">{project?.aspectRatio ?? '9:16'}</span>
                  </div>
                </div>
              </div>

              {/* 快捷键提示 */}
              <div className="mt-6 space-y-2">
                <div className="text-[10px] font-semibold text-muted-foreground">快捷键</div>
                <div className="space-y-1 text-[10px] text-muted-foreground">
                  <div className="flex justify-between">
                    <span>拖拽画布</span>
                    <kbd className="rounded border border-border/50 bg-muted px-1.5 py-0.5 font-mono">Space</kbd>
                  </div>
                  <div className="flex justify-between">
                    <span>缩放画布</span>
                    <kbd className="rounded border border-border/50 bg-muted px-1.5 py-0.5 font-mono">滚轮</kbd>
                  </div>
                  <div className="flex justify-between">
                    <span>删除节点</span>
                    <kbd className="rounded border border-border/50 bg-muted px-1.5 py-0.5 font-mono">Del</kbd>
                  </div>
                </div>
              </div>
            </div>
          </aside>
        </div>

        {/* 底部时间轴 */}
        <div className="h-48 shrink-0">
          <Timeline
            nodeCount={canvasData.nodes.length}
            aspectRatio={project?.aspectRatio ?? '9:16'}
          />
        </div>
      </div>
    </TooltipProvider>
  );
}
