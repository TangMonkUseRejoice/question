import { defineCrudSchema, SchemaCrudPage } from '@questionnaire/admin-ui';
import type { ModelVendor } from '@questionnaire/mock-api';
import { useMemo } from 'react';
import { createVendorApi, fetchVendors, removeVendorApi, updateVendorApi } from '../../services/admin-api';

export function ModelVendorsPage() {
  const schema = useMemo(() => defineCrudSchema<ModelVendor>({
    rowKey: row => row.id,
    createTitle: '新建厂商',
    editTitle: '编辑厂商',
    emptyText: '暂无厂商',
    deleteConfirm: row => `确认删除厂商「${row.name}」？`,
    fields: [
      { name: 'name', label: '厂商名称', type: 'text', required: true, searchable: true },
      { name: 'slug', label: '标识', type: 'text', required: true },
      { name: 'description', label: '说明', type: 'textarea', hideInTable: true },
      { name: 'enabled', label: '状态', type: 'switch', searchable: true, format: { type: 'tag', map: { true: ['启用', 'success'], false: ['停用', 'muted'] } } },
      { name: 'sort', label: '排序', type: 'number' },
      { name: 'createdAt', label: '创建时间', type: 'date', hideInForm: true, format: { type: 'date' } }
    ],
    api: {
      list: (query, signal) => fetchVendors(query, { signal }),
      create: input => createVendorApi(input),
      update: (id, input) => updateVendorApi(id, input),
      remove: id => removeVendorApi(id)
    },
    rowActions: [
      {
        label: '切换状态',
        tone: 'muted',
        onClick: async (row, ctx) => { await updateVendorApi(row.id, { enabled: !row.enabled }); ctx.refetch(); }
      }
    ]
  }), []);

  return <SchemaCrudPage schema={schema} title="模型厂商管理" description="维护全局模型库的厂商；厂商下存在模型时不可删除。" />;
}
