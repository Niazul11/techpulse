import { useState } from 'react';
import { Heart, ShieldCheck, Truck } from 'lucide-react';
import type { Product } from '../types';
import { specLabel, taka } from '../lib/format';
import { useCart } from '../lib/cart';
import Modal from './Modal';

interface Props {
  product: Product;
  saved: boolean;
  onToggleSave: () => void;
  onClose: () => void;
}

export default function ProductDetails({ product, saved, onToggleSave, onClose }: Props) {
  const { add } = useCart();
  const images = product.images ?? [];
  const [image, setImage] = useState(images[0]);
  const [added, setAdded] = useState(false);
  const specs = Object.entries(product.specs ?? {}).filter(([, value]) => value);

  return (
    <Modal title={product.brand} onClose={onClose} wide>
      <div className="grid gap-6 md:grid-cols-2">
        <div>
          <img src={image} alt={product.name} className="aspect-square w-full rounded-xl bg-gray-50 object-cover" />
          {images.length > 1 && (
            <div className="mt-3 flex gap-2">
              {images.map((src) => (
                <button
                  key={src}
                  onClick={() => setImage(src)}
                  className={`h-16 w-16 overflow-hidden rounded-lg border-2 ${src === image ? 'border-blue-600' : 'border-transparent'}`}
                >
                  <img src={src} alt="" className="h-full w-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        <div>
          <h3 className="text-lg font-semibold text-gray-900">{product.name}</h3>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl font-semibold text-gray-900">{taka(product.price)}</span>
            {product.mrp && product.mrp > product.price && <span className="text-sm text-gray-400 line-through">{taka(product.mrp)}</span>}
          </div>
          <p className={`mt-1 text-sm ${product.stock > 0 ? 'text-green-700' : 'text-red-600'}`}>
            {product.stock > 0 ? `In stock (${product.stock} left)` : 'Out of stock'}
          </p>

          <p className="mt-4 text-sm leading-relaxed text-gray-700">{product.description}</p>

          <div className="mt-4 space-y-1 text-sm text-gray-600">
            <p className="flex items-center gap-2"><ShieldCheck size={16} /> {product.warranty}</p>
            <p className="flex items-center gap-2"><Truck size={16} /> Delivery: ৳80 inside Dhaka, ৳150 outside</p>
          </div>

          <div className="mt-5 flex gap-2">
            <button
              onClick={() => {
                add(product);
                setAdded(true);
              }}
              disabled={product.stock <= 0}
              className="flex-1 rounded-lg bg-blue-700 py-2.5 text-sm font-medium text-white hover:bg-blue-800 disabled:bg-gray-300"
            >
              {added ? 'Added to cart' : 'Add to cart'}
            </button>
            <button
              onClick={onToggleSave}
              aria-label={saved ? 'Remove from wishlist' : 'Add to wishlist'}
              className="rounded-lg border border-gray-300 px-3 hover:bg-gray-50"
            >
              <Heart size={18} className={saved ? 'fill-red-500 text-red-500' : 'text-gray-600'} />
            </button>
          </div>

          {specs.length > 0 && (
            <table className="mt-6 w-full text-sm">
              <tbody className="divide-y divide-gray-100">
                {specs.map(([key, value]) => (
                  <tr key={key}>
                    <td className="w-2/5 py-1.5 text-gray-500">{specLabel(key)}</td>
                    <td className="py-1.5 text-gray-900">{value}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </Modal>
  );
}
