import * as React from 'react';
import { DayPicker } from 'react-day-picker';
import 'react-day-picker/style.css';
import { cn } from './utils';

const accentStyle = {
  '--rdp-accent-color': '#0064FA',
  '--rdp-accent-background-color': '#EAF5FF'
} as React.CSSProperties;

export function Calendar({ className, style, ...props }: React.ComponentProps<typeof DayPicker>) {
  return (
    <DayPicker
      className={cn('text-sm', className)}
      style={{ ...accentStyle, ...style }}
      {...props}
    />
  );
}
