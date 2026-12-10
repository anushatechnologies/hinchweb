import { apiClient } from '../services/apiClient';
import { mapBackendProductToFrontend } from './productApi';
import type { Product } from '../types';

export interface StoreInfo {
  storeId: number;
  sellerId?: number;
  sellerName?: string;
  sellerCompanyName?: string | null;
  name: string;
  slug: string;
  description?: string;
  logoUrl?: string | null;
  bannerUrl?: string | null;
  city?: string;
  state?: string;
  pincode?: string;
  gstin?: string;
  rating?: number;
  reviewCount?: number;
  totalReviews?: number;
  status?: 'ACTIVE' | 'INACTIVE' | string;
  minOrderValue?: number;
  serviceRadiusKm?: number;
  latitude?: number | null;
  longitude?: number | null;
  createdAt?: string;
  updatedAt?: string;
}

export interface StoreCategoryItem {
  id?: number | string;
  categoryId?: number | string;
  name: string;
  slug?: string;
  productCount?: number;
}

function unwrapPayload<T = any>(raw: any): T {
  if (raw?.data?.data !== undefined) return raw.data.data;
  if (raw?.data !== undefined) return raw.data;
  return raw;
}

export const storeApi = {
  /**
   * GET /api/stores — Browse all active seller stores
   */
  async getStores(params?: {
    search?: string;
    name?: string;
    page?: number;
    limit?: number;
  }): Promise<StoreInfo[]> {
    const res = await apiClient.get('/stores', { params });
    const payload = unwrapPayload<any>(res.data);
    const list: any[] = Array.isArray(payload)
      ? payload
      : Array.isArray(payload?.items)
        ? payload.items
        : Array.isArray(payload?.content)
          ? payload.content
          : Array.isArray(payload?.stores)
            ? payload.stores
            : [];
    return list.filter((s) => !s?.status || s.status === 'ACTIVE');
  },

  /**
   * GET /api/stores/{slugOrId} — Get store details by numeric ID or slug
   */
  async getStoreDetail(slugOrId: string | number): Promise<StoreInfo | null> {
    try {
      const res = await apiClient.get(`/stores/${encodeURIComponent(String(slugOrId))}`);
      const payload = unwrapPayload<any>(res.data);
      return payload || null;
    } catch {
      // Fallback: find from /stores list if detail endpoint fails for slug/id mismatch
      try {
        const all = await this.getStores({ limit: 100 });
        return (
          all.find(
            (s) =>
              String(s.storeId) === String(slugOrId) ||
              (s.slug && s.slug.toLowerCase() === String(slugOrId).toLowerCase())
          ) || null
        );
      } catch {
        return null;
      }
    }
  },

  /**
   * GET /api/stores/{slugOrId}/categories — Get categories available in a store
   */
  async getStoreCategories(slugOrId: string | number): Promise<StoreCategoryItem[]> {
    try {
      const res = await apiClient.get(`/stores/${encodeURIComponent(String(slugOrId))}/categories`);
      const payload = unwrapPayload<any>(res.data);
      if (Array.isArray(payload)) return payload;
      if (Array.isArray(payload?.categories)) return payload.categories;
      if (Array.isArray(payload?.items)) return payload.items;
      return [];
    } catch {
      return [];
    }
  },

  /**
   * GET /api/stores/{slugOrId}/products — Browse products in a specific store
   */
  async getStoreProducts(
    slugOrId: string | number,
    params?: {
      search?: string;
      categoryId?: string | number;
      subcategoryId?: string | number;
      page?: number;
      limit?: number;
      sortBy?: string;
    }
  ): Promise<Product[]> {
    const res = await apiClient.get(`/stores/${encodeURIComponent(String(slugOrId))}/products`, {
      params,
    });
    const payload = unwrapPayload<any>(res.data);
    const rawList: any[] = Array.isArray(payload)
      ? payload
      : Array.isArray(payload?.items)
        ? payload.items
        : Array.isArray(payload?.content)
          ? payload.content
          : Array.isArray(payload?.products)
            ? payload.products
            : [];
    return rawList.map(mapBackendProductToFrontend);
  },
};

