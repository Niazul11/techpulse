/**
 * Format currency in Bangladeshi Taka (BDT) using standard English digits and BDT ৳ symbol.
 * Uses Bangladeshi digit grouping format (e.g., 1,49,999)
 */
export function formatBDT(amount: number): string {
  if (isNaN(amount)) return '৳0';
  
  const rounded = Math.round(amount);
  const formattedNumber = new Intl.NumberFormat('en-IN', {
    maximumFractionDigits: 0,
  }).format(rounded);

  return `৳${formattedNumber}`;
}

/**
 * Validate Bangladesh Mobile Numbers
 * Accepts format: +8801XXXXXXXXX or 01XXXXXXXXX
 */
export function validateBDPhone(phone: string): boolean {
  const cleanPhone = phone.trim().replace(/\s+/g, '').replace(/-/g, '');
  const bdPhoneRegex = /^(?:\+8801|01)[3-9]\d{8}$/;
  return bdPhoneRegex.test(cleanPhone);
}

export function formatBDPhone(phone: string): string {
  const clean = phone.trim().replace(/\s+/g, '');
  if (clean.startsWith('+880')) {
    return clean;
  }
  if (clean.startsWith('01')) {
    return `+880${clean.slice(1)}`;
  }
  return phone;
}

export const BD_DIVISIONS_AND_DISTRICTS: Record<string, string[]> = {
  'Dhaka': [
    'Dhaka', 'Gazipur', 'Narayanganj', 'Tangail', 'Faridpur', 'Manikganj',
    'Munshiganj', 'Narsingdi', 'Gopalganj', 'Madaripur', 'Rajbari', 'Shariatpur', 'Kishoreganj'
  ],
  'Chattogram': [
    'Chattogram', 'Cox\'s Bazar', 'Cumilla', 'Feni', 'Noakhali', 'Brahmanbaria',
    'Chandpur', 'Khagrachhari', 'Rangamati', 'Bandarban', 'Lakshmipur'
  ],
  'Rajshahi': [
    'Rajshahi', 'Bogra', 'Pabna', 'Naogaon', 'Natore', 'Sirajganj', 'Chapai Nawabganj', 'Joypurhat'
  ],
  'Khulna': [
    'Khulna', 'Jashore', 'Kushtia', 'Satkhira', 'Bagerhat', 'Jhenaidah', 'Chuadanga', 'Meherpur', 'Narail', 'Magura'
  ],
  'Barishal': [
    'Barishal', 'Bhola', 'Patuakhali', 'Pirojpur', 'Barguna', 'Jhalokathi'
  ],
  'Sylhet': [
    'Sylhet', 'Moulvibazar', 'Habiganj', 'Sunamganj'
  ],
  'Rangpur': [
    'Rangpur', 'Dinajpur', 'Gaibandha', 'Kurigram', 'Lalmonirhat', 'Nilphamari', 'Panchagarh', 'Thakurgaon'
  ],
  'Mymensingh': [
    'Mymensingh', 'Jamalpur', 'Netrokona', 'Sherpur'
  ]
};

export const DELIVERY_RATES = {
  insideDhaka: {
    charge: 80,
    title: 'Inside Dhaka',
    time: '1 - 2 Working Days',
  },
  outsideDhaka: {
    charge: 150,
    title: 'Outside Dhaka',
    time: '3 - 5 Working Days',
  }
};
