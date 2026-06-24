import { Button } from '@questionnaire/ui';
import { ResourceTable, RowActions } from '../resource-table';
import type { ResourceColumn } from '../resource-table';
import { renderCell } from './format';
import type { CrudSchema, RowAction } from './schema-types';

const toneClassMap: Record<string, string> = {
  danger: 'text-destructive',
  muted: 'text-muted-foreground'
};
const getToneClass = (tone?: string) => toneClassMap[tone ?? ''] ?? 'text-primary';

type CrudTableProps<T> = {
  schema: CrudSchema<T>
  records: T[]
  onEdit: (row: T) => void
  refetch: () => void
  onDelete: (row: T) => void
}

export function CrudTable<T>({ schema, records, onEdit, refetch, onDelete }: CrudTableProps<T>) {
  const columns: Array<ResourceColumn<T>> = schema.fields
    .filter(field => !field.hideInTable)
    .map(field => ({
      key: field.name,
      title: field.label,
      className: 'px-4 py-3',
      render: row => renderCell(field, row)
    }));

  const runAction = async (action: RowAction<T>, row: T) => {
    if (action.confirm) {
      const message = typeof action.confirm === 'function' ? action.confirm(row) : action.confirm;
      if (!window.confirm(message)) return;
    }
    try {
      await action.onClick(row, { refetch });
    } catch (error) {
      window.alert(error instanceof Error ? error.message : '操作失败');
    }
  };

  columns.push({
    key: '__actions',
    title: '操作',
    className: 'px-4 py-3 whitespace-nowrap',
    render: row => (
      <RowActions>
        {(schema.enableEdit ?? true) ? <Button variant="ghost" className="h-8 px-2 text-primary" onClick={() => onEdit(row)}>编辑</Button> : null}
        {(schema.rowActions ?? []).filter(action => !action.visible || action.visible(row)).map(action => (
          <Button
            key={action.label}
            variant="ghost"
            className={`h-8 px-2 ${getToneClass(action.tone)}`}
            onClick={() => runAction(action, row)}
          >
            {action.label}
          </Button>
        ))}
        {(schema.enableDelete ?? true) ? <Button variant="ghost" className="h-8 px-2 text-destructive" onClick={() => onDelete(row)}>删除</Button> : null}
      </RowActions>
    )
  });

  return <ResourceTable records={records} columns={columns} getRowKey={schema.rowKey} emptyText={schema.emptyText} />;
}
