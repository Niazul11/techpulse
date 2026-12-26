// All calls the shop makes to the API live in this file.
import { api } from './api';
import type { CheckoutDetails, Order, Product } from '../types';

export const loadProducts = () => api<Product[]>('/products');

export const loadMyOrders = () => api<Order[]>('/orders');

// Only product IDs and quantities are sent; the server looks up the prices itself.
export const placeOrder = (details: CheckoutDetails, items: { productId: string; quantity: number }[]) =>
  api<{ id: number; total: number }>('/orders', { method: 'POST', body: { ...details, items } });

export const cancelOrder = (id: number) => api(`/orders/${id}/cancel`, { method: 'POST' });

export const loadWishlist = () => api<string[]>('/wishlist');

export const setWishlisted = (productId: string, saved: boolean) =>
  api(`/wishlist/${encodeURIComponent(productId)}`, { method: saved ? 'PUT' : 'DELETE' });
