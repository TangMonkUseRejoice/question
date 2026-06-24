import * as React from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { DayPicker } from 'react-day-picker';
import { cn } from './utils';

const navButtonClass =
  'inline-flex size-7 items-center justify-center rounded-md border border-input bg-transparent p-0 opacity-60 transition-colors hover:bg-accent hover:text-accent-foreground hover:opacity-100';
const dayButtonClass =
  'inline-flex size-8 items-center justify-center rounded-md p-0 text-sm font-normal transition-colors hover:bg-accent hover:text-accent-foreground aria-selected:opacity-100';
const dropdownClass =
  'rounded-md border border-input bg-background px-2 py-1 text-sm font-medium outline-none transition-colors hover:bg-accent focus:ring-2 focus:ring-ring';

export function Calendar({
  className,
  classNames,
  showOutsideDays = true,
  captionLayout = 'dropdown',
  startMonth = new Date(2015, 0),
  endMonth = new Date(2035, 11),
  components,
  ...props
}: React.ComponentProps<typeof DayPicker>) {
  return (
    <DayPicker
      showOutsideDays={showOutsideDays}
      captionLayout={captionLayout}
      startMonth={startMonth}
      endMonth={endMonth}
      className={cn('p-3', className)}
      classNames={{
        months: 'relative flex flex-col gap-4 sm:flex-row',
        month: 'flex flex-col gap-4',
        month_caption: 'relative flex h-8 items-center justify-center px-8',
        caption_label: 'hidden',
        dropdowns: 'flex items-center justify-center gap-2',
        dropdown_root: 'relative inline-flex',
        dropdown: dropdownClass,
        nav: 'absolute inset-x-1 top-0 flex h-8 items-center justify-between',
        button_previous: navButtonClass,
        button_next: navButtonClass,
        month_grid: 'w-full border-collapse',
        weekdays: 'flex',
        weekday: 'w-8 rounded-md text-[0.8rem] font-normal text-muted-foreground',
        week: 'mt-1 flex w-full',
        day: 'size-8 p-0 text-center text-sm',
        day_button: dayButtonClass,
        selected: '[&>button]:bg-primary [&>button]:text-primary-foreground [&>button]:hover:bg-primary [&>button]:hover:text-primary-foreground',
        range_start: 'rounded-l-md bg-accent',
        range_middle: 'rounded-none bg-accent [&>button]:!bg-transparent [&>button]:!text-accent-foreground [&>button]:hover:!bg-accent/60',
        range_end: 'rounded-r-md bg-accent',
        today: '[&>button]:bg-accent [&>button]:text-accent-foreground',
        outside: 'text-muted-foreground opacity-50',
        disabled: 'text-muted-foreground opacity-50',
        hidden: 'invisible',
        ...classNames
      }}
      components={{
        Chevron: ({ orientation }) => (orientation === 'left'
          ? <ChevronLeft className="size-4" />
          : <ChevronRight className="size-4" />),
        ...components
      }}
      {...props}
    />
  );
}
