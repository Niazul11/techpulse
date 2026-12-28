export const taka = (amount: number) => `৳${amount.toLocaleString('en-IN')}`;

export const shortDate = (iso: string) =>
  new Date(iso).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });

export const dayAndTime = (iso: string) =>
  new Date(iso).toLocaleString('en-GB', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit', hour12: true });

export const today = () => new Date().toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });

// How long ago something happened, in the largest whole unit.
export function ago(iso: string) {
  const minutes = Math.max(0, Math.round((Date.now() - new Date(iso).getTime()) / 60_000));
  if (minutes < 60) return `${minutes} min ago`;
  if (minutes < 60 * 24) return `${Math.floor(minutes / 60)} h ago`;
  const days = Math.floor(minutes / (60 * 24));
  return days === 1 ? '1 day ago' : `${days} days ago`;
}

// Turns "screenSize" into "Screen size"
const ACRONYMS = new Set(['cpu', 'gpu', 'ram', 'ssd', 'hdd', 'os', 'usb', 'anc', 'tdp', 'rgb']);
export const specLabel = (key: string) => {
  const words = key.replace(/([A-Z])/g, ' $1').toLowerCase().split(' ');
  return words
    .map((w, i) => (ACRONYMS.has(w) ? w.toUpperCase() : i === 0 ? w.charAt(0).toUpperCase() + w.slice(1) : w))
    .join(' ');
};
