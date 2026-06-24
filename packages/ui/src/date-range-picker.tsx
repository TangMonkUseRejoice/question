import * as React from 'react';
import { CalendarDays } from 'lucide-react';
import { DayButton, type DateRange } from 'react-day-picker';
import { Button } from './button';
import { Calendar } from './calendar';
import { Popover, PopoverContent, PopoverTrigger } from './popover';
import { cn } from './utils';

function parseDate(value?: string): Date | undefined {
  if (!value) return undefined;
  const parsed = new Date(value);
  return Number.isNaN(parsed.getTime()) ? undefined : parsed;
}

function formatDate(date?: Date): string {
  if (!date) return '';
  const offset = date.getTimezoneOffset() * 60000;
  return new Date(date.getTime() - offset).toISOString().slice(0, 10);
}

function startOfDay(date: Date): number {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime();
}

export type DateRangePickerProps = {
  start?: string;
  end?: string;
  onChange: (range: { start: string; end: string }) => void;
  placeholder?: string;
  className?: string;
};

export function DateRangePicker({ start, end, onChange, placeholder = '选择调研周期', className }: DateRangePickerProps) {
  const [open, setOpen] = React.useState(false);
  const [hovered, setHovered] = React.useState<Date>();
  const from = parseDate(start);
  const to = parseDate(end);
  const selected: DateRange | undefined = from ? { from, to } : undefined;

  const label = from
    ? `${formatDate(from)} ~ ${to ? formatDate(to) : '…'}`
    : placeholder;

  // While a start is chosen but the end isn't, highlight days between the start
  // and the date currently under the cursor so the range is previewed on hover.
  const previewMatcher = React.useCallback((date: Date) => {
    if (!from || to || !hovered) return false;
    const day = startOfDay(date);
    return day > startOfDay(from) && day <= startOfDay(hovered);
  }, [from, to, hovered]);

  const PreviewDayButton = React.useCallback((props: React.ComponentProps<typeof DayButton>) => (
    <DayButton {...props} onMouseEnter={() => setHovered(props.day.date)} />
  ), []);

  return (
    <Popover
      open={open}
      onOpenChange={next => { setOpen(next); if (!next) setHovered(undefined); }}
    >
      <PopoverTrigger asChild>
        <Button
          type="button"
          variant="outline"
          className={cn('w-full justify-start gap-2 font-normal', !from && 'text-muted-foreground', className)}
        >
          <CalendarDays className="size-4 opacity-70" />
          {label}
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-auto p-0">
        <div onMouseLeave={() => setHovered(undefined)}>
          <Calendar
            mode="range"
            numberOfMonths={2}
            selected={selected}
            defaultMonth={from}
            autoFocus
            modifiers={{ preview: previewMatcher }}
            modifiersClassNames={{ preview: 'rounded-none bg-accent/60 [&>button]:!bg-transparent [&>button]:!text-accent-foreground' }}
            components={{ DayButton: PreviewDayButton }}
            onSelect={(range, selectedDay) => {
              // A complete range already exists: a click should start a brand new
              // selection from the clicked day instead of moving an endpoint.
              if (from && to) {
                setHovered(undefined);
                onChange({ start: formatDate(selectedDay), end: '' });
                return;
              }
              onChange({ start: formatDate(range?.from), end: formatDate(range?.to) });
              if (range?.from && range?.to) { setHovered(undefined); setOpen(false); }
            }}
          />
        </div>
      </PopoverContent>
    </Popover>
  );
}
