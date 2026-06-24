import { Button } from '@questionnaire/ui';

function pageItems(page: number, pageCount: number): Array<number | 'ellipsis'> {
  if (pageCount <= 7) return Array.from({ length: pageCount }, (_, index) => index + 1);
  const items: Array<number | 'ellipsis'> = [1];
  const start = Math.max(2, page - 1);
  const end = Math.min(pageCount - 1, page + 1);
  if (start > 2) items.push('ellipsis');
  for (let value = start; value <= end; value += 1) items.push(value);
  if (end < pageCount - 1) items.push('ellipsis');
  items.push(pageCount);
  return items;
}

type CrudPaginationProps = {
  page: number
  pageCount: number
  total: number
  onChange: (next: number) => void
};

export function CrudPagination({ page, pageCount, total, onChange }: CrudPaginationProps) {
  if (pageCount <= 1) return null;
  return (
    <div className="mt-3 flex items-center justify-between gap-3 text-sm">
      <span className="text-muted-foreground">共 {total} 条</span>
      <div className="flex items-center gap-1">
        <Button variant="outline" className="h-8 px-2.5" disabled={page <= 1} onClick={() => onChange(page - 1)}>上一页</Button>
        {pageItems(page, pageCount).map((item, index) => (item === 'ellipsis' ? (
          <span key={`ellipsis-${index}`} className="px-1.5 text-muted-foreground">…</span>
        ) : (
          <Button
            key={item}
            variant={item === page ? 'default' : 'outline'}
            className="h-8 min-w-[2rem] px-2"
            onClick={() => onChange(item)}
          >
            {item}
          </Button>
        )))}
        <Button variant="outline" className="h-8 px-2.5" disabled={page >= pageCount} onClick={() => onChange(page + 1)}>下一页</Button>
      </div>
    </div>
  );
}
