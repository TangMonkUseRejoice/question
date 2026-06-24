import type { ReactNode } from 'react';
import { StatusBadge } from '../resource-table';
import type { CrudField, CrudFormat } from './schema-types';

const renderFormat = (format: CrudFormat, value: unknown): ReactNode => {
  if (format.type === 'tag') {
    const entry = format.map[String(value)];
    if (!entry) return String(value ?? '—');
    const [label, tone] = entry;
    return <StatusBadge tone={tone === 'danger' ? 'warning' : tone}>{label}</StatusBadge>;
  }
  if (format.type === 'enum') {
    return format.map[String(value)] ?? String(value ?? '—');
  }
  return value ? String(value) : '—';
};

export function renderCell<T>(field: CrudField<T>, row: T): ReactNode {
  if (field.cell) return field.cell(row);
  const value = (row as Record<string, unknown>)[field.name];
  if (field.format) return renderFormat(field.format, value);
  if (value === undefined || value === null || value === '') return '—';
  if (Array.isArray(value)) return value.length > 0 ? value.join(' / ') : '—';
  return String(value);
}
