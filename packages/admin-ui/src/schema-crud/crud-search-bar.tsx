import { useEffect, useState } from 'react';
import { Button, Input, Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@questionnaire/ui';
import type { CrudField, SelectOption } from './schema-types';

type CrudSearchBarProps<T> = {
  fields: CrudField<T>[]
  onSearch: (draft: Record<string, string>) => void
}

const useFieldOptions = (field: CrudField<unknown>): SelectOption[] => {
  const [options, setOptions] = useState<SelectOption[]>(Array.isArray(field.options) ? field.options : []);
  useEffect(() => {
    if (typeof field.options !== 'function') return;
    const controller = new AbortController();
    field.options(controller.signal).then(next => { if (!controller.signal.aborted) setOptions(next); }).catch(() => undefined);
    return () => controller.abort();
  }, [field]);
  return options;
};

function SearchControl<T>({ field, value, onChange }: { field: CrudField<T>; value: string; onChange: (next: string) => void }) {
  const options = useFieldOptions(field as CrudField<unknown>);
  if (field.type === 'select' || field.type === 'switch' || field.format?.type === 'tag') {
    let opts: SelectOption[];
    if (field.type === 'switch') {
      opts = [{ label: '启用', value: 'true' }, { label: '停用', value: 'false' }];
    } else if (field.format?.type === 'tag') {
      opts = Object.entries(field.format.map).map(([key, [label]]) => ({ label, value: key }));
    } else {
      opts = options;
    }
    return (
      <Select value={value || 'all'} onValueChange={next => onChange(next)}>
        <SelectTrigger className="h-9 w-[160px]"><SelectValue /></SelectTrigger>
        <SelectContent>
          <SelectItem value="all">全部{field.label}</SelectItem>
          {opts.map(option => <SelectItem key={option.value} value={option.value}>{option.label}</SelectItem>)}
        </SelectContent>
      </Select>
    );
  }
  return <Input className="w-56" placeholder={`搜索${field.label}`} value={value} onChange={event => onChange(event.target.value)} />;
}

export function CrudSearchBar<T>({ fields, onSearch }: CrudSearchBarProps<T>) {
  const searchable = fields.filter(field => field.searchable);
  const [draft, setDraft] = useState<Record<string, string>>({});
  const set = (name: string, next: string) => setDraft(prev => ({ ...prev, [name]: next }));
  return (
    <div className="flex items-center justify-end gap-2">
      {searchable.map(field => (
        <SearchControl key={field.name} field={field} value={draft[field.name] ?? ''} onChange={next => set(field.name, next)} />
      ))}
      <Button onClick={() => onSearch(draft)}>查询</Button>
      <Button variant="outline" onClick={() => { setDraft({}); onSearch({}); }}>重置</Button>
    </div>
  );
}
