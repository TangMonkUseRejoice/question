import { surveys } from './data';
import type { PageResult, SurveyRecord, SurveyStatus } from './types';

export type SurveyQuery = {
  keyword?: string
  status?: string
  page?: number
  pageSize?: number
}

const STATUS_BY_LABEL: Record<string, SurveyStatus> = {
  进行中: 'running',
  已结束: 'ended',
  草稿: 'draft'
};

let surveySeq = surveys.length;

const todayStr = (): string => new Date().toISOString().slice(0, 10);

const toPeriod = (start?: string, end?: string): string => `${start || '—'} ~ ${end || '—'}`;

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

export const createSurvey = (input: { name: string; start?: string; end?: string }): SurveyRecord => {
  surveySeq += 1;
  const survey: SurveyRecord = {
    id: `s-${surveySeq}`,
    name: input.name.trim(),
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
    period: '— ~ —',
    status: 'draft',
    participants: 0,
    createdAt: todayStr()
  };
  const index = surveys.findIndex(item => item.id === id);
  surveys.splice(index + 1, 0, copy);
  return copy;
};
