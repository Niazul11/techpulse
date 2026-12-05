import { FormEvent, useState } from 'react';
import type { DeliveryZone, Order } from '../types';
import { DELIVERY_FEE, DIVISIONS } from '../data/categories';
import { useAuth } from '../lib/auth';
import { useCart } from '../lib/cart';
import { placeOrder } from '../lib/store';
import { taka } from '../lib/format';
import Modal, { buttonClass, ErrorText, inputClass } from './Modal';

export default function Checkout({ onClose, onPlaced }: { onClose: () => void; onPlaced: (orderId: string) => void }) {
  const { user } = useAuth();
  const { items, subtotal, clear } = useCart();
  const [form, setForm] = useState({
    fullName: user?.displayName ?? '',
    phone: '',
    fullAddress: '',
    district: '',
    division: 'Dhaka',
    deliveryZone: 'dhaka' as DeliveryZone,
  });
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const set = (key: keyof typeof form) => (e: { target: { value: string } }) => setForm({ ...form, [key]: e.target.value });

  const deliveryFee = DELIVERY_FEE[form.deliveryZone];
  const total = subtotal + deliveryFee;

  async function submit(e: FormEvent) {
    e.preventDefault();
    if (!user) return;
    if (!/^01\d{9}$/.test(form.phone.replace(/\D/g, '').slice(-11))) {
      setError('Please enter a valid Bangladeshi mobile number (01XXXXXXXXX)');
      return;
    }

    const order: Omit<Order, 'id'> = {
      userId: user.uid,
      customerName: form.fullName,
      customerEmail: user.email ?? '',
      customerPhone: form.phone,
      shippingAddress: { ...form, email: user.email ?? '' },
      items,
      subtotal,
      deliveryFee,
      total,
      paymentMethod: 'cod',
      paymentStatus: 'pending',
      status: 'pending',
      createdAt: new Date().toISOString(),
    };

    setSaving(true);
    try {
      const id = await placeOrder(order);
      clear();
      onPlaced(id);
    } catch {
      setError('Could not place the order. Please try again.');
      setSaving(false);
    }
  }

  return (
    <Modal title="Checkout" onClose={onClose}>
      <form onSubmit={submit} className="space-y-3">
        <input className={inputClass} placeholder="Full name" value={form.fullName} onChange={set('fullName')} required />
        <input className={inputClass} placeholder="Mobile number (01XXXXXXXXX)" value={form.phone} onChange={set('phone')} required />
        <input className={inputClass} placeholder="House, road, area" value={form.fullAddress} onChange={set('fullAddress')} required />
        <div className="grid grid-cols-2 gap-3">
          <input className={inputClass} placeholder="District" value={form.district} onChange={set('district')} required />
          <select className={inputClass} value={form.division} onChange={set('division')}>
            {DIVISIONS.map((d) => (
              <option key={d}>{d}</option>
            ))}
          </select>
        </div>

        <fieldset className="grid grid-cols-2 gap-3 text-sm">
          <legend className="mb-1 font-medium text-gray-900">Delivery</legend>
          {(['dhaka', 'outside'] as DeliveryZone[]).map((zone) => (
            <label
              key={zone}
              className={`cursor-pointer rounded-lg border p-3 ${form.deliveryZone === zone ? 'border-blue-600 bg-blue-50' : 'border-gray-300'}`}
            >
              <input type="radio" name="zone" className="sr-only" checked={form.deliveryZone === zone} onChange={() => setForm({ ...form, deliveryZone: zone })} />
              <span className="block font-medium text-gray-900">{zone === 'dhaka' ? 'Inside Dhaka' : 'Outside Dhaka'}</span>
              <span className="text-gray-600">{taka(DELIVERY_FEE[zone])}</span>
            </label>
          ))}
        </fieldset>

        <p className="text-sm text-gray-600">Payment: Cash on delivery</p>

        <div className="space-y-1 rounded-lg bg-gray-50 p-3 text-sm">
          <Row label="Subtotal" value={taka(subtotal)} />
          <Row label="Delivery" value={taka(deliveryFee)} />
          <Row label="Total" value={taka(total)} bold />
        </div>

        <ErrorText message={error} />
        <button type="submit" disabled={saving || items.length === 0} className={`${buttonClass} w-full`}>
          {saving ? 'Placing order...' : 'Place order'}
        </button>
      </form>
    </Modal>
  );
}

function Row({ label, value, bold }: { label: string; value: string; bold?: boolean }) {
  return (
    <div className={`flex justify-between ${bold ? 'font-semibold text-gray-900' : 'text-gray-600'}`}>
      <span>{label}</span>
      <span>{value}</span>
    </div>
  );
}
