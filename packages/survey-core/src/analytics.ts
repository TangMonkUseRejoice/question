import type { Survey } from './types';

export function summarizeSurveys(surveys: Survey[]) {
  const totalResponses = surveys.reduce((sum, survey) => sum + survey.responseCount, 0);
  const publishedCount = surveys.filter(survey => survey.status === 'published').length;
  const draftCount = surveys.filter(survey => survey.status === 'draft').length;

  return {
    totalSurveys: surveys.length,
    totalResponses,
    publishedCount,
    draftCount
  };
}

export function statusLabel(status: Survey['status']) {
  const labels: Record<Survey['status'], string> = {
    draft: '草稿',
    published: '已发布',
    paused: '已暂停',
    closed: '已关闭'
  };

  return labels[status];
}
