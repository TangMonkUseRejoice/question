import { useEffect, useRef, useState } from 'react';

export type ChartSize = {
  ref: React.RefObject<HTMLDivElement>;
  ready: boolean;
  width: number;
  height: number;
};

/**
 * 读取图表容器真实尺寸，避免 Recharts 在隐藏或未布局完成时测量到 -1。
 */
export function useChartSize(): ChartSize {
  const [ready, setReady] = useState(false);
  const [size, setSize] = useState({ width: 0, height: 0 });
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const element = ref.current;
    if (!element) return undefined;

    const checkSize = () => {
      const rect = element.getBoundingClientRect();
      const nextSize = {
        width: Math.floor(rect.width),
        height: Math.floor(rect.height)
      };

      setSize(nextSize);
      setReady(nextSize.width > 0 && nextSize.height > 0);
    };

    checkSize();

    const observer = new ResizeObserver(checkSize);
    observer.observe(element);

    return () => observer.disconnect();
  }, []);

  return { ref, ready, ...size };
}
