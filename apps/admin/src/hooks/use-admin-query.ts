import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { isAbortError } from '../services/request';

export type AdminQueryState<T> = {
  data: T;
  error: Error | null;
  loading: boolean;
  refreshing: boolean;
  loaded: boolean;
  refetch: () => void;
};

type QueryKeyPart = string | number | boolean | null | undefined;

type UseAdminQueryOptions<T> = {
  queryKey: readonly QueryKeyPart[];
  queryFn: (signal: AbortSignal) => Promise<T>;
  initialData: T;
  enabled?: boolean;
  keepPreviousData?: boolean;
};

/**
 * 后台接口查询 Hook。
 * 内置请求取消、重复请求防抖顺序保护、首次 loading 与后台 refreshing 状态。
 */
export function useAdminQuery<T>({
  queryKey,
  queryFn,
  initialData,
  enabled = true,
  keepPreviousData = true
}: UseAdminQueryOptions<T>): AdminQueryState<T> {
  const [data, setData] = useState(initialData);
  const [error, setError] = useState<Error | null>(null);
  const [loading, setLoading] = useState(enabled);
  const [refreshing, setRefreshing] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const [refreshVersion, setRefreshVersion] = useState(0);
  const requestIdRef = useRef(0);
  const loadedRef = useRef(false);
  const queryFnRef = useRef(queryFn);
  const stableKey = useMemo(() => JSON.stringify(queryKey), [queryKey]);

  queryFnRef.current = queryFn;

  const refetch = useCallback(() => {
    setRefreshVersion(version => version + 1);
  }, []);

  useEffect(() => {
    if (!enabled) {
      setLoading(false);
      setRefreshing(false);
      return undefined;
    }

    const requestId = requestIdRef.current + 1;
    requestIdRef.current = requestId;
    const controller = new AbortController();
    const shouldKeepCurrentData = loadedRef.current && keepPreviousData;

    setError(null);
    setLoading(!shouldKeepCurrentData);
    setRefreshing(shouldKeepCurrentData);

    if (!keepPreviousData) {
      setData(initialData);
      loadedRef.current = false;
      setLoaded(false);
    }

    queryFnRef.current(controller.signal)
      .then(nextData => {
        if (controller.signal.aborted || requestIdRef.current !== requestId) return;
        setData(nextData);
        loadedRef.current = true;
        setLoaded(true);
      })
      .catch(nextError => {
        if (controller.signal.aborted || isAbortError(nextError) || requestIdRef.current !== requestId) return;
        setError(nextError instanceof Error ? nextError : new Error('请求失败'));
      })
      .finally(() => {
        if (controller.signal.aborted || requestIdRef.current !== requestId) return;
        setLoading(false);
        setRefreshing(false);
      });

    return () => {
      controller.abort();
    };
  }, [enabled, initialData, keepPreviousData, refreshVersion, stableKey]);

  return {
    data,
    error,
    loading,
    refreshing,
    loaded,
    refetch
  };
}
