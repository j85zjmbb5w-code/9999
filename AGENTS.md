# AI 短剧一站式画布生成平台 - 需求拆解文档

## 产品概述

- **产品类型**: AI 内容创作工具 / 短剧生产工作台
- **场景类型**: <scene_type>prototype-app</scene_type>
- **目标用户**: 短剧创作者、MCN 机构、自媒体运营者、AI 内容爱好者
- **核心价值**: 以无限画布为载体，串联小说→剧本→分镜→绘图→提示词→视频 6 步全链路，每模块支持独立模型自选，实现短剧一站式可视化生产
- **界面语言**: 中文
- **主题偏好**: 深色（深蓝紫色系渐变 + 霓虹蓝/紫高亮，玻璃拟态科技感）
- **导航模式**: 路径导航
- **导航布局**: Topbar（顶部主导航）+ 画布编辑页内左右侧栏（工具/属性面板）

---

## 页面结构总览

> **说明**：共 3 个一级页面，均出现在顶部导航中。画布编辑页为核心主页面，内含左中右三栏布局。

| 页面名称 | 文件名 | 路由 | 页面类型 | 入口来源 |
|---------|-------|------|---------|---------|
| 工作台（项目列表） | `WorkspacePage.tsx` | `/` | 一级 | 导航 |
| 画布编辑页 | `CanvasEditorPage.tsx` | `/editor/:projectId` | 一级（核心） | 工作台 → 点击项目卡片 / 新建项目 |
| 模型管理页 | `ModelManagerPage.tsx` | `/models` | 一级 | 导航 / 工作台快捷入口 |

> **页面类型说明**：
> - **一级页面**：出现在顶部导航中，用户可直接访问
> - 画布编辑页的 `:projectId` 为动态路由参数，标识当前编辑的项目

---

## 页面布局建议

### 工作台（项目列表）
- **布局模式**: 单栏 + 卡片网格
- **视觉重心**: 项目卡片列表（用户核心操作是打开/创建项目）
- **结果承载区**: 项目卡片网格区；初始态为「暂无项目」空状态 + 新建引导按钮

### 画布编辑页（核心）
- **布局模式**: 三栏控制台布局（左工具栏 + 中央画布 + 右属性面板）+ 底部时间轴
- **视觉重心**: 中央无限画布（内容创作核心区）
- **结果承载区**: 画布区域承载所有内容块（小说块、剧本块、分镜块、图像块等），支持拖拽缩放连线；初始态为空白画布 + 引导提示「从左侧拖入模块开始创作」
- **源材料承载区**: 左侧模块栏提供 6 大模块入口，用户可拖拽模块到画布创建内容块

### 模型管理页
- **布局模式**: 左侧分类 + 右侧列表主从布局
- **视觉重心**: 模型列表 + 配置操作
- **结果承载区**: 模型卡片列表；初始态含内置模型示例数据

---

## 插件规划

| 插件实例名称 | 基于官方插件 | 业务用途 | 输出模式 | 所属页面 |
|------------|-----------|---------|---------|---------|
| novel-parser | ai-text-to-json | 解析小说文本，拆分章节、提取人物、提取剧情、生成大纲 | unary | 画布编辑页 |
| script-generator | ai-text-generate | 将小说内容生成标准短剧剧本（场景/人物/台词/旁白/情绪/时长） | stream | 画布编辑页 |
| storyboard-generator | ai-text-to-json | 将剧本转化为标准分镜帧（镜号/景别/运镜/画面描述/时长） | unary | 画布编辑页 |
| image-generator | ai-text-to-image | 根据分镜画面描述生成 1080×1920 资产图 | unary | 画布编辑页 |
| image-editor | ai-image-to-image | 图生图 / 局部重绘，修改已有分镜图 | unary | 画布编辑页 |
| prompt-optimizer | ai-text-generate | 将自然语言优化为专业级正/负提示词（含镜头/光影/画质标签） | stream | 画布编辑页 |
| tts-synthesis | ai-speech-synthesis | 文字转语音，为短剧生成配音 | unary | 画布编辑页 |
| doc-parser | ai-doc-parser | 解析上传的 TXT/Word 小说文件 | unary | 画布编辑页 |

