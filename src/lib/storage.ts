import { scopedStorage } from '@lark-apaas/client-toolkit-lite';
import type { IProject, IModel, ICanvasData, ModuleType } from '@/data/models';
import { MOCK_PROJECTS, MOCK_MODELS } from '@/data/models';

const KEYS = {
  projects: 'drama_projects',
  models: 'drama_models',
  modelPrefs: 'drama_model_prefs',
  canvas: (id: string) => `drama_canvas_${id}`,
} as const;

function safeGet<T>(key: string, fallback: T): T {
  try {
    const raw = scopedStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function safeSet(key: string, value: unknown): void {
  try {
    scopedStorage.setItem(key, JSON.stringify(value));
  } catch {
    // ignore
  }
}

// Projects
export function getProjects(): IProject[] {
  const stored = safeGet<IProject[]>(KEYS.projects, []);
  if (stored.length === 0) {
    safeSet(KEYS.projects, MOCK_PROJECTS);
    return MOCK_PROJECTS;
  }
  return stored;
}

export function saveProjects(projects: IProject[]): void {
  safeSet(KEYS.projects, projects);
}

export function getProject(id: string): IProject | undefined {
  return getProjects().find((p) => p.id === id);
}

export function createProject(project: IProject): void {
  const projects = getProjects();
  projects.unshift(project);
  saveProjects(projects);
}

export function updateProject(id: string, updates: Partial<IProject>): void {
  const projects = getProjects();
  const idx = projects.findIndex((p) => p.id === id);
  if (idx >= 0) {
    projects[idx] = { ...projects[idx], ...updates, updatedAt: Date.now() };
    saveProjects(projects);
  }
}

export function deleteProject(id: string): void {
  const projects = getProjects().filter((p) => p.id !== id);
  saveProjects(projects);
  scopedStorage.removeItem(KEYS.canvas(id));
}

// Models
export function getModels(): IModel[] {
  const stored = safeGet<IModel[]>(KEYS.models, []);
  if (stored.length === 0) {
    safeSet(KEYS.models, MOCK_MODELS);
    return MOCK_MODELS;
  }
  return stored;
}

export function saveModels(models: IModel[]): void {
  safeSet(KEYS.models, models);
}

export function getModelsByCategory(category: string): IModel[] {
  return getModels().filter((m) => m.category === category && m.enabled);
}

// Model preferences (per module)
export function getModelPrefs(): Record<ModuleType, string> {
  return safeGet<Record<ModuleType, string>>(KEYS.modelPrefs, {
    novel: 'model-text-1',
    script: 'model-script-1',
    storyboard: 'model-storyboard-1',
    image: 'model-image-1',
    prompt: 'model-text-1',
    video: 'model-video-1',
  });
}

export function saveModelPref(moduleType: ModuleType, modelId: string): void {
  const prefs = getModelPrefs();
  prefs[moduleType] = modelId;
  safeSet(KEYS.modelPrefs, prefs);
}

// Canvas data
export function getCanvasData(projectId: string): ICanvasData {
  return safeGet<ICanvasData>(KEYS.canvas(projectId), {
    nodes: [],
    edges: [],
    viewport: { x: 0, y: 0, zoom: 1 },
  });
}

export function saveCanvasData(projectId: string, data: ICanvasData): void {
  safeSet(KEYS.canvas(projectId), data);
}

// ID generator
export function genId(prefix: string): string {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}
