export const BUDGET_LABELS: Record<string, string> = {
  'under-5l': 'Under ₹5 Lac',
  '5-10l': '₹5–10 Lac',
  '10-15l': '₹10–15 Lac',
  '15-25l': '₹15–25 Lac',
  '25l-plus': '₹25 Lac+',
}

export const PROPERTY_LABELS: Record<string, string> = {
  apartment: 'Apartment',
  villa: 'Villa',
  'independent-house': 'Independent house',
  commercial: 'Office / Commercial',
}

export const FAQ_CATEGORY_LABELS: Record<string, string> = {
  general: 'General',
  cost: 'Cost & Packages',
  process: 'Timeline & Process',
  warranty: 'Warranty & Service',
  locations: 'Locations',
  products: 'Products & Materials',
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
}
