import { defineCrudSchema, SchemaCrudPage } from '@questionnaire/admin-ui';
import type { LibraryModelRow } from '@questionnaire/mock-api';
import { useMemo } from 'react';
import { createModelApi, fetchLibraryModels, fetchVendors, removeModelApi, updateModelApi } from '../../services/admin-api';

export function ModelsPage() {
  const schema = useMemo(() => defineCrudSchema<LibraryModelRow>({
    rowKey: row => row.id,
    createTitle: '新建模型',
    editTitle: '编辑模型',
    emptyText: '暂无模型',
    deleteConfirm: row => `确认删除模型「${row.name}」？`,
    fields: [
      { name: 'name', label: '模型名称', type: 'text', required: true, searchable: true },
      {
        name: 'vendorId', label: '厂商', type: 'select', required: true, searchable: true,
        options: async signal => {
          const page = await fetchVendors({ pageSize: 100 }, { signal });
          return page.records.map(vendor => ({ label: vendor.name, value: vendor.id }));
        },
        cell: row => row.vendorName
      },
      { name: 'enabled', label: '状态', type: 'switch', searchable: true, format: { type: 'tag', map: { true: ['启用', 'success'], false: ['停用', 'muted'] } } },
      { name: 'sort', label: '排序', type: 'number' },
      { name: 'createdAt', label: '创建时间', type: 'date', hideInForm: true, format: { type: 'date' } }
    ],
    api: {
      list: (query, signal) => fetchLibraryModels(query, { signal }),
      create: input => createModelApi(input),
      update: (id, input) => updateModelApi(id, input),
      remove: id => removeModelApi(id)
    },
    rowActions: [
      { label: '切换状态', tone: 'muted', onClick: async (row, ctx) => { await updateModelApi(row.id, { enabled: !row.enabled }); ctx.refetch(); } }
    ]
  }), []);

  return <SchemaCrudPage schema={schema} title="模型管理" description="维护全局模型库；模型归属厂商，配置问卷时从这里勾选候选模型。" />;
}
