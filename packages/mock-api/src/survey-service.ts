import { modelItems, questionConfigs, surveySettings, surveys } from './data';
import type {
  ModelFieldConfig,
  ModelItem,
  PageResult,
  QuestionConfig,
  SurveyRecord,
  SurveyGroup,
  SurveySettings,
  SurveyStatus
} from './types';

export type SurveyQuery = {
  keyword?: string
  status?: string
  page?: number
  pageSize?: number
}

export type ModelItemQuery = {
  surveyId?: string
  keyword?: string
  enabled?: string
  page?: number
  pageSize?: number
}

export type QuestionConfigQuery = {
  surveyId?: string
  keyword?: string
  groupId?: string
  enabled?: string
  page?: number
  pageSize?: number
}

const STATUS_BY_LABEL: Record<string, SurveyStatus> = {
  进行中: 'running',
  已结束: 'ended',
  草稿: 'draft'
};

let surveySeq = surveys.length;
let groupSeq = surveys.reduce((total, survey) => total + survey.groups.length, 0);
let modelItemSeq = modelItems.length;
let questionConfigSeq = questionConfigs.length;

const todayStr = (): string => new Date().toISOString().slice(0, 10);

const toPeriod = (start?: string, end?: string): string => `${start || '—'} ~ ${end || '—'}`;

const toStringArray = (value: unknown): string[] => {
  if (!Array.isArray(value)) return [];

  return value.map(item => String(item).trim()).filter(Boolean);
};

const toSurveyGroups = (input: unknown): SurveyGroup[] => {
  const values = Array.isArray(input)
    ? input
    : String(input ?? '').split(/\r?\n|,/);
  const names = values.map(item => String(item).trim()).filter(Boolean);
  const finalNames = names.length > 0 ? names : ['基础信息', '综合意向', '联系方式'];

  return finalNames.map((name, index) => {
    groupSeq += 1;

    return {
      id: `group-${groupSeq}`,
      name,
      sort: index + 1
    };
  });
};

const findSurvey = (surveyId?: string): SurveyRecord => {
  const survey = surveys.find(item => item.id === surveyId) ?? surveys[0];
  if (!survey) throw new Error('问卷不存在');

  return survey;
};

const getGroupName = (surveyId: string | undefined, groupId?: string): string => {
  const survey = findSurvey(surveyId);

  return survey.groups.find(group => group.id === groupId)?.name ?? survey.groups[0]?.name ?? '未分组';
};

export const querySurveys = (query: SurveyQuery = {}): PageResult<SurveyRecord> => {
  const keyword = query.keyword?.trim() ?? '';
  const page = query.page ?? 1;
  const pageSize = query.pageSize ?? 10;
  const status = query.status && query.status !== 'all' ? STATUS_BY_LABEL[query.status] ?? query.status : '';
  const filtered = surveys
    .filter(survey => keyword.length === 0 || survey.name.includes(keyword))
    .filter(survey => status.length === 0 || survey.status === status);
  const start = (page - 1) * pageSize;
  return { records: filtered.slice(start, start + pageSize), total: filtered.length, page, pageSize };
};

export const createSurvey = (input: { name: string; start?: string; end?: string; groups?: unknown }): SurveyRecord => {
  surveySeq += 1;
  const survey: SurveyRecord = {
    id: `s-${surveySeq}`,
    name: input.name.trim(),
    groups: toSurveyGroups(input.groups),
    period: toPeriod(input.start, input.end),
    status: 'draft',
    participants: 0,
    createdAt: todayStr()
  };
  surveys.unshift(survey);
  return survey;
};

export const updateSurvey = (id: string, input: Partial<SurveyRecord>): SurveyRecord => {
  const survey = surveys.find(item => item.id === id);
  if (!survey) throw new Error('问卷不存在');
  Object.assign(survey, {
    name: input.name?.trim() ?? survey.name,
    groups: input.groups ? toSurveyGroups(input.groups) : survey.groups,
    period: input.period ?? survey.period,
    status: input.status ?? survey.status
  });
  return survey;
};

