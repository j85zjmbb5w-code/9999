// ---- plugin:novel_file_parser_1 ----
// ============================================================
// 插件 novel_file_parser_1 (小说文件解析器) 的类型定义
// 由 get_plugin_ai_json 自动生成
// ============================================================

export interface NovelFileParserOneInput {
  /** 上传的小说文件，支持TXT、DOC、DOCX格式 */
  novel_file: string[];
}

/**
 * capabilityClient.load('novel_file_parser_1').call<NovelFileParserOneOutput>('parseDocToMarkdown', input)
 * 直接返回此类型，无 .data 包装，直接解构使用：
 * const { content } = result;
 */
export interface NovelFileParserOneOutput {
  /** [object Object] */
  content: string;
}
// ---- end:novel_file_parser_1 ----

// ---- plugin:short_play_asset_image_generation_1 ----
// ============================================================
// 插件 short_play_asset_image_generation_1 (短剧资产图生成) 的类型定义
// 由 get_plugin_ai_json 自动生成
// ============================================================

export interface ShortPlayAssetImageGenerationOneInput {
  /** 分镜画面详细描述，包含场景、人物、动作、道具、光线、风格等信息 */
  storyboard_description: string;
}

/**
 * capabilityClient.load('short_play_asset_image_generation_1').call<ShortPlayAssetImageGenerationOneOutput>('textToImage', input)
 * 直接返回此类型，无 .data 包装，直接解构使用：
 * const { images } = result;
 */
export interface ShortPlayAssetImageGenerationOneOutput {
  /** [object Object] */
  images: string[];
}
// ---- end:short_play_asset_image_generation_1 ----

// ---- plugin:novel_structured_parser_1 ----
// ============================================================
// 插件 novel_structured_parser_1 (小说结构化解析插件) 的类型定义
// 由 get_plugin_ai_json 自动生成
// ============================================================

export interface NovelStructuredParserOneInput {
  /** 待解析的小说完整文本内容 */
  novel_content: string;
}

/**
 * capabilityClient.load('novel_structured_parser_1').call<NovelStructuredParserOneOutput>('textToJson', input)
 * 直接返回此类型，无 .data 包装，直接解构使用：
 * const { chapters, characters, plot, ... } = result;
 */
export interface NovelStructuredParserOneOutput {
  /** 章节列表，items schema: {chapter_number: string(章节序号), title: string(章节标题), summary: string(章节核心内容摘要)} */
  chapters: unknown[];
  /** 人物列表，items schema: {name: string(人物姓名), identity: string(人物身份), personality: string(性格特点), key_relations: string(关键剧情关联)} */
  characters: unknown[];
  /** 剧情信息，schema: {core_context: string(核心剧情脉络), key_events: string(关键事件列表), turning_points: string(剧情转折点), conflicts: string(核心冲突点)} */
  plot: Record<string, unknown>;
  /** 故事大纲，schema: {story_framework: string(整体故事框架), core_theme: string(核心主题), background: string(故事背景), ending_trend: string(结局走向)} */
  outline: Record<string, unknown>;
}
// ---- end:novel_structured_parser_1 ----

// ---- plugin:script_to_storyboard_1 ----
// ============================================================
// 插件 script_to_storyboard_1 (剧本转分镜生成器) 的类型定义
// 由 get_plugin_ai_json 自动生成
// ============================================================

export interface ScriptToStoryboardOneInput {
  /** 需要转化为分镜的剧本原文内容 */
  script_content: string;
}

/**
 * capabilityClient.load('script_to_storyboard_1').call<ScriptToStoryboardOneOutput>('textToJson', input)
 * 直接返回此类型，无 .data 包装，直接解构使用：
 * const { shot_list } = result;
 */
export interface ScriptToStoryboardOneOutput {
  /** 分镜列表，items schema: {shot_number: String(镜号，如"1"、"2"), shot_type: String(景别), camera_movement: String(运镜方式), shot_description: String(画面描述), dialogue: String(台词字幕), duration: String(时长，如"3s")} */
  shot_list: unknown[];
}
// ---- end:script_to_storyboard_1 ----

// ---- plugin:novel_to_short_drama_script_generator_1 ----
// ============================================================
// 插件 novel_to_short_drama_script_generator_1 (小说转短剧剧本生成器) 的类型定义
// 由 get_plugin_ai_json 自动生成
// ============================================================

export interface NovelToShortDramaScriptGeneratorOneInput {
  /** 其他自定义生成要求（可选） */
  additional_requirements?: string;
  /** 需要转化为剧本的小说原文内容 */
  novel_content: string;
  /** 剧本风格，可选值：甜宠、爽文、悬疑、古风等 */
  script_style: string;
  /** 单集期望时长，如1分钟、2分钟等 */
  episode_duration?: string;
}

/**
 * capabilityClient.load('novel_to_short_drama_script_generator_1').call<NovelToShortDramaScriptGeneratorOneOutput>('textGenerate', input)
 * 直接返回此类型，无 .data 包装，直接解构使用：
 * const { response, content } = result;
 */
export interface NovelToShortDramaScriptGeneratorOneOutput {
  /** [object Object] */
  response?: string;
  /** [object Object] */
  content: string;
}
// ---- end:novel_to_short_drama_script_generator_1 ----

// ---- plugin:ai_drawing_prompt_optimizer_1 ----
// ============================================================
// 插件 ai_drawing_prompt_optimizer_1 (AI绘图提示词优化器) 的类型定义
// 由 get_plugin_ai_json 自动生成
// ============================================================

export interface AiDrawingPromptOptimizerOneInput {
  /** 额外的优化要求，如特定风格、尺寸限制等（可选） */
  additional_requirements?: string;
  /** 用户输入的自然语言绘图需求描述 */
  user_description: string;
}

/**
 * capabilityClient.load('ai_drawing_prompt_optimizer_1').call<AiDrawingPromptOptimizerOneOutput>('textGenerate', input)
 * 直接返回此类型，无 .data 包装，直接解构使用：
 * const { content, response } = result;
 */
export interface AiDrawingPromptOptimizerOneOutput {
  /** [object Object] */
  content: string;
  /** [object Object] */
  response?: string;
}
// ---- end:ai_drawing_prompt_optimizer_1 ----