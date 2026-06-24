import { useEffect, useMemo, useState } from 'react';
import { Check } from 'lucide-react';
import {
  Button,
  DatePicker,
  DateRangePicker,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  Input,
  Label,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  Textarea
} from '@questionnaire/ui';
import type { CrudField, SelectOption } from './schema-types';

type CrudFormDialogProps<T> = {
  open: boolean
  mode: 'create' | 'edit'
  title: string
  fields: CrudField<T>[]
  initial: Record<string, unknown>
  onClose: () => void
  onSubmit: (values: Record<string, unknown>) => Promise<void>
}

const useAsyncOptions = (field: CrudField<unknown>): SelectOption[] => {
  const [options, setOptions] = useState<SelectOption[]>(Array.isArray(field.options) ? field.options : []);
  useEffect(() => {
    if (typeof field.options !== 'function') return;
    const controller = new AbortController();
    field.options(controller.signal).then(next => {
      if (!controller.signal.aborted) setOptions(next);
    }).catch(() => undefined);
    return () => controller.abort();
  }, [field]);
  return options;
};

const toStringArray = (value: unknown): string[] => {
  if (!Array.isArray(value)) return [];

  return value.map(item => String(item));
};

function FieldControl<T>({ field, value, onChange }: {
  field: CrudField<T>
  value: unknown
  onChange: (next: unknown) => void
}) {
  const options = useAsyncOptions(field as CrudField<unknown>);
  const type = field.type ?? 'text';

  if (type === 'textarea') {
    return <Textarea value={String(value ?? '')} placeholder={field.placeholder} onChange={event => onChange(event.target.value)} />;
  }
  if (type === 'number') {
    return <Input type="number" value={value === undefined || value === null ? '' : String(value)} onChange={event => onChange(event.target.value === '' ? undefined : Number(event.target.value))} />;
  }
  if (type === 'switch') {
    return (
      <Select value={value ? 'true' : 'false'} onValueChange={next => onChange(next === 'true')}>
        <SelectTrigger><SelectValue /></SelectTrigger>
        <SelectContent>
          <SelectItem value="true">启用</SelectItem>
          <SelectItem value="false">停用</SelectItem>
        </SelectContent>
      </Select>
    );
  }
  if (type === 'select') {
    return (
      <Select value={value ? String(value) : undefined} onValueChange={next => onChange(next)}>
        <SelectTrigger><SelectValue placeholder={field.placeholder ?? '请选择'} /></SelectTrigger>
        <SelectContent>
          {options.map(option => <SelectItem key={option.value} value={option.value}>{option.label}</SelectItem>)}
        </SelectContent>
      </Select>
    );
  }
  if (type === 'multiSelect') {
    const selected = toStringArray(value);
    const selectedLabels = options
      .filter(option => selected.includes(option.value))
      .map(option => option.label);
    const label = selectedLabels.length > 0 ? selectedLabels.join(' / ') : field.placeholder ?? '请选择';
    const toggle = (next: string) => {
      const exists = selected.includes(next);
      const values = exists ? selected.filter(item => item !== next) : [...selected, next];
      onChange(values);
    };

    return (
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button
            type="button"
            variant="outline"
            className="w-full justify-start overflow-hidden text-left font-normal"
          >
            <span className="truncate">{label}</span>
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent className="max-h-72 w-[var(--radix-dropdown-menu-trigger-width)] overflow-y-auto">
          {options.map(option => {
            const checked = selected.includes(option.value);

            return (
              <DropdownMenuItem
                key={option.value}
                onSelect={event => {
                  event.preventDefault();
                  toggle(option.value);
                }}
              >
                <Check className={`size-4 ${checked ? 'opacity-100' : 'opacity-0'}`} />
                <span>{option.label}</span>
              </DropdownMenuItem>
            );
          })}
        </DropdownMenuContent>
      </DropdownMenu>
    );
  }
  if (type === 'date') {
    return <DatePicker value={String(value ?? '')} placeholder={field.placeholder} onChange={next => onChange(next)} />;
  }
  return <Input value={String(value ?? '')} placeholder={field.placeholder} onChange={event => onChange(event.target.value)} />;
}

export function CrudFormDialog<T>({ open, mode, title, fields, initial, onClose, onSubmit }: CrudFormDialogProps<T>) {
  const formFields = useMemo(() => fields.filter(field => !field.hideInForm), [fields]);
  const [values, setValues] = useState<Record<string, unknown>>(initial);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => { if (open) { setValues(initial); setErrors({}); setSubmitError(null); } }, [open, initial]);

  const setField = (name: string, next: unknown) => setValues(prev => ({ ...prev, [name]: next }));

  const handleSubmit = async () => {
    const nextErrors: Record<string, string> = {};
    formFields.forEach(field => {
      if (field.type === 'dateRange') return;
      const value = values[field.name];
      const emptyArray = Array.isArray(value) && value.length === 0;
      if (field.required && (value === undefined || value === null || value === '' || emptyArray)) {
        nextErrors[field.name] = `请填写${field.label}`;
      }
    });
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;
    setSubmitError(null);
    setSubmitting(true);
    try { await onSubmit(values); onClose(); }
    catch (error) { setSubmitError(error instanceof Error ? error.message : '提交失败'); }
    finally { setSubmitting(false); }
  };

  return (
    <Sheet open={open} onOpenChange={next => { if (!next) onClose(); }}>
      <SheetContent className="max-w-md">
        <SheetHeader><SheetTitle>{title}</SheetTitle></SheetHeader>
        <div className="flex-1 space-y-4 overflow-y-auto p-5">
          {formFields.map(field => field.type === 'dateRange' && field.rangeKeys ? (
            <div key={field.name} className="space-y-1.5">
              <Label>{field.label}</Label>
              <DateRangePicker
                start={String(values[field.rangeKeys[0]] ?? '')}
                end={String(values[field.rangeKeys[1]] ?? '')}
                placeholder={field.placeholder}
                onChange={range => setValues(prev => ({ ...prev, [field.rangeKeys![0]]: range.start, [field.rangeKeys![1]]: range.end }))}
              />
            </div>
          ) : (
            <div key={field.name} className="space-y-1.5">
              <Label>{field.label}{field.required ? <span className="ml-0.5 text-destructive">*</span> : null}</Label>
              <FieldControl field={field} value={values[field.name]} onChange={next => setField(field.name, next)} />
              {errors[field.name] ? <p className="text-xs text-destructive">{errors[field.name]}</p> : null}
            </div>
          ))}
        </div>
        {submitError ? <p className="px-5 pb-2 text-sm text-destructive">{submitError}</p> : null}
        <div className="flex justify-end gap-2 border-t p-4">
          <Button variant="outline" onClick={onClose}>取消</Button>
          <Button disabled={submitting} onClick={handleSubmit}>{mode === 'create' ? '创建' : '保存'}</Button>
        </div>
      </SheetContent>
    </Sheet>
  );
}
