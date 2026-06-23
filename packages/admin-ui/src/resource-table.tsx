import { Badge, Button } from "@questionnaire/ui"
import type { ReactNode } from "react"

export interface ResourceColumn<T> {
  key: string
  title: string
  render: (record: T) => ReactNode
  className?: string
}

interface ResourceTableProps<T> {
  records: T[]
  columns: Array<ResourceColumn<T>>
  getRowKey: (record: T) => string
  emptyText?: string
}

export function ResourceTable<T>({ records, columns, getRowKey, emptyText = "暂无数据" }: ResourceTableProps<T>) {
  if (records.length === 0) {
    return <div className="rounded-lg border bg-background p-10 text-center text-sm text-muted-foreground">{emptyText}</div>
  }

  return (
    <div className="overflow-hidden rounded-lg border">
      <table className="w-full min-w-[760px] border-collapse text-sm">
        <thead className="bg-muted/70 text-left text-muted-foreground">
          <tr>
            {columns.map((column) => (
              <th key={column.key} className={column.className ?? "px-4 py-3 font-medium"}>
                {column.title}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {records.map((record) => (
            <tr key={getRowKey(record)} className="border-t bg-background">
              {columns.map((column) => (
                <td key={column.key} className={column.className ?? "px-4 py-3 align-middle"}>
                  {column.render(record)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

interface RowActionsProps {
  children?: ReactNode
}

export function RowActions({ children }: RowActionsProps) {
  return <div className="flex items-center gap-1">{children}</div>
}

interface StatusBadgeProps {
  children: ReactNode
  tone?: "success" | "warning" | "muted" | "info"
}

const toneClass = {
  success: "border-green-200 bg-green-50 text-green-700",
  warning: "border-amber-200 bg-amber-50 text-amber-700",
  muted: "bg-muted text-muted-foreground",
  info: "border-blue-200 bg-blue-50 text-blue-700"
}

export function StatusBadge({ children, tone = "muted" }: StatusBadgeProps) {
  return <Badge className={toneClass[tone]}>{children}</Badge>
}

export function TextAction({ children }: { children: ReactNode }) {
  return (
    <Button variant="ghost" className="h-8 px-2">
      {children}
    </Button>
  )
}