> **注意**：视频合成模块涉及视频生成/拼接能力，当前插件库无对应视频生成插件，该功能以 UI 流程 + 进度模拟呈现，真实合成留待后续对接。

---

## 导航配置

- **导航布局**: Topbar（顶部固定，深色科技感）
- **导航项**（仅一级页面）:

| 导航文字 | 路由 | 图标(可选) |
|---------|------|-----------|
| 工作台 | `/` | LayoutGrid |
| 画布编辑 | `/editor`（无项目时跳转工作台） | PenTool |
| 模型管理 | `/models` | Settings2 |

> 顶部右侧补充：项目名称（编辑页显示）、用户头像占位、主题标识

---

## 数据来源声明

| 数据/操作 | 来源类型 | 实现要求 | mock 兜底 |
|---|---|---|---|
| 项目列表与项目数据 | local-persist | localStorage key=`__app_drama_projects`，存储项目元信息（名称、封面、进度、模型记录、更新时间） | 初始 2-3 条 source='mock' 示例项目 |
| 画布内容（节点/连线/布局） | local-persist | localStorage key=`__app_drama_canvas_[projectId]`，存储画布节点数据、位置、连线关系、参数配置 | 空画布 + 引导提示 |
| 模型配置与列表 | local-persist | localStorage key=`__app_drama_models`，存储内置+自定义模型的 API 配置、开关、排序、收藏、状态 | 内置 6 类各 2-3 个示例模型（source='mock'） |
| 模型选择记忆 | local-persist | localStorage key=`__app_drama_model_pref_[moduleType]`，记忆每模块上次选的模型 | 无（首次使用默认选第一个内置模型） |
| 小说文件上传解析 | real-file + real-plugin | File API 读取用户上传的 TXT/Word 文件，调 doc-parser 实例解析文本内容 | 失败提示（toast "文件解析失败，请检查格式"） |
| 小说结构化解析 | real-plugin | 调 novel-parser 实例，传入小说文本，输出章节/人物/剧情/大纲结构化数据 | 无（插件能力不可 mock） |
| 剧本生成 | real-plugin | 调 script-generator 实例，传入小说内容 + 风格参数，流式输出生成的剧本 | 失败提示（toast "剧本生成失败，请检查模型配置"） |
| 分镜生成 | real-plugin | 调 storyboard-generator 实例，传入剧本内容，输出分镜帧结构化数据 | 无（插件能力不可 mock） |
| AI 图像生成 | real-plugin | 调 image-generator 实例，传入分镜画面描述 + 绘图参数，输出生成的图片 | 无（插件能力不可 mock） |
| 图生图/局部重绘 | real-plugin | 调 image-editor 实例，传入原图 + 修改描述，输出新图片 | 无（插件能力不可 mock） |
| 提示词优化 | real-plugin | 调 prompt-optimizer 实例，传入自然语言描述，流式输出正/负提示词 | 失败提示（toast "提示词优化失败"） |
| TTS 语音合成 | real-plugin | 调 tts-synthesis 实例，传入台词文本 + 音色参数，输出音频 | 无（插件能力不可 mock） |
| 视频合成导出 | demo-mock | 前端模拟合成进度条 + 导出按钮交互，真实合成为后续能力 | 模拟进度从 0%→100%，完成后 toast "合成完成"（source='mock'） |
| 素材库 / 提示词库 | local-persist | localStorage 存储用户收藏的素材和提示词模板 | 初始 3-5 条 source='mock' 示例 |
| 历史记录与版本回溯 | local-persist | localStorage 存储每个内容块的历史版本快照 | 无 |

> 类型选择 + 兜底约束见上方"数据来源声明方法论"段。含「插件规划」的行均已标记 type=`real-plugin`，mock 兜底列为"无"或"失败提示"，不提供可执行 mock 值。

---

## 功能列表

### 页面：工作台（项目列表）

