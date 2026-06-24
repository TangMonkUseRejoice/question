import {
  Badge,
  Button,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow
} from '@questionnaire/ui';
import type { ReactNode } from 'react';

export type ResourceColumn<T> = {
  key: string
  title: string
  render: (record: T) => ReactNode
  className?: string
}

type ResourceTableProps<T> = {
  records: T[]
  columns: Array<ResourceColumn<T>>
  getRowKey: (record: T) => string
  emptyText?: string
}

export function ResourceTable<T>({ records, columns, getRowKey, emptyText = '暂无数据' }: ResourceTableProps<T>) {
  return (
    <Table className="min-w-[760px]">
      <TableHeader className="bg-muted/70">
        <TableRow>
          {columns.map(column => (
            <TableHead key={column.key} className={column.className}>
              {column.title}
            </TableHead>
          ))}
        </TableRow>
      </TableHeader>
      <TableBody>
        {records.length === 0 ? (
          <TableRow className="hover:bg-transparent">
            <TableCell colSpan={columns.length} className="h-48 text-center text-sm text-muted-foreground">
              {emptyText}
            </TableCell>
          </TableRow>
        ) : (
          records.map(record => (
            <TableRow key={getRowKey(record)}>
              {columns.map(column => (
                <TableCell key={column.key} className={column.className}>
                  {column.render(record)}
                </TableCell>
              ))}
            </TableRow>
          ))
        )}
      </TableBody>
    </Table>
  );
}

type RowActionsProps = {
  children?: ReactNode
}

export function RowActions({ children }: RowActionsProps) {
  return <div className="flex items-center gap-1">{children}</div>;
}

type StatusBadgeProps = {
  children: ReactNode
  tone?: 'success' | 'warning' | 'muted' | 'info'
}

const toneClass = {
  success: 'border-green-200 bg-green-50 text-green-700',
  warning: 'border-amber-200 bg-amber-50 text-amber-700',
  muted: 'bg-muted text-muted-foreground',
  info: 'border-blue-200 bg-blue-50 text-blue-700'
};

export function StatusBadge({ children, tone = 'muted' }: StatusBadgeProps) {
  return <Badge className={toneClass[tone]}>{children}</Badge>;
}

export function TextAction({ children }: { children: ReactNode }) {
  return (
    <Button variant="ghost" className="h-8 px-2">
      {children}
    </Button>
  );
}
