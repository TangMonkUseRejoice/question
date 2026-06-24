import { defineCrudSchema, SchemaCrudPage } from '@questionnaire/admin-ui';
import type { SurveyRecord } from '@questionnaire/mock-api';
import { useToast } from '@questionnaire/ui';
import { useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  createSurveyApi, duplicateSurveyApi, fetchSurveyPage, publishSurveyApi, removeSurveyApi, updateSurveyApi
} from '../../services/admin-api';

export function SurveysPage() {
  const navigate = useNavigate();
  const toast = useToast();

  const schema = useMemo(() => defineCrudSchema<SurveyRecord>({
    rowKey: row => row.id,
    enableEdit: false,
    createTitle: '新建问卷',
    editTitle: '编辑问卷',
    emptyText: '没有匹配的问卷',
    deleteConfirm: row => `确认删除问卷「${row.name}」？此操作不可恢复。`,
    fields: [
      { name: 'name', label: '问卷名称', type: 'text', required: true, searchable: true, cell: row => row.name },
      { name: 'period', label: '调研周期', type: 'dateRange', rangeKeys: ['start', 'end'], cell: row => row.period },
      {
        name: 'groups',
        label: '题目分组',
        type: 'textarea',
        required: true,
        hideInTable: true,
        placeholder: '每行一个分组，顺序即答题端展示顺序\n基础信息\n综合意向\n联系方式'
      },
      {
        name: 'status', label: '状态', type: 'select', searchable: true, hideInForm: true,
        format: { type: 'tag', map: { running: ['进行中', 'success'], ended: ['已结束', 'muted'], draft: ['草稿', 'warning'] } }
      },
      { name: 'participants', label: '参与数', type: 'number', hideInForm: true },
      { name: 'createdAt', label: '创建时间', type: 'date', hideInForm: true, format: { type: 'date' } }
    ],
    api: {
      list: (query, signal) => fetchSurveyPage(query, { signal }),
      create: input => createSurveyApi(input as { name: string; start?: string; end?: string; groups?: unknown }),
      update: (id, input) => updateSurveyApi(id, input),
      remove: id => removeSurveyApi(id)
    },
    rowActions: [
      { label: '配置', tone: 'primary', onClick: row => navigate(`/surveys/${row.id}/config`) },
      {
        label: '发布', tone: 'primary', visible: row => row.status === 'draft',
        onClick: async (row, ctx) => {
          try { await publishSurveyApi(row.id); toast('问卷已发布'); ctx.refetch(); }
          catch (error) { toast(error instanceof Error ? error.message : '发布失败'); }
        }
      },
      { label: '复制', tone: 'primary', onClick: async (row, ctx) => { await duplicateSurveyApi(row.id); toast('已复制为草稿'); ctx.refetch(); } }
    ]
  }), [navigate, toast]);

  return <SchemaCrudPage schema={schema} title="问卷列表" description="管理所有调研问卷；点击「配置」进入该问卷的配置页。" />;
}
