import type { ReactNode } from 'react';

export type SelectOption = { label: string; value: string }

export type Tone = 'success' | 'warning' | 'muted' | 'info' | 'danger'

export type CrudFormat =
  | { type: 'tag'; map: Record<string, [label: string, tone: Tone]> }
  | { type: 'enum'; map: Record<string, string> }
  | { type: 'date' }

export type CrudFieldType =
  | 'text'
  | 'textarea'
  | 'select'
  | 'multiSelect'
  | 'number'
  | 'switch'
  | 'date'
  | 'dateRange'

export type CrudField<T> = {
  name: keyof T & string
  label: string
  type?: CrudFieldType
  required?: boolean
  searchable?: boolean
  hideInTable?: boolean
  hideInForm?: boolean
  options?: SelectOption[] | ((signal: AbortSignal) => Promise<SelectOption[]>)
  rangeKeys?: [string, string]
  format?: CrudFormat
  width?: number | string
  placeholder?: string
  cell?: (row: T) => ReactNode
}

export type PageResult<T> = { records: T[]; total: number; page: number; pageSize: number }

export type CrudApi<T> = {
  list: (query: Record<string, unknown>, signal: AbortSignal) => Promise<PageResult<T>>
  create: (input: Record<string, unknown>) => Promise<T>
  update: (id: string, input: Record<string, unknown>) => Promise<T>
  remove: (id: string) => Promise<void>
}

export type RowAction<T> = {
  label: string
  tone?: 'primary' | 'danger' | 'muted'
  visible?: (row: T) => boolean
  confirm?: string | ((row: T) => string)
  onClick: (row: T, ctx: { refetch: () => void }) => void | Promise<void>
}

export type ToolbarAction = {
  label: string
  onClick: () => void
}

export type CrudSchema<T> = {
  rowKey: (row: T) => string
  fields: CrudField<T>[]
  api: CrudApi<T>
  search?: boolean
  rowActions?: RowAction<T>[]
  toolbarActions?: ToolbarAction[]
  createTitle?: string
  editTitle?: string
  emptyText?: string
  pageSize?: number
  enableEdit?: boolean
  enableDelete?: boolean
  deleteConfirm?: (row: T) => string
}

export function defineCrudSchema<T>(config: CrudSchema<T>): CrudSchema<T> {
  return config;
}
