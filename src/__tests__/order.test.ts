import { describe, it, expect } from 'vitest';
import { mapBackendOrder } from '../api/orderApi';

describe('mapBackendOrder', () => {
  it('maps a single-product order with unitPrice, subtotal, SKU, HSN, and grandTotal', () => {
    const order = mapBackendOrder({
      orderId: 101,
      orderNumber: 'ORD-101',
      totalAmount: 1000,
      items: [
        {
          orderItemId: 1,
          productId: 55,
          productName: 'Premium LED Spotlight',
          sku: 'HINCH-LED-001',
          category: 'Lighting',
          hsnCode: '9405',
          quantity: 2,
          unit: 'Pieces',
          unitPrice: 500,
          totalPrice: 1000,
          imageUrl: 'https://example.com/led.png',
        },
      ],
    });

    expect(order.grandTotal).toBe(1000);
    expect(order.items).toHaveLength(1);
    expect(order.items[0].productName).toBe('Premium LED Spotlight');
    expect(order.items[0].sku).toBe('HINCH-LED-001');
    expect(order.items[0].category).toBe('Lighting');
    expect(order.items[0].hsnCode).toBe('9405');
    expect(order.items[0].quantity).toBe(2);
    expect(order.items[0].unitPrice).toBe(500);
    expect(order.items[0].total).toBe(1000);
    expect(order.items[0].imageUrl).toBe('https://example.com/led.png');
  });

  it('maps multiple products from orderItems and handles missing optional fields', () => {
    const order = mapBackendOrder({
      id: 202,
      orderNumber: 'ORD-202',
      grandTotal: 2500,
      orderItems: [
        {
          id: 10,
          productTitle: 'Copper Wire 1.5sqmm',
          quantity: 1,
          unitPrice: 1500,
          productImage: 'https://example.com/wire.png',
        },
        {
          id: 11,
          name: 'MCB Switch 32A',
          quantity: 2,
          price: 500,
        },
      ],
    });

    expect(order.grandTotal).toBe(2500);
    expect(order.items).toHaveLength(2);
    expect(order.items[0].imageUrl).toBe('https://example.com/wire.png');
    expect(order.items[1].productName).toBe('MCB Switch 32A');
    expect(order.items[1].total).toBe(1000);
    expect(order.items[1].imageUrl).toBe('');
  });
});
