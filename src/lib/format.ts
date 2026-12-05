export const taka = (amount: number) => `৳${amount.toLocaleString('en-IN')}`;

export const shortDate = (iso: string) =>
  new Date(iso).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });

// Turns "screenSize" into "Screen size"
const ACRONYMS = new Set(['cpu', 'gpu', 'ram', 'ssd', 'hdd', 'os', 'usb', 'anc', 'tdp', 'rgb']);
export const specLabel = (key: string) => {
  const words = key.replace(/([A-Z])/g, ' $1').toLowerCase().split(' ');
  return words
    .map((w, i) => (ACRONYMS.has(w) ? w.toUpperCase() : i === 0 ? w.charAt(0).toUpperCase() + w.slice(1) : w))
    .join(' ');
};
