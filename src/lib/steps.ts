// The words used for each step of an order, for the customer and for the shop.
import type { OrderStatus } from '../types';

export const PATH = ['pending', 'confirmed', 'processing', 'shipped', 'delivered'] as const;

// What can follow a step, so the board can show a change before the server has answered. The server decides with its own list.
export function nextSteps(status: OrderStatus): OrderStatus[] {
  const i = PATH.indexOf(status as (typeof PATH)[number]);
  if (i < 0 || status === 'delivered') return [];
  return [PATH[i + 1], status === 'shipped' ? 'returned' : 'cancelled'];
}

export const STEP_NAME: Record<OrderStatus, string> = {
  pending: 'Order received',
  confirmed: 'Confirmed by phone',
  processing: 'Packed',
  shipped: 'On the way',
  delivered: 'Delivered',
  cancelled: 'Cancelled',
  returned: 'Returned to the shop',
};

// The button that moves an order to this step.
export const STEP_ACTION: Record<OrderStatus, string> = {
  pending: '',
  confirmed: 'Customer confirmed',
  processing: 'Mark as packed',
  shipped: 'Give to courier',
  delivered: 'Delivered and paid',
  cancelled: 'Cancel order',
  returned: 'Refused at the door',
};
