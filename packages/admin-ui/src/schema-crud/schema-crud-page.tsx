import { useCallback, useEffect, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { Loader2 } from 'lucide-react';
import { Button } from '@questionnaire/ui';
import { PageHeader } from '../page';
import { CrudFormDialog } from './crud-form-dialog';
import { CrudPagination } from './crud-pagination';
import { CrudSearchBar } from './crud-search-bar';
import { CrudTable } from './crud-table';
import type { CrudSchema, PageResult } from './schema-types';

type SchemaCrudPageProps<T> = {
  schema: CrudSchema<T>
  title: string
  description?: string
  headerActions?: ReactNode
  hideHeader?: boolean
}

const emptyPage = <T, >(): PageResult<T> => ({ records: [], total: 0, page: 1, pageSize: 10 });

export function SchemaCrudPage<T>({
  schema,
  title,
  description,
  headerActions,
  hideHeader = false
}: SchemaCrudPageProps<T>) {
  const [search, setSearch] = useState<Record<string, string>>({});
  const [page, setPage] = useState(1);
  const [data, setData] = useState<PageResult<T>>(emptyPage<T>());
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<T | null>(null);
  const reqId = useRef(0);
  const loadedRef = useRef(false);

  const load = useCallback(() => {
    const id = reqId.current + 1;
    reqId.current = id;
    const controller = new AbortController();
    // 首次加载才清空显示；后续翻页/搜索保留旧数据，只标记刷新中，避免整表闪烁
    if (loadedRef.current) setRefreshing(true);
    else setLoading(true);
    setError(null);
    schema.api.list({ ...search, page, pageSize: schema.pageSize ?? 10 }, controller.signal)
      .then(next => { if (reqId.current === id) { setData(next); loadedRef.current = true; } })
      .catch(reason => { if (reqId.current === id && reason?.name !== 'AbortError') setError(reason instanceof Error ? reason.message : '加载失败'); })
      .finally(() => { if (reqId.current === id) { setLoading(false); setRefreshing(false); } });
    return () => controller.abort();
  }, [schema.api, search, page, schema.pageSize]);

  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => load(), [load]);

  const refetch = useCallback(() => load(), [load]);

  const openCreate = () => { setEditing(null); setDialogOpen(true); };
  const openEdit = (row: T) => { setEditing(row); setDialogOpen(true); };

  const handleSubmit = async (values: Record<string, unknown>) => {
    if (editing) await schema.api.update(schema.rowKey(editing), values);
    else await schema.api.create(values);
    refetch();
  };

  const handleDelete = async (row: T) => {
    const message = schema.deleteConfirm ? schema.deleteConfirm(row) : '确认删除该记录？此操作不可恢复。';
    if (!window.confirm(message)) return;
    try { await schema.api.remove(schema.rowKey(row)); refetch(); }
    catch (reason) { window.alert(reason instanceof Error ? reason.message : '删除失败'); }
  };

  const initialValues = (editing ?? {}) as Record<string, unknown>;
  const pageCount = Math.max(1, Math.ceil(data.total / (schema.pageSize ?? 10)));

  return (
    <div className="space-y-5">
      {hideHeader ? null : <PageHeader title={title} description={description} actions={headerActions} />}
      {error ? <div className="rounded-md border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive">{error}</div> : null}
      <div className="rounded-lg border bg-background p-4">
        <div className="mb-3 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Button onClick={openCreate}>新建</Button>
            {(schema.toolbarActions ?? []).map(action => (
              <Button key={action.label} variant="outline" onClick={action.onClick}>{action.label}</Button>
            ))}
          </div>
          {(schema.search ?? true) ? <CrudSearchBar fields={schema.fields} onSearch={next => { setPage(1); setSearch(next); }} /> : null}
        </div>
        {loading ? (
          <div className="flex items-center justify-center py-16 text-muted-foreground">
            <Loader2 className="size-6 animate-spin text-primary" />
          </div>
        ) : (
          <div className="relative">
            {refreshing ? (
              <div className="absolute inset-0 z-10 flex items-center justify-center rounded-lg bg-background/60 backdrop-blur-[2px]">
                <Loader2 className="size-6 animate-spin text-primary" />
              </div>
            ) : null}
            <CrudTable schema={schema} records={data.records} onEdit={openEdit} refetch={refetch} onDelete={handleDelete} />
          </div>
        )}
        <CrudPagination page={page} pageCount={pageCount} total={data.total} onChange={setPage} />
      </div>
      <CrudFormDialog
        open={dialogOpen}
        mode={editing ? 'edit' : 'create'}
        title={editing ? schema.editTitle ?? '编辑' : schema.createTitle ?? '新建'}
        fields={schema.fields}
        initial={initialValues}
        onClose={() => setDialogOpen(false)}
        onSubmit={handleSubmit}
      />
    </div>
  );
}