- **页面目标**: 管理所有短剧项目，快速进入编辑或新建
- **功能点**:
  - **新建项目**: 点击「新建画布项目」按钮 → 弹出 Dialog 输入项目名称 + 选择输出比例（9:16/16:9/4:3/3:4）→ 提交后创建项目并跳转编辑页
  - **项目卡片展示**: 网格布局展示项目卡片（封面缩略图、名称、制作进度条、使用模型标签、最后编辑时间）→ 点击卡片进入画布编辑页
  - **最近编辑列表**: 顶部横向展示最近 5 个编辑项目，支持快速打开
  - **快捷入口**: 素材库、提示词库、模型管理三个快捷入口卡片，点击跳转对应功能
  - **项目操作**: 卡片悬浮显示操作菜单（重命名 / 复制 / 删除）→ 删除前 Dialog 二次确认 + toast 反馈

### 页面：画布编辑页（核心主页面）

- **页面目标**: 在无限画布上完成小说→剧本→分镜→绘图→提示词→视频的全链路短剧创作
- **功能点**:
  - **左侧模块工具栏**: 6 大模块入口（小说解析/剧本生成/分镜生成/AI 绘图/提示词优化/视频合成）+ 全局模型面板按钮 → 支持拖拽模块到画布创建节点
  - **无限画布交互**: 空格拖拽平移、滚轮缩放、框选多选、右键菜单（复制/删除/AI 生成/换模型/导出）、节点间连线（小说→剧本→分镜流程线）、网格参考线背景
  - **右侧属性面板**: 选中画布节点后展示对应属性（内容编辑 + 模型选择器 + 参数调节 + 执行按钮 + 历史版本列表）
  - **小说解析节点**: 支持粘贴文本 / 上传 TXT/Word → 点「AI 解析」调 novel-parser → 输出章节/人物/剧情/大纲结构化文本块
  - **剧本生成节点**: 关联上游小说块 → 选择风格（甜宠/爽文/悬疑/古风）+ 模型 → 点「生成剧本」流式输出场景/人物/台词/旁白/情绪/时长字段
  - **分镜生成节点**: 关联上游剧本块 → 选择分镜模型 → 点「生成分镜」输出镜号/景别/运镜/画面描述/台词字幕/时长的分镜卡片序列
  - **AI 图像生成节点**: 关联分镜 → 选择绘图模型 + 参数（步数/CFG/种子/分辨率）+ 模式（文生图/图生图/局部重绘）→ 点「生成图片」输出资产图并自动绑定分镜
  - **提示词优化节点**: 输入自然语言 → 选择优化模型 → 点「优化」输出正向词/反向词/镜头光影画质标签 → 支持一键应用到选中分镜
  - **底部时间轴**: 多轨道展示（画面/字幕/配音/BGM），分镜按顺序排列 → 支持拖拽调整顺序 → 「导出视频」按钮触发合成进度条
  - **全局模型面板**: 一键查看/切换所有模块的当前模型，支持批量设置偏好

### 页面：模型管理页

- **页面目标**: 统一管理所有 AI 模型的配置、分类、开关与收藏
- **功能点**:
  - **分类导航**: 左侧 6 大分类（文本/剧本/分镜/绘图/视频/TTS 配音）→ 点击切换右侧模型列表
  - **模型卡片列表**: 每张卡片展示名称 + 厂商 + 速度/质量标签 + 状态标记（可用/限流/维护中）+ 收藏星标 + 开关
  - **添加自定义模型**: 点击「添加模型」按钮 → Drawer 表单（名称、厂商、API 地址、API Key、分类、速度/质量标签）→ 提交后保存到本地
  - **模型配置编辑**: 点击模型卡片「配置」→ Drawer 编辑 API 参数 → 保存后即时生效
  - **收藏与排序**: 点击星标收藏模型 → 收藏模型在各模块选择器置顶 → 支持拖拽排序
  - **模型状态管理**: 开关切换启用/禁用 → 禁用后在模块选择器中不显示

---

## 数据共享配置

