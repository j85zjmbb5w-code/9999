// EXPORTS: IProject, IModel, ICanvasData, ICanvasNode, ICanvasEdge, INodeHistory, ModuleType, ModelCategory, AspectRatio, MOCK_PROJECTS, MOCK_MODELS

export type AspectRatio = '9:16' | '16:9' | '4:3' | '3:4';
export type ModuleType = 'novel' | 'script' | 'storyboard' | 'image' | 'prompt' | 'video';
export type ModelCategory = 'text' | 'script' | 'storyboard' | 'image' | 'video' | 'tts';
export type ModelSpeed = 'fast' | 'normal' | 'slow';
export type ModelQuality = 'high' | 'normal' | 'basic';
export type ModelStatus = 'available' | 'rate-limited' | 'maintenance';

export interface IProject {
  id: string;
  name: string;
  cover?: string;
  aspectRatio: AspectRatio;
  progress: number;
  usedModels: string[];
  createdAt: number;
  updatedAt: number;
  source: 'mock' | 'user';
}

export interface IModel {
  id: string;
  name: string;
  vendor: string;
  category: ModelCategory;
  type: 'built-in' | 'custom';
  apiUrl?: string;
  apiKey?: string;
  speed: ModelSpeed;
  quality: ModelQuality;
  status: ModelStatus;
  favorite: boolean;
  enabled: boolean;
  sortOrder: number;
  source: 'mock' | 'user';
}

export interface INodeHistory {
  id: string;
  timestamp: number;
  data: Record<string, unknown>;
  modelId: string;
  label?: string;
}

export interface ICanvasNode {
  id: string;
  type: ModuleType;
  position: { x: number; y: number };
  width: number;
  height: number;
  modelId: string;
  params: Record<string, unknown>;
  data: Record<string, unknown>;
  history: INodeHistory[];
  createdAt: number;
  updatedAt: number;
}

export interface ICanvasEdge {
  id: string;
  source: string;
  target: string;
  sourceHandle?: string;
  targetHandle?: string;
}

export interface ICanvasData {
  nodes: ICanvasNode[];
  edges: ICanvasEdge[];
  viewport: { x: number; y: number; zoom: number };
}

export const MOCK_PROJECTS: IProject[] = [
  {
    id: 'proj-1',
    name: '霸总甜宠短剧',
    aspectRatio: '9:16',
    progress: 65,
    usedModels: ['model-text-1', 'model-script-1', 'model-image-1'],
    createdAt: Date.now() - 86400000 * 3,
    updatedAt: Date.now() - 3600000,
    source: 'mock',
  },
  {
    id: 'proj-2',
    name: '古风逆袭爽文',
    aspectRatio: '9:16',
    progress: 30,
    usedModels: ['model-text-2', 'model-storyboard-1'],
    createdAt: Date.now() - 86400000 * 7,
    updatedAt: Date.now() - 86400000,
    source: 'mock',
  },
  {
    id: 'proj-3',
    name: '悬疑推理短剧',
    aspectRatio: '16:9',
    progress: 85,
    usedModels: ['model-script-2', 'model-image-2', 'model-tts-1'],
    createdAt: Date.now() - 86400000 * 14,
    updatedAt: Date.now() - 7200000,
    source: 'mock',
  },
];

export const MOCK_MODELS: IModel[] = [
  // 文本类
  {
    id: 'model-text-1',
    name: '通用大模型 Pro',
    vendor: 'DeepSeek',
    category: 'text',
    type: 'built-in',
    speed: 'normal',
    quality: 'high',
    status: 'available',
    favorite: true,
    enabled: true,
    sortOrder: 1,
    source: 'mock',
  },
  {
    id: 'model-text-2',
    name: '小说结构化专家',
    vendor: '智谱AI',
    category: 'text',
    type: 'built-in',
    speed: 'slow',
    quality: 'high',
    status: 'available',
    favorite: false,
    enabled: true,
    sortOrder: 2,
    source: 'mock',
  },
  // 剧本类
  {
    id: 'model-script-1',
    name: '爆款短剧模型',
    vendor: '字节跳动',
    category: 'script',
    type: 'built-in',
    speed: 'fast',
    quality: 'high',
    status: 'available',
    favorite: true,
    enabled: true,
    sortOrder: 1,
    source: 'mock',
  },
  {
    id: 'model-script-2',
    name: '甜宠风格专家',
    vendor: 'MiniMax',
    category: 'script',
    type: 'built-in',
    speed: 'normal',
    quality: 'high',
    status: 'rate-limited',
    favorite: false,
    enabled: true,
    sortOrder: 2,
    source: 'mock',
  },
  // 分镜类
  {
    id: 'model-storyboard-1',
    name: '电影感分镜大师',
    vendor: '通义千问',
    category: 'storyboard',
    type: 'built-in',
    speed: 'normal',
    quality: 'high',
    status: 'available',
    favorite: true,
    enabled: true,
    sortOrder: 1,
    source: 'mock',
  },
  {
    id: 'model-storyboard-2',
    name: '快剪分镜模型',
    vendor: 'DeepSeek',
    category: 'storyboard',
    type: 'built-in',
    speed: 'fast',
    quality: 'normal',
    status: 'available',
    favorite: false,
    enabled: true,
    sortOrder: 2,
    source: 'mock',
  },
  // 绘图类
  {
    id: 'model-image-1',
    name: '写实人像 Pro',
    vendor: 'Midjourney',
    category: 'image',
    type: 'built-in',
    speed: 'slow',
    quality: 'high',
    status: 'available',
    favorite: true,
    enabled: true,
    sortOrder: 1,
    source: 'mock',
  },
  {
    id: 'model-image-2',
    name: '动漫风格模型',
    vendor: 'Stable Diffusion',
    category: 'image',
    type: 'built-in',
    speed: 'normal',
    quality: 'normal',
    status: 'available',
    favorite: false,
    enabled: true,
    sortOrder: 2,
    source: 'mock',
  },
  {
    id: 'model-image-3',
    name: '古风场景大师',
    vendor: '即梦AI',
    category: 'image',
    type: 'built-in',
    speed: 'normal',
    quality: 'high',
    status: 'maintenance',
    favorite: false,
    enabled: false,
    sortOrder: 3,
    source: 'mock',
  },
  // 视频类
  {
    id: 'model-video-1',
    name: '快速合成引擎',
    vendor: '可灵AI',
    category: 'video',
    type: 'built-in',
    speed: 'fast',
    quality: 'normal',
    status: 'available',
    favorite: true,
    enabled: true,
    sortOrder: 1,
    source: 'mock',
  },
  {
    id: 'model-video-2',
    name: '高清补帧模型',
    vendor: 'Runway',
    category: 'video',
    type: 'built-in',
    speed: 'slow',
    quality: 'high',
    status: 'available',
    favorite: false,
    enabled: true,
    sortOrder: 2,
    source: 'mock',
  },
  // TTS 配音类
  {
    id: 'model-tts-1',
    name: '情感配音 Pro',
    vendor: '火山引擎',
    category: 'tts',
    type: 'built-in',
    speed: 'fast',
    quality: 'high',
    status: 'available',
    favorite: true,
    enabled: true,
    sortOrder: 1,
    source: 'mock',
  },
  {
    id: 'model-tts-2',
    name: '多音色模型',
    vendor: '阿里云',
    category: 'tts',
    type: 'built-in',
    speed: 'normal',
    quality: 'normal',
    status: 'available',
    favorite: false,
    enabled: true,
    sortOrder: 2,
    source: 'mock',
  },
];
