import { libraryModels, vendors } from './model-data';
import type { ModelVendor, VendorQuery } from './model-types';
import type { PageResult } from './types';

let vendorSeq = vendors.length;

const todayStr = (): string => new Date().toISOString().slice(0, 10);

const paginate = <T>(rows: T[], page = 1, pageSize = 10): PageResult<T> => {
  const start = (page - 1) * pageSize;
  return { records: rows.slice(start, start + pageSize), total: rows.length, page, pageSize };
};

export const listVendors = (query: VendorQuery = {}): PageResult<ModelVendor> => {
  const keyword = query.keyword?.trim() ?? '';
  const filtered = vendors
    .filter(vendor => keyword.length === 0 || vendor.name.includes(keyword) || vendor.slug.includes(keyword))
    .filter(vendor => !query.enabled || query.enabled === 'all' || String(vendor.enabled) === query.enabled)
    .sort((left, right) => left.sort - right.sort);
  return paginate(filtered, query.page, query.pageSize);
};

export const createVendor = (input: Partial<ModelVendor>): ModelVendor => {
  vendorSeq += 1;
  const vendor: ModelVendor = {
    id: `v-${vendorSeq}`,
    name: input.name?.trim() ?? '未命名厂商',
    slug: input.slug?.trim() ?? `vendor-${vendorSeq}`,
    description: input.description?.trim() || undefined,
    enabled: input.enabled ?? true,
    sort: input.sort ?? vendors.length + 1,
    createdAt: todayStr()
  };
  vendors.push(vendor);
  return vendor;
};

export const updateVendor = (id: string, input: Partial<ModelVendor>): ModelVendor => {
  const vendor = vendors.find(item => item.id === id);
  if (!vendor) throw new Error('厂商不存在');
  Object.assign(vendor, {
    name: input.name?.trim() ?? vendor.name,
    slug: input.slug?.trim() ?? vendor.slug,
    description: input.description !== undefined ? (input.description.trim() || undefined) : vendor.description,
    enabled: input.enabled ?? vendor.enabled,
    sort: input.sort ?? vendor.sort
  });
  return vendor;
};

export const removeVendor = (id: string): void => {
  if (libraryModels.some(model => model.vendorId === id)) {
    throw new Error('该厂商下仍有模型，无法删除');
  }
  const index = vendors.findIndex(item => item.id === id);
  if (index >= 0) vendors.splice(index, 1);
};
