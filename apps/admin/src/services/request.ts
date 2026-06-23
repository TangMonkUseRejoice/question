export type ApiResponse<T> = {
  code: number;
  message: string;
  data: T;
};

export type RequestOptions = {
  url: string;
  method?: 'GET' | 'POST' | 'PUT' | 'DELETE';
  params?: Record<string, unknown>;
  body?: unknown;
  signal?: AbortSignal;
};

export const API_BASE_URL = '/api/admin';

/**
 * 判断请求是否被主动取消。
 */
export function isAbortError(error: unknown): boolean {
  return error instanceof DOMException && error.name === 'AbortError';
}

/**
 * 后台统一请求入口。
 * 当前请求由 MSW 本地 mock 服务拦截，后续接真实后端时保持调用方不变。
 */
export async function request<T>(options: RequestOptions): Promise<T> {
  if (options.signal?.aborted) {
    throw new DOMException('请求已取消', 'AbortError');
  }

  const response = await fetch(resolveUrl(options.url, options.params), {
    method: options.method ?? 'GET',
    headers: {
      'Content-Type': 'application/json'
    },
    body: options.body ? JSON.stringify(options.body) : undefined,
    signal: options.signal
  });

  if (!response.ok) {
    throw new Error(`请求失败：${response.status}`);
  }

  const payload = await response.json() as ApiResponse<T>;

  if (payload.code !== 0) {
    throw new Error(payload.message || '业务处理失败');
  }

  return payload.data;
}

function resolveUrl(url: string, params?: Record<string, unknown>): string {
  const fullUrl = new URL(`${API_BASE_URL}${url}`, window.location.origin);

  Object.entries(params ?? {}).forEach(([key, value]) => {
    if (value === undefined || value === null || value === '') return;

    if (Array.isArray(value)) {
      value.forEach(item => {
        if (item !== undefined && item !== null && item !== '') {
          fullUrl.searchParams.append(key, String(item));
        }
      });
      return;
    }

    fullUrl.searchParams.set(key, String(value));
  });

  return `${fullUrl.pathname}${fullUrl.search}`;
}