| 存储键名 | 数据说明 | 使用页面 |
|---------|---------|---------|
| `__app_drama_projects` | 项目列表元数据，类型 `IProject[]` | 工作台、画布编辑页 |
| `__app_drama_currentProjectId` | 当前编辑项目 ID，类型 `string` | 画布编辑页 |
| `__app_drama_models` | 全局模型配置列表，类型 `IModel[]` | 画布编辑页、模型管理页 |
| `__app_drama_modelPrefs` | 各模块模型偏好记忆，类型 `Record<ModuleType, string>` | 画布编辑页、模型管理页 |
| `__app_drama_canvas_[projectId]` | 单个项目的画布节点与连线数据，类型 `ICanvasData` | 画布编辑页 |

```ts
// 项目
interface IProject {
  id: string;
  name: string;
  cover?: string; // 封面图（首帧分镜图）
  aspectRatio: '9:16' | '16:9' | '4:3' | '3:4';
  progress: number; // 0-100 制作进度
  usedModels: string[]; // 使用过的模型 ID 列表
  createdAt: number;
  updatedAt: number;
  source: 'mock' | 'user';
}

// 模型
interface IModel {
  id: string;
  name: string;
  vendor: string; // 厂商
  category: 'text' | 'script' | 'storyboard' | 'image' | 'video' | 'tts';
  type: 'built-in' | 'custom'; // 内置 / 自定义
  apiUrl?: string; // 自定义 API 地址
  apiKey?: string; // 自定义 API Key
  speed: 'fast' | 'normal' | 'slow'; // 速度标签
  quality: 'high' | 'normal' | 'basic'; // 质量标签
  status: 'available' | 'rate-limited' | 'maintenance'; // 状态
  favorite: boolean;
  enabled: boolean;
  sortOrder: number;
  source: 'mock' | 'user';
}

// 画布数据
interface ICanvasData {
  nodes: ICanvasNode[];
  edges: ICanvasEdge[];
  viewport: { x: number; y: number; zoom: number };
}

// 画布节点（统一结构，按 type 区分模块）
interface ICanvasNode {
  id: string;
  type: 'novel' | 'script' | 'storyboard' | 'image' | 'prompt' | 'video';
  position: { x: number; y: number };
  width: number;
  height: number;
  modelId: string; // 当前选用的模型 ID
  params: Record<string, any>; // 模块参数配置
  data: Record<string, any>; // 模块内容数据（章节/剧本/分镜/图片等）
  history: INodeHistory[]; // 历史版本
  createdAt: number;
  updatedAt: number;
}

// 画布连线
interface ICanvasEdge {
  id: string;
  source: string; // 源节点 ID
  target: string; // 目标节点 ID
  sourceHandle?: string; // 输出端口
  targetHandle?: string; // 输入端口
}

// 节点历史版本
interface INodeHistory {
  id: string;
  timestamp: number;
  data: Record<string, any>;
  modelId: string;
  label?: string;
}

-------

<scene_type>prototype-app</scene_type>

# UI 设计指南

## 1. 设计推导依据

- **参考意图**: Free Direction —— 需求文档提供功能结构与风格关键词，视觉系统由产品语义与创作工具属性自主构建
- **核心情绪 / 应用类型**: 深色专业创作工具，AI 短剧全链路流水线编辑器，强调精密感、创作自由度与模型可控性
- **独特记忆点**: 6 模块节点在无限画布上以霓虹蓝紫发光连线串联，每个节点卡片边缘带模型状态呼吸灯，形成"创作流水线"视觉隐喻

## 2. Art Direction

- **方向名**: Dark Neon Workbench
- **Design Style**: Modern Dark + Frosted Glass 辅助 —— 深色基底聚焦创作内容，玻璃拟态面板承载工具属性，霓虹高亮标记 AI 生成与模型状态，符合专业编辑器定位
- **DNA 参数**: 圆角 `rounded-lg`（卡片）/ `rounded-md`（控件）；阴影分层：subtle 卡片 + glow 主状态；间距 compact 面板 / standard 画布区；字体方向：无衬线正文 + 等宽数据；装饰手法：渐变描边、网格底、发光连线
- **应用类型**: Workflow —— 三栏编辑器布局 + 底部时间轴，中央画布为核心操作区

## 3. Color System

**色彩关系**: 深空蓝紫基底 + 霓虹蓝紫双主色 + 玻璃白前景文字，accent 取低饱和紫灰作面板悬浮底，border 用微亮紫蓝分隔层次
**配色设计理由**: 深色背景降低长时间创作的视觉疲劳，蓝紫渐变呼应 AI 创作与短剧影视感，霓虹高亮只用于 CTA、模型激活态、连线与进度，避免大面积眩光
**主色推导**: 从"深蓝紫色系渐变 + 霓虹蓝/紫高亮"需求出发，primary 取电蓝紫 `hsl(265 90% 62%)` 作品牌与主交互，accent 取青蓝 `hsl(200 95% 60%)` 作次级高亮与 AI 生成状态，形成冷暖双霓虹锚点
**使用比例**: 70% 深中性（bg/card/border）/ 22% 辅助紫灰（accent/muted）/ 8% 霓虹高亮（primary + accent 亮色）；primary 仅用于主按钮、激活 tab、关键进度与品牌点，不铺满 icon 和边框

| 角色 | CSS 变量 | Tailwind Class | HSL 值 | 设计说明 |
|---|---|---|---|---|
| bg | `--background` | `bg-background` | hsl(250 25% 6%) | 深空紫黑，页面与画布底层 |
| card | `--card` | `bg-card` | hsl(250 22% 10%) | 玻璃拟态卡片底，带 30% 不透明度 |
| text | `--foreground` | `text-foreground` | hsl(210 20% 94%) | 近白正文，高对比可读 |
| textMuted | `--muted-foreground` | `text-muted-foreground` | hsl(230 10% 55%) | 次级说明、占位符 |
| primary | `--primary` | `bg-primary` / `text-primary` | hsl(265 90% 62%) | 电蓝紫，主交互与品牌锚点 |
| primaryForeground | `--primary-foreground` | `text-primary-foreground` | hsl(0 0% 100%) | 纯白，主按钮文字 |
| accent | `--accent` | `bg-accent` | hsl(255 30% 16%) | 紫灰悬浮底，hover/selected 态 |
| accentForeground | `--accent-foreground` | `text-accent-foreground` | hsl(200 95% 72%) | 霓虹青蓝，次级高亮文字 |
| border | `--border` | `border-border` | hsl(250 25% 18%) | 微亮紫蓝边界，卡片与输入框 |

**语义色提示**: 成功 `hsl(160 70% 45%)`（bg: hsl(160 40% 12%) / border: hsl(160 60% 28%) / text: hsl(160 70% 65%)）；警告 `hsl(38 85% 60%)`（bg: hsl(38 40% 12%) / border: hsl(38 60% 28%) / text: hsl(38 85% 70%)）；错误 `hsl(350 80% 60%)`（bg: hsl(350 35% 12%) / border: hsl(350 55% 28%) / text: hsl(350 85% 72%）。所有语义色饱和度控制在 70-85%，与 primary 的 90% 接近但不超越，保持色温在冷-暖过渡带内统一

## 4. 字体与节奏

- **font-display**: Space Grotesk —— 几何科技感，用于模块标题、模型名称、大数字进度，强化 AI 控制台气质
- **font-body**: Noto Sans SC —— 清晰中性，正文、参数、菜单与中文剧本内容，保证长时阅读舒适度
- **字号**: H1 text-3xl ~ text-4xl；H2 text-xl ~ text-2xl；body text-sm ~ text-base；muted text-xs。画布节点标题用 text-sm，参数用 text-xs
- **圆角**: 中（卡片 `rounded-lg`，控件 `rounded-md`）—— 专业但不冰冷，玻璃拟态边缘需要足够圆角呈现厚度

## 5. 全局布局契约

- **Reference Layout Use**: 按需求结构推导，三栏编辑器 + 底部时间轴架构来自需求文档"整体布局"章节
- **Page / Section Order**: 3 个主页面 1:1 对齐需求：工作台 / 画布编辑页 / 模型管理页；画布页内部遵循左-中-右-底固定架构
- **Standard Content Zone**: 工作台与模型管理页 `max-w-7xl` + `mx-auto`；画布编辑页为全屏工作区，无内容区宽度限制
- **Shell / Frame Alignment**: 画布页三栏独立滚动，中央画布 `position: fixed` 全屏覆盖；工作台与模型管理页采用同宽内容容器
- **Padding & Rhythm**: 工作台 `px-6 py-8`，面板内部 `p-4`，画布节点卡片 `p-3`，保持 4px 倍数节奏
- **Full-bleed Zones**: 画布编辑页整体全宽全屏，底部时间轴全宽；工作台 Hero 区可全宽
- **Local Narrowing**: 模型配置表单、API 设置页在右侧面板内收窄至 `max-w-sm`，避免过宽表单
- **Overflow Strategy**: 左侧模块栏、右侧属性面板 `overflow-y-auto`；时间轴 `overflow-x-auto`；画布自身处理缩放平移
- **Flexibility Boundary**: 移动端允许左右面板改为底部抽屉、时间轴简化为单轨道；不允许改变主色、圆角系统、卡片玻璃拟态语言

## 6. 视觉与动效

- **装饰**: 点阵网格画布底、渐变描边节点、发光贝塞尔连线
- **阴影/边界**: 中 —— 卡片用 `shadow-lg` + 内发光 1px 顶边；选中态加 2px primary 外发光
- **动效**: 精致克制 —— 卡片 hover 轻微上浮 + 边框提亮；AI 生成时节点边缘呼吸灯；连线随节点拖拽实时贝塞尔曲线更新；页面切换 200ms fade

## 7. 组件原则

- 模型选择器统一 UI：头像/图标 + 名称 + 厂商 + 速度/质量标签 + 状态点（绿/黄/灰）
- 画布节点卡片：顶部模块色条 + 标题 + 缩略预览 + 底部模型名称与状态，hover 显示操作工具栏
- 按钮、输入、滑块、下拉菜单均为深色玻璃拟态风格，focus-visible 用 2px accent 外轮廓
- 右键菜单、下拉面板带 backdrop-blur + 1px 顶边内发光，延续玻璃语言
- 空状态与加载态使用同色系低饱和动效，不引入额外颜色

## 8. Image Direction

- **Image Role**: 项目卡片封面、分镜预览缩略图、画布节点视觉占位
- **Image Art Direction**: 短剧分镜质感，电影级打光，暗部偏紫蓝、高光偏暖金，构图为竖版 9:16 人物场景剧照风格，带轻微胶片颗粒与暗角，营造剧集氛围
- **Image Prompt Keywords**: cinematic lighting, vertical 9:16 frame, drama scene still, moody atmosphere, teal and magenta color grade, shallow depth of field, film grain, vignette, character focus, storytelling composition
- **Image Avoidance**: 通用科技感抽象渐变、商务素材图库人物、塑料感 AI 渲染图、无情绪的纯白背景产品图

## 9. Anti-patterns

- **Neon flood**: 霓虹色铺满背景、图标和普通文字；霓虹只用于 CTA、激活态、连线与进度指示，占比 ≤ 8%
- **Glass everywhere**: 所有区域都加 backdrop-blur 导致层次混乱；仅卡片、面板、弹层使用玻璃拟态，画布区保持纯净深色网格底
- **Default dark drift**: 回到纯黑 + 纯灰的通用深色后台；基底必须带 25% 紫蓝相，统一深空氛围
- **Invisible grid**: 画布没有参考网格或网格过亮干扰内容；使用 20px 间距、3% 亮度的点阵网格
- **Mono-status indicator**: 模型状态只用颜色点表达；必须同时有文字标签（可用/限流/维护中）与位置辅助
- **Mobile afterthought**: 只做 PC 端，移动端强行缩放；左右面板需支持抽屉化，时间轴支持单轨道缩略模式