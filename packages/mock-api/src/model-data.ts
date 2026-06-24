import type { LibraryModel, ModelVendor } from './model-types';

export const vendors: ModelVendor[] = [
  { id: 'v-anthropic', name: 'Anthropic', slug: 'anthropic', description: 'Claude 系列', enabled: true, sort: 1, createdAt: '2026-06-20' },
  { id: 'v-openai', name: 'OpenAI', slug: 'openai', description: 'GPT 系列', enabled: true, sort: 2, createdAt: '2026-06-20' },
  { id: 'v-google', name: 'Google', slug: 'google', description: 'Gemini 系列', enabled: true, sort: 3, createdAt: '2026-06-20' },
  { id: 'v-deepseek', name: 'DeepSeek', slug: 'deepseek', description: 'DeepSeek 系列', enabled: true, sort: 4, createdAt: '2026-06-20' },
  { id: 'v-zhipu', name: '智谱', slug: 'zhipu', description: 'GLM 系列', enabled: true, sort: 5, createdAt: '2026-06-20' },
  { id: 'v-ali', name: '阿里巴巴', slug: 'ali', description: 'Qwen 系列', enabled: true, sort: 6, createdAt: '2026-06-20' },
  { id: 'v-moonshot', name: 'Moonshot', slug: 'moonshot', description: 'Kimi 系列', enabled: true, sort: 7, createdAt: '2026-06-20' },
  { id: 'v-minimax', name: 'MiniMax', slug: 'minimax', description: 'MiniMax 系列', enabled: true, sort: 8, createdAt: '2026-06-20' }
];

const seed: Array<[vendorId: string, names: string[]]> = [
  ['v-anthropic', ['claude-opus-4-8', 'claude-opus-4-7', 'claude-sonnet-4-6', 'claude-haiku-4-5', 'claude-fable-5']],
  ['v-openai', ['gpt-5.4', 'gpt-5.3-chat', 'gpt-5.2', 'gpt-4.1', 'gpt-4o']],
  ['v-google', ['gemini-3-pro-preview', 'gemini-3-flash-preview', 'gemini-2.5-pro', 'gemini-2.5-flash']],
  ['v-deepseek', ['deepseek-v4-pro', 'deepseek-v4-flash', 'deepseek-v3.1', 'deepseek-v3', 'deepseek-r1']],
  ['v-zhipu', ['glm-5.1', 'glm-5']],
  ['v-ali', ['qwen3.7-max', 'qwen3.7-plus', 'qwen3.6-plus', 'qwen3.5-plus', 'qwen-plus']],
  ['v-moonshot', ['kimi-k2.6', 'kimi-k2.5']],
  ['v-minimax', ['MiniMax-M2.5', 'MiniMax-M2.1']]
];

export const libraryModels: LibraryModel[] = seed.flatMap(([vendorId, names]) =>
  names.map((name, index) => ({
    id: `m-${name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`,
    name,
    vendorId,
    enabled: true,
    sort: index + 1,
    createdAt: '2026-06-20'
  }))
);
