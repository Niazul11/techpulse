import React, { useState } from 'react';
import { X, Truck, ArrowRight, Banknote, UserCheck, LogIn } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { formatBDT } from '../utils/formatters';
import { createOrderInFirestore } from '../services/orderService';
import { Order, PaymentMethod } from '../types';
import { BkashLogo, NagadLogo, RocketLogo, VisaLogo, MastercardLogo } from './PaymentLogos';

interface CheckoutModalProps {
  isOpen: boolean;
  onClose: () => void;
  onOrderSuccess: (order: Order) => void;
  onOpenAuth?: () => void;
}

export const CheckoutModal: React.FC<CheckoutModalProps> = ({
  isOpen,
  onClose,
  onOrderSuccess,
  onOpenAuth,
}) => {
  if (!isOpen) return null;

  const { cart, subtotal, clearCart } = useCart();
  const { currentUser, userProfile, loginGuest } = useAuth();

  // Form state
  const [customerName, setCustomerName] = useState(userProfile?.name || '');
  const [customerEmail, setCustomerEmail] = useState(currentUser?.email || '');
  const [customerPhone, setCustomerPhone] = useState(userProfile?.phone || '');
  const [deliveryZone, setDeliveryZone] = useState<'dhaka' | 'outside'>('dhaka');
  const [address, setAddress] = useState(userProfile?.address?.street || '');
  const [division, setDivision] = useState(userProfile?.address?.division || 'Dhaka');
  const [district, setDistrict] = useState(userProfile?.address?.district || 'Dhaka');
  
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('cod');
  const [notes, setNotes] = useState('');

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const deliveryCharge = deliveryZone === 'dhaka' ? 80 : 150;
  const grandTotal = subtotal + deliveryCharge;

  const handleSubmitOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!customerName || !customerPhone || !address) {
      setError('Please complete full name, phone number, and street address.');
      return;
    }

    setLoading(true);
    setError('');

    try {
      // Ensure user is authenticated before creating order in Firestore
      let activeUid = currentUser?.uid;
      if (!activeUid) {
        // Authenticate guest session
        await loginGuest();
      }

      const orderData: Partial<Order> = {
        userId: currentUser?.uid || 'guest-session',
        items: cart,
        subtotal,
        deliveryFee: deliveryCharge,
        total: grandTotal,
        paymentMethod,
        // All unverified orders are marked pending payment
        paymentStatus: 'pending',
        status: 'pending',
        shippingAddress: {
          fullName: customerName,
          phone: customerPhone,
          email: customerEmail,
          street: address,
          district,
          division,
          deliveryZone,
        },
        notes,
      };

      const newOrder = await createOrderInFirestore(orderData);
      clearCart();
      setLoading(false);
      onClose();
      onOrderSuccess(newOrder);
    } catch (err: any) {
      console.error('Checkout error:', err);
      setError(err.message || 'Order processing failed. Please try again.');
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
      <div className="relative w-full max-w-2xl bg-white border border-neutral-200 rounded-2xl p-5 sm:p-6 shadow-2xl text-[#1B1E23] text-xs max-h-[92vh] flex flex-col">
        
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-neutral-200">
          <div className="flex items-center space-x-2.5">
            <div className="w-8 h-8 bg-[#2F54D6]/10 text-[#2F54D6] rounded-lg flex items-center justify-center">
              <Truck className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-[#1B1E23]">Checkout & Shipping Details</h2>
              <p className="text-[11px] text-[#5B6270]">Direct doorstep delivery with parcel inspection</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-[#5B6270] hover:text-[#1B1E23] p-1.5 rounded-lg hover:bg-[#F6F1E6] transition-colors"
            aria-label="Close checkout"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Authentication Notice if guest */}
        {!currentUser && onOpenAuth && (
          <div className="mt-3 p-3 bg-[#F6F1E6] border border-neutral-200 rounded-xl flex items-center justify-between">
            <div className="flex items-center space-x-2 text-[#5B6270] text-xs">
              <UserCheck className="w-4 h-4 text-[#2F54D6]" />
              <span>Have an account? Sign in for instant order tracking.</span>
            </div>
            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenAuth();
              }}
              className="text-[#2F54D6] hover:text-[#2445B8] font-bold text-xs flex items-center space-x-1"
            >
              <LogIn className="w-3.5 h-3.5" />
              <span>Sign In</span>
            </button>
          </div>
        )}

        {error && (
          <div className="mt-3 bg-[#FBF0ED] border border-[#B23D22]/20 text-[#B23D22] p-2.5 rounded-xl text-xs">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmitOrder} className="flex-1 overflow-y-auto my-3 space-y-4 pr-1">
          
          {/* Customer Info */}
          <div className="bg-[#FAFAFA] p-4 rounded-xl border border-neutral-200 space-y-3">
            <h3 className="font-bold text-[#1B1E23] text-xs">Customer Contact Information</h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="text-[#5B6270] mb-1 block font-medium">Full Name *</label>
                <input
                  type="text"
                  required
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="Recipient Name"
                  className="w-full bg-white border border-neutral-200 focus:border-[#2F54D6] rounded-lg px-3 py-2 text-[#1B1E23] outline-hidden text-xs"
                />
              </div>

              <div>
                <label className="text-[#5B6270] mb-1 block font-medium">Mobile Phone Number *</label>
                <input
                  type="text"
                  required
                  value={customerPhone}
                  onChange={(e) => setCustomerPhone(e.target.value)}
                  placeholder="01XXXXXXXXX"
                  className="w-full bg-white border border-neutral-200 focus:border-[#2F54D6] rounded-lg px-3 py-2 text-[#1B1E23] outline-hidden text-xs"
                />
              </div>
            </div>

            <div>
              <label className="text-[#5B6270] mb-1 block font-medium">Email Address (for order receipts)</label>
              <input
                type="email"
                value={customerEmail}
                onChange={(e) => setCustomerEmail(e.target.value)}
                placeholder="customer@example.com"
                className="w-full bg-white border border-neutral-200 focus:border-[#2F54D6] rounded-lg px-3 py-2 text-[#1B1E23] outline-hidden text-xs"
              />
            </div>
          </div>

          {/* Delivery Address & Zone */}
          <div className="bg-[#FAFAFA] p-4 rounded-xl border border-neutral-200 space-y-3">
            <h3 className="font-bold text-[#1B1E23] text-xs">Shipping Address & Delivery Zone</h3>

            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setDeliveryZone('dhaka')}
                className={`p-3 rounded-xl border text-left transition-colors ${
                  deliveryZone === 'dhaka'
                    ? 'bg-[#2F54D6]/10 border-[#2F54D6] text-[#1B1E23] font-bold'
                    : 'bg-white border-neutral-200 text-[#5B6270] hover:border-neutral-300'
                }`}
              >
                <p className="text-xs text-[#1B1E23]">Inside Dhaka</p>
                <p className="text-[11px] text-[#2F54D6] font-bold mt-0.5">৳80 • 1–2 Days</p>
              </button>

              <button
                type="button"
                onClick={() => setDeliveryZone('outside')}
                className={`p-3 rounded-xl border text-left transition-colors ${
                  deliveryZone === 'outside'
                    ? 'bg-[#2F54D6]/10 border-[#2F54D6] text-[#1B1E23] font-bold'
                    : 'bg-white border-neutral-200 text-[#5B6270] hover:border-neutral-300'
                }`}
              >
                <p className="text-xs text-[#1B1E23]">Outside Dhaka</p>
                <p className="text-[11px] text-[#2F54D6] font-bold mt-0.5">৳150 • 3–5 Days</p>
              </button>
            </div>

            <div>
              <label className="text-[#5B6270] mb-1 block font-medium">Street / House / Area Address *</label>
              <textarea
                required
                rows={2}
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="Detailed house, road, block, or area description"
                className="w-full bg-white border border-neutral-200 focus:border-[#2F54D6] rounded-lg px-3 py-2 text-[#1B1E23] outline-hidden text-xs"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-[#5B6270] mb-1 block font-medium">District</label>
                <input
                  type="text"
                  value={district}
                  onChange={(e) => setDistrict(e.target.value)}
                  className="w-full bg-white border border-neutral-200 focus:border-[#2F54D6] rounded-lg px-3 py-2 text-[#1B1E23] outline-hidden text-xs"
                />
              </div>
              <div>
                <label className="text-[#5B6270] mb-1 block font-medium">Division</label>
                <input
                  type="text"
                  value={division}
                  onChange={(e) => setDivision(e.target.value)}
                  className="w-full bg-white border border-neutral-200 focus:border-[#2F54D6] rounded-lg px-3 py-2 text-[#1B1E23] outline-hidden text-xs"
                />
              </div>
            </div>
          </div>

          {/* Payment Method Selector */}
          <div className="bg-[#FAFAFA] p-4 rounded-xl border border-neutral-200 space-y-3">
            <h3 className="font-bold text-[#1B1E23] text-xs">Payment Method</h3>

            <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
              <button
                type="button"
                id="checkout-pay-cod"
                onClick={() => setPaymentMethod('cod')}
                className={`p-2 rounded-xl border text-center transition-all flex flex-col items-center justify-between cursor-pointer ${
                  paymentMethod === 'cod'
                    ? 'bg-[#2F54D6]/10 border-[#2F54D6] text-[#1B1E23] font-bold shadow-xs'
                    : 'bg-white border-neutral-200 text-[#5B6270] hover:border-neutral-300'
                }`}
              >
                <div className="h-5 flex items-center justify-center mb-1">
                  <Banknote className="w-5 h-5 text-[#1F7A5C]" />
                </div>
                <p className="text-xs font-semibold">Cash on Delivery</p>
                <p className="text-[10px] text-[#5B6270] mt-0.5">Pay at door</p>
              </button>

              <button
                type="button"
                id="checkout-pay-bkash"
                onClick={() => setPaymentMethod('bkash')}
                className={`p-2 rounded-xl border text-center transition-all flex flex-col items-center justify-between cursor-pointer ${
                  paymentMethod === 'bkash'
                    ? 'bg-[#DF146E]/10 border-[#DF146E] text-[#1B1E23] font-bold shadow-xs'
                    : 'bg-white border-neutral-200 text-[#5B6270] hover:border-neutral-300'
                }`}
              >
                <div className="h-5 flex items-center justify-center mb-1">
                  <BkashLogo className="h-4 w-auto" />
                </div>
                <p className="text-xs font-semibold">bKash</p>
                <p className="text-[10px] text-[#5B6270] mt-0.5">Direct MFS</p>
              </button>

              <button
                type="button"
                id="checkout-pay-nagad"
                onClick={() => setPaymentMethod('nagad')}
                className={`p-2 rounded-xl border text-center transition-all flex flex-col items-center justify-between cursor-pointer ${
                  paymentMethod === 'nagad'
                    ? 'bg-[#ED1C24]/10 border-[#ED1C24] text-[#1B1E23] font-bold shadow-xs'
                    : 'bg-white border-neutral-200 text-[#5B6270] hover:border-neutral-300'
                }`}
              >
                <div className="h-5 flex items-center justify-center mb-1">
                  <NagadLogo className="h-4 w-auto" />
                </div>
                <p className="text-xs font-semibold">Nagad</p>
                <p className="text-[10px] text-[#5B6270] mt-0.5">Direct Wallet</p>
              </button>

              <button
                type="button"
                id="checkout-pay-rocket"
                onClick={() => setPaymentMethod('rocket')}
                className={`p-2 rounded-xl border text-center transition-all flex flex-col items-center justify-between cursor-pointer ${
                  paymentMethod === 'rocket'
                    ? 'bg-[#8C3494]/10 border-[#8C3494] text-[#1B1E23] font-bold shadow-xs'
                    : 'bg-white border-neutral-200 text-[#5B6270] hover:border-neutral-300'
                }`}
              >
                <div className="h-5 flex items-center justify-center mb-1">
                  <RocketLogo className="h-4 w-auto" />
                </div>
                <p className="text-xs font-semibold">Rocket</p>
                <p className="text-[10px] text-[#5B6270] mt-0.5">DBBL MFS</p>
              </button>

              <button
                type="button"
                id="checkout-pay-card"
                onClick={() => setPaymentMethod('card')}
                className={`p-2 rounded-xl border text-center transition-all flex flex-col items-center justify-between cursor-pointer ${
                  paymentMethod === 'card'
                    ? 'bg-[#2F54D6]/10 border-[#2F54D6] text-[#1B1E23] font-bold shadow-xs'
                    : 'bg-white border-neutral-200 text-[#5B6270] hover:border-neutral-300'
                }`}
              >
                <div className="h-5 flex items-center justify-center space-x-1.5 mb-1">
                  <VisaLogo className="h-3 w-auto" />
                  <MastercardLogo className="h-3.5 w-auto" />
                </div>
                <p className="text-xs font-semibold">Cards</p>
                <p className="text-[10px] text-[#5B6270] mt-0.5">Visa / Master</p>
              </button>
            </div>
          </div>

          {/* Delivery Notes */}
          <div>
            <label className="text-[#5B6270] mb-1 block font-medium">Order Notes / Delivery Instructions (Optional)</label>
            <input
              type="text"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="e.g. Call before arrival, leave with security"
              className="w-full bg-white border border-neutral-200 focus:border-[#2F54D6] rounded-lg px-3 py-2 text-[#1B1E23] outline-hidden text-xs"
            />
          </div>

        </form>

        {/* Total Summary Footer */}
        <div className="pt-3 border-t border-neutral-200 space-y-3">
          <div className="flex justify-between items-center text-xs">
            <span className="text-[#5B6270]">Subtotal ({cart.length} items):</span>
            <span className="text-[#1B1E23] font-bold">{formatBDT(subtotal)}</span>
          </div>
          <div className="flex justify-between items-center text-xs">
            <span className="text-[#5B6270]">Delivery Fee ({deliveryZone === 'dhaka' ? 'Inside Dhaka' : 'Outside Dhaka'}):</span>
            <span className="text-[#1B1E23] font-bold">৳{deliveryCharge}</span>
          </div>
          <div className="flex justify-between items-center text-sm pt-2 border-t border-neutral-200">
            <span className="font-bold text-[#1B1E23]">Total Payable:</span>
            <span className="font-black text-[#1B1E23] text-base">{formatBDT(grandTotal)}</span>
          </div>

          <button
            type="button"
            onClick={handleSubmitOrder}
            disabled={loading}
            className="w-full bg-[#2F54D6] hover:bg-[#2445B8] text-white font-bold py-3 rounded-xl transition-colors shadow-xs flex items-center justify-center space-x-2 text-sm cursor-pointer"
          >
            <span>{loading ? 'Confirming Order...' : 'Place Order'}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

      </div>
    </div>
  );
};
