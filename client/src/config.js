// ====== EDIT THESE DETAILS FOR THE SHOP ======
export const SHOP = {
  name: 'Shri Ram Mobile Watches',
  tagline: 'Watches • Mobile Accessories • Electronics',
  // WhatsApp number in international format WITHOUT + or spaces (91 = India)
  whatsapp: '917573800240',
  phoneDisplay: '+91 75738 00240',
  address: '', // e.g. 'Shop No. 12, Main Market, Surat'
  currency: '₹',
};

export const CATEGORIES = [
  { id: 'watches', label: 'Watches' },
  { id: 'electronics', label: 'Electronics' },
  { id: 'mobile-accessories', label: 'Mobile Accessories' },
  { id: 'other', label: 'Other' },
];

export const categoryLabel = (id) => CATEGORIES.find((c) => c.id === id)?.label || id;

export const ORDER_STATUSES = ['pending', 'confirmed', 'shipped', 'delivered', 'cancelled'];

export const PAYMENT_LABELS = {
  COD: 'Cash on Delivery',
  UPI: 'UPI (shop will share details on WhatsApp)',
  PICKUP: 'Pick up from shop',
};

// Admin: an order can only move forward (no going back)
export const NEXT_STATUS = {
  pending: ['confirmed', 'cancelled'],
  confirmed: ['shipped', 'cancelled'],
  shipped: ['delivered'],
  delivered: [],
  cancelled: [],
};
