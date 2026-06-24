import { libraryModels, vendors } from './model-data';
import type { LibraryModel, LibraryModelQuery } from './model-types';
import type { PageResult } from './types';

export type LibraryModelRow = LibraryModel & { vendorName: string }

let modelSeq = libraryModels.length;

const todayStr = (): string => new Date().toISOString().slice(0, 10);

const vendorName = (vendorId: string): string =>
  vendors.find(vendor => vendor.id === vendorId)?.name ?? '—';

export const listLibraryModels = (query: LibraryModelQuery = {}): PageResult<LibraryModelRow> => {
  const keyword = query.keyword?.trim() ?? '';
  const page = query.page ?? 1;
  const pageSize = query.pageSize ?? 10;
  const filtered = libraryModels
    .filter(model => keyword.length === 0 || model.name.includes(keyword))
    .filter(model => !query.vendorId || query.vendorId === 'all' || model.vendorId === query.vendorId)
    .filter(model => !query.enabled || query.enabled === 'all' || String(model.enabled) === query.enabled)
    .sort((left, right) => left.sort - right.sort);
  const start = (page - 1) * pageSize;
  return {
    records: filtered.slice(start, start + pageSize).map(model => ({ ...model, vendorName: vendorName(model.vendorId) })),
    total: filtered.length,
    page,
    pageSize
  };
};

export const createLibraryModel = (input: Partial<LibraryModel>): LibraryModel => {
  modelSeq += 1;
  const model: LibraryModel = {
    id: `m-${modelSeq}`,
    name: input.name?.trim() ?? '未命名模型',
    vendorId: input.vendorId ?? vendors[0]?.id ?? '',
    enabled: input.enabled ?? true,
    sort: input.sort ?? libraryModels.length + 1,
    createdAt: todayStr()
  };
  libraryModels.push(model);
  return model;
};

export const updateLibraryModel = (id: string, input: Partial<LibraryModel>): LibraryModel => {
  const model = libraryModels.find(item => item.id === id);
  if (!model) throw new Error('模型不存在');
  Object.assign(model, {
    name: input.name?.trim() ?? model.name,
    vendorId: input.vendorId ?? model.vendorId,
    enabled: input.enabled ?? model.enabled,
    sort: input.sort ?? model.sort
  });
  return model;
};

export const removeLibraryModel = (id: string): void => {
  const index = libraryModels.findIndex(item => item.id === id);
  if (index >= 0) libraryModels.splice(index, 1);
};
