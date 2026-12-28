// All calls the shop makes to the API live in this file.
import { api } from './api';
import type { CheckoutDetails, Order, OrderStatus, OwnerOrder, OwnerSummary, Product, ProductChange } from '../types';

export const loadProducts = () => api<Product[]>('/products');

export const loadMyOrders = () => api<Order[]>('/orders');

// Only product IDs and quantities are sent; the server looks up the prices itself.
export const placeOrder = (details: CheckoutDetails, items: { productId: string; quantity: number }[]) =>
  api<{ id: number; total: number }>('/orders', { method: 'POST', body: { ...details, items } });

export const cancelOrder = (id: number) => api(`/orders/${id}/cancel`, { method: 'POST' });

export const loadWishlist = () => api<string[]>('/wishlist');

export const setWishlisted = (productId: string, saved: boolean) =>
  api(`/wishlist/${encodeURIComponent(productId)}`, { method: saved ? 'PUT' : 'DELETE' });

// The shop owner's side.
export const loadSummary = () => api<OwnerSummary>('/owner/summary');

export const loadOwnerOrders = () => api<OwnerOrder[]>('/owner/orders');

export const moveOrder = (id: number, status: OrderStatus) => api(`/owner/orders/${id}/status`, { method: 'POST', body: { status } });

export const markNoAnswer = (id: number) => api(`/owner/orders/${id}/no-answer`, { method: 'POST' });

export type StockReason = 'delivery' | 'damaged' | 'counted';

export const changeStock = (id: string, change: number, reason: StockReason) =>
  api(`/owner/products/${encodeURIComponent(id)}/stock`, { method: 'POST', body: { change, reason } });

export const changePrice = (id: string, price: number) => api(`/owner/products/${encodeURIComponent(id)}/price`, { method: 'PUT', body: { price } });

export const loadChanges = (id: string) => api<ProductChange[]>(`/owner/products/${encodeURIComponent(id)}/changes`);
