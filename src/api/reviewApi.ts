import { apiClient, getCurrentUserId } from '../services/apiClient';
import type { ProductReview, CreateReviewRequest, ReviewResponse } from '../types';

const LOCAL_REVIEWS_KEY = 'hinchmart_submitted_reviews';

export function getLocalReviews(): ProductReview[] {
  try {
    const raw = localStorage.getItem(LOCAL_REVIEWS_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function saveLocalReview(review: ProductReview): void {
  try {
    const list = getLocalReviews();
    list.unshift(review);
    localStorage.setItem(LOCAL_REVIEWS_KEY, JSON.stringify(list));
  } catch {}
}

export const reviewApi = {
  /**
   * Get verified buyer reviews for a product
   * Endpoint: GET /reviews/product/{productId}
   */
  async getProductReviews(
    productId: number | string,
    page: number = 1,
    limit: number = 20
  ): Promise<ProductReview[]> {
    try {
      const res = await apiClient.get(`/reviews/product/${productId}`, {
        params: { page, limit },
      });
      if (res.data?.success && Array.isArray(res.data?.data)) {
        return res.data.data;
      }
      if (Array.isArray(res.data)) {
        return res.data;
      }
    } catch (err) {
      console.warn(`Backend GET /reviews/product/${productId} warning:`, err);
    }
    return [];
  },

  /**
   * Submit verified buyer review
   * Endpoint: POST /api/reviews
   * Headers:
   *   Content-Type: application/json
   *   X-User-Id: <customer ID>
   * Request Body: CreateReviewRequest { orderItemId, rating, title, comment, imageUrls? }
   * Response: ReviewResponse (201 Created)
   */
  async submitReview(
    input: CreateReviewRequest,
    customerId?: number,
    _itemContext?: {
      productId?: number | string;
      productTitle?: string;
      orderId?: number | string;
    }
  ): Promise<ProductReview> {
    const activeUserId = customerId || getCurrentUserId() || 10;
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      'X-User-Id': String(activeUserId),
    };

    try {
      const res = await apiClient.post<ReviewResponse | any>('/reviews', input, {
        headers,
      });

      if (res.data?.success && res.data?.data) {
        saveLocalReview(res.data.data);
        return res.data.data;
      }
      if (res.data?.id || res.data?.reviewId) {
        saveLocalReview(res.data);
        return res.data;
      }
    } catch (err: any) {
      console.error('Backend POST /reviews error:', err?.response?.data || err?.message);
      throw err;
    }

    throw new Error('Failed to submit review');
  },
};