export const removeSurvey = (id: string): void => {
  const index = surveys.findIndex(item => item.id === id);
  if (index >= 0) surveys.splice(index, 1);
};

export const publishSurvey = (id: string): SurveyRecord => {
  const survey = surveys.find(item => item.id === id);
  if (!survey) throw new Error('问卷不存在');
  if (survey.period.includes('—')) throw new Error('请先设置完整调研周期再发布');
  survey.status = 'running';
  return survey;
};

export const duplicateSurvey = (id: string): SurveyRecord => {
  const source = surveys.find(item => item.id === id);
  if (!source) throw new Error('问卷不存在');
  surveySeq += 1;
  const copy: SurveyRecord = {
    id: `s-${surveySeq}`,
    name: `${source.name}（副本）`,
    groups: source.groups.map(group => {
      groupSeq += 1;

      return { ...group, id: `group-${groupSeq}` };
    }),
    period: '— ~ —',
    status: 'draft',
    participants: 0,
    createdAt: todayStr()
  };
  const index = surveys.findIndex(item => item.id === id);
  surveys.splice(index + 1, 0, copy);
  return copy;
};

export const queryModelItems = (query: ModelItemQuery = {}): PageResult<ModelItem> => {
  const keyword = query.keyword?.trim() ?? '';
  const page = query.page ?? 1;
  const pageSize = query.pageSize ?? 10;
  const filtered = modelItems
    .filter(item => !query.surveyId || item.surveyId === query.surveyId)
    .filter(item => keyword.length === 0 || item.series.includes(keyword))
    .filter(item => !query.enabled || query.enabled === 'all' || String(item.enabled) === query.enabled)
    .sort((left, right) => left.sort - right.sort);
  const start = (page - 1) * pageSize;

  return {
    records: filtered.slice(start, start + pageSize),
    total: filtered.length,
    page,
    pageSize
  };
};

export const createModelItem = (input: Partial<ModelItem>): ModelItem => {
  modelItemSeq += 1;
  const fieldConfigs = normalizeFieldConfigs(input.fieldConfigs, input.fields);
  const item: ModelItem = {
    id: `config-${modelItemSeq}`,
    surveyId: input.surveyId ?? surveys[0]?.id ?? '',
    sort: input.sort ?? modelItems.length + 1,
    series: input.series?.trim() || '未命名模型系列',
    description: input.description?.trim(),
    models: toStringArray(input.models),
    fieldConfigs,
    fields: fieldConfigs.filter(field => field.enabled).map(field => field.name),
    enabled: input.enabled ?? true
  };
  modelItems.unshift(item);

  return item;
};

export const updateModelItem = (id: string, input: Partial<ModelItem>): ModelItem => {
  const item = modelItems.find(config => config.id === id);
  if (!item) throw new Error('模型配置不存在');
  const fieldConfigs = input.fieldConfigs
    ? normalizeFieldConfigs(input.fieldConfigs, input.fields)
    : item.fieldConfigs;
  Object.assign(item, {
    sort: input.sort ?? item.sort,
    series: input.series?.trim() ?? item.series,
    description: input.description?.trim() ?? item.description,
    models: input.models ? toStringArray(input.models) : item.models,
    fieldConfigs,
    fields: input.fieldConfigs
      ? fieldConfigs.filter(field => field.enabled).map(field => field.name)
      : item.fields,
    enabled: input.enabled ?? item.enabled
  });

  return item;
};

export const removeModelItem = (id: string): void => {
  const index = modelItems.findIndex(item => item.id === id);
  if (index >= 0) modelItems.splice(index, 1);
};

