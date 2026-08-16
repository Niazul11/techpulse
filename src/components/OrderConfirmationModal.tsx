import React from 'react';
import { CheckCircle2, Truck, Copy, ArrowLeft } from 'lucide-react';
import { Order } from '../types';
import { formatBDT } from '../utils/formatters';

interface OrderConfirmationModalProps {
  order: Order | null;
  onClose: () => void;
  onViewOrders: () => void;
}

export const OrderConfirmationModal: React.FC<OrderConfirmationModalProps> = ({
  order,
  onClose,
  onViewOrders,
}) => {
  if (!order) return null;

  const copyOrderNumber = () => {
    if (order.id) {
      navigator.clipboard.writeText(order.id);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
      <div className="relative w-full max-w-lg bg-white border border-neutral-200 rounded-2xl p-6 shadow-2xl text-[#1B1E23] text-xs space-y-4 text-center">
        
        {/* Animated Checkmark */}
        <div className="w-14 h-14 bg-[#EBF5F1] text-[#1F7A5C] rounded-full flex items-center justify-center mx-auto border border-[#1F7A5C]/20 shadow-xs">
          <CheckCircle2 className="w-8 h-8" />
        </div>

        <div>
          <h2 className="text-lg font-bold text-[#1B1E23]">Order Successfully Placed</h2>
          <p className="text-[#5B6270] text-xs mt-1">Thank you for shopping with TechPulse. Your order invoice has been generated.</p>
        </div>

        {/* Order ID Tag */}
        <div className="bg-[#F6F1E6] p-3 rounded-xl border border-neutral-200/80 flex items-center justify-between">
          <div className="text-left">
            <span className="text-[10px] text-[#5B6270] font-bold uppercase tracking-wider block">Order Reference ID</span>
            <span className="text-[#2F54D6] font-mono font-bold text-xs">{order.id}</span>
          </div>
          <button
            onClick={copyOrderNumber}
            className="p-1.5 text-[#5B6270] hover:text-[#1B1E23] bg-white rounded-md border border-neutral-200 transition-colors shadow-2xs"
            title="Copy Order ID"
          >
            <Copy className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Order Details Grid */}
        <div className="bg-[#FAFAFA] p-4 rounded-xl border border-neutral-200 space-y-2 text-left">
          <div className="flex justify-between">
            <span className="text-[#5B6270]">Customer:</span>
            <span className="font-semibold text-[#1B1E23]">{order.shippingAddress.fullName}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-[#5B6270]">Contact Phone:</span>
            <span className="font-semibold text-[#1B1E23]">{order.shippingAddress.phone}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-[#5B6270]">Delivery Address:</span>
            <span className="font-semibold text-[#1B1E23] text-right truncate max-w-[200px]">{order.shippingAddress.street}, {order.shippingAddress.district}</span>
          </div>
          <div className="flex justify-between border-t border-neutral-200/60 pt-2">
            <span className="text-[#5B6270]">Payment Option:</span>
            <span className="font-semibold text-[#2F54D6] uppercase">{order.paymentMethod}</span>
          </div>
          <div className="flex justify-between border-t border-neutral-200/60 pt-2 text-sm">
            <span className="font-bold text-[#1B1E23]">Total Payable:</span>
            <span className="font-black text-[#1B1E23]">{formatBDT(order.total)}</span>
          </div>
        </div>

        {/* Delivery Guarantee Info */}
        <div className="flex items-center justify-center space-x-2 text-[11px] text-[#1F7A5C] bg-[#EBF5F1] p-2.5 rounded-lg border border-[#1F7A5C]/20">
          <Truck className="w-4 h-4 text-[#1F7A5C]" />
          <span>Dispatching for delivery within {order.shippingAddress.deliveryZone === 'dhaka' ? '1–2 Working Days' : '3–5 Working Days'}.</span>
        </div>

        {/* Modal Buttons */}
        <div className="grid grid-cols-2 gap-3 pt-2">
          <button
            onClick={onClose}
            className="w-full bg-[#F6F1E6] hover:bg-[#EFE9DC] text-[#1B1E23] font-semibold py-2.5 rounded-xl border border-neutral-200 transition-colors"
          >
            Continue Shopping
          </button>
          <button
            onClick={() => {
              onClose();
              onViewOrders();
            }}
            className="w-full bg-[#2F54D6] hover:bg-[#2445B8] text-white font-semibold py-2.5 rounded-xl transition-colors shadow-xs"
          >
            Track Order
          </button>
        </div>

      </div>
    </div>
  );
};
