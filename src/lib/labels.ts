export const BUDGET_LABELS: Record<string, string> = {
  'under-5l': 'Under ₹25,000',
  '5-10l': '₹25,000–₹1 L',
  '10-15l': '₹1–2 L',
  '15-25l': '₹2–4 L',
  '25l-plus': '₹4 L+',
}

export const PROPERTY_LABELS: Record<string, string> = {
  apartment: 'Kitchen & wardrobe batch',
  villa: 'Full-home panel batch',
  'independent-house': 'Builder / independent batch',
  commercial: 'Commercial / studio',
}

export const FAQ_CATEGORY_LABELS: Record<string, string> = {
  general: 'General',
  cost: 'Rates & Quotes',
  process: 'Turnaround & Process',
  warranty: 'Quality & Rework',
  locations: 'Locations & Delivery',
  products: 'Components & Materials',
  careers: 'Careers',
}

export const SERVICE_ICON_KEYS = ['cnc', 'panel', 'furniture', 'kitchen', 'assembly', 'quality'] as const

export const ROOM_ICON_MAP: Record<string, string> = {
  kitchen: 'kitchen',
  bedroom: 'bedroom',
  'living-room': 'living',
  'dining-room': 'dining',
  'kids-room': 'kids',
  'decorative-units': 'decor',
  'kitchen-components': 'kitchen',
  'wardrobe-components': 'bedroom',
  'furniture-parts': 'living',
  'shutters-doors': 'decor',
  'feature-panels': 'dining',
  'drawer-hardware-parts': 'kids',
}