export const queryQuestionConfigs = (query: QuestionConfigQuery = {}): PageResult<QuestionConfig> => {
  const keyword = query.keyword?.trim() ?? '';
  const page = query.page ?? 1;
  const pageSize = query.pageSize ?? 10;
  const filtered = questionConfigs
    .filter(item => !query.surveyId || item.surveyId === query.surveyId)
    .filter(item => keyword.length === 0 || item.title.includes(keyword))
    .filter(item => !query.groupId || query.groupId === 'all' || item.groupId === query.groupId)
    .filter(item => !query.enabled || query.enabled === 'all' || String(item.enabled) === query.enabled)
    .sort((left, right) => {
      const survey = findSurvey(query.surveyId ?? left.surveyId);
      const leftGroupSort = survey.groups.find(group => group.id === left.groupId)?.sort ?? 999;
      const rightGroupSort = survey.groups.find(group => group.id === right.groupId)?.sort ?? 999;

      return leftGroupSort - rightGroupSort || left.sort - right.sort;
    });
  const start = (page - 1) * pageSize;

  return {
    records: filtered.slice(start, start + pageSize),
    total: filtered.length,
    page,
    pageSize
  };
};

export const createQuestionConfig = (input: Partial<QuestionConfig>): QuestionConfig => {
  questionConfigSeq += 1;
  const question: QuestionConfig = {
    id: `question-${questionConfigSeq}`,
    surveyId: input.surveyId ?? surveys[0]?.id ?? '',
    groupId: input.groupId ?? findSurvey(input.surveyId).groups[0]?.id ?? '',
    group: getGroupName(input.surveyId, input.groupId),
    title: input.title?.trim() || '未命名题目',
    type: input.type ?? 'single',
    options: toStringArray(input.options),
    required: input.required ?? true,
    enabled: input.enabled ?? true,
    sort: input.sort ?? questionConfigs.length + 1
  };
  questionConfigs.push(question);

  return question;
};

export const updateQuestionConfig = (
  id: string,
  input: Partial<QuestionConfig>
): QuestionConfig => {
  const question = questionConfigs.find(item => item.id === id);
  if (!question) throw new Error('题目配置不存在');
  Object.assign(question, {
    groupId: input.groupId ?? question.groupId,
    group: input.groupId ? getGroupName(question.surveyId, input.groupId) : question.group,
    title: input.title?.trim() ?? question.title,
    type: input.type ?? question.type,
    options: input.options ? toStringArray(input.options) : question.options,
    required: input.required ?? question.required,
    enabled: input.enabled ?? question.enabled,
    sort: input.sort ?? question.sort
  });

  return question;
};

export const removeQuestionConfig = (id: string): void => {
  const index = questionConfigs.findIndex(item => item.id === id);
  if (index >= 0) questionConfigs.splice(index, 1);
};

export const getSurveySettings = (): SurveySettings => ({ ...surveySettings });

export const updateSurveySettings = (input: Partial<SurveySettings>): SurveySettings => {
  Object.assign(surveySettings, {
    requireContact: input.requireContact ?? surveySettings.requireContact,
    requireVerifyCode: input.requireVerifyCode ?? surveySettings.requireVerifyCode,
    identifyInviteLink: input.identifyInviteLink ?? surveySettings.identifyInviteLink
  });

  return getSurveySettings();
};

export const listSurveyGroups = (surveyId?: string): SurveyGroup[] => {
  return [...findSurvey(surveyId).groups].sort((left, right) => left.sort - right.sort);
};

function normalizeFieldConfigs(input: unknown, fallbackFields: unknown = []): ModelFieldConfig[] {
  if (!Array.isArray(input)) {
    return toStringArray(fallbackFields).map((name, index) => ({
      name,
      enabled: true,
      required: index < 4,
      options: []
    }));
  }

  return input.map((item, index) => {
    const record = item as Partial<ModelFieldConfig>;
    const name = String(record.name ?? '').trim();

    return {
      name,
      enabled: record.enabled ?? true,
      required: record.required ?? index < 4,
      options: toStringArray(record.options)
    };
  }).filter(item => item.name.length > 0);
}
