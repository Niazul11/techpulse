// The paper that goes on the parcel. The window shows it first; only the memo itself is printed.
import { createPortal } from 'react-dom';
import { Printer } from 'lucide-react';
import type { OwnerOrder } from '../types';
import { shortDate, taka } from '../lib/format';
import { Mark } from './Logo';
import { button, Dialog } from './ui';

export default function Memo({ order, onClose }: { order: OwnerOrder; onClose: () => void }) {
  return (
    <>
      <Dialog
        title={`Memo for order #${order.id}`}
        onClose={onClose}
        footer={
          <button onClick={() => window.print()} className={`${button.primary} h-12 w-full`} data-autofocus>
            <Printer size={17} aria-hidden /> Print
          </button>
        }
      >
        <div className="border border-line shadow-md">
          <Paper order={order} />
        </div>
      </Dialog>
      {createPortal(<div className="print-only"><Paper order={order} /></div>, document.body)}
    </>
  );
}

// Always black on white, also in dark mode.
function Paper({ order }: { order: OwnerOrder }) {
  return (
    <div className="bg-white p-5 text-sm text-black">
      <div className="flex items-start justify-between border-b-2 border-black pb-3">
        <div className="flex items-center gap-3">
          <Mark className="stroke-black" />
          <div>
            <p className="font-display text-xl leading-tight font-bold">TechPulse</p>
            <p>Cash on delivery</p>
          </div>
        </div>
        <div className="text-right">
          <p className="font-display text-xl font-bold">#{order.id}</p>
          <p>{shortDate(order.createdAt)}</p>
        </div>
      </div>
      <div className="py-4 text-base leading-snug">
        <p className="text-lg font-bold">{order.customerName}</p>
        <p className="font-bold">{order.phone}</p>
        <p>{order.address}</p>
        <p>
          {order.district}, {order.division}
        </p>
      </div>
      <table className="w-full border-t border-black">
        <tbody>
          {order.items.map((i) => (
            <tr key={i.productId} className="border-b border-black/25 align-top">
              <td className="py-2 pr-3">{i.name}</td>
              <td className="py-2 pr-3 whitespace-nowrap">× {i.quantity}</td>
              <td className="py-2 text-right whitespace-nowrap">{taka(i.unitPrice * i.quantity)}</td>
            </tr>
          ))}
          <tr>
            <td className="py-2" colSpan={2}>
              Delivery
            </td>
            <td className="py-2 text-right">{taka(order.deliveryFee)}</td>
          </tr>
        </tbody>
      </table>
      <div className="mt-2 flex items-baseline justify-between border-2 border-black px-3 py-2">
        <span className="font-bold">Collect in cash</span>
        <span className="font-display text-2xl font-bold">{taka(order.total)}</span>
      </div>
    </div>
  );
}
