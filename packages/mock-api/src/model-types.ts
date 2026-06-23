export type ModelVendor = {
  id: string
  name: string
  slug: string
  description?: string
  enabled: boolean
  sort: number
  createdAt: string
}

export type LibraryModel = {
  id: string
  name: string
  vendorId: string
  enabled: boolean
  sort: number
  createdAt: string
}

export type VendorQuery = {
  keyword?: string
  enabled?: string
  page?: number
  pageSize?: number
}

export type LibraryModelQuery = {
  keyword?: string
  vendorId?: string
  enabled?: string
  page?: number
  pageSize?: number
}
