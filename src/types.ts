export type StyleType = 'Traditional' | 'Formal' | 'Casual' | 'Party';
export type FilterStyle = 'All' | StyleType;

export type ItemSlot = 'Topwear' | 'Bottomwear' | 'Watch' | 'Shoes' | 'Accessories';
export type FilterSlot = 'All Items' | ItemSlot;

export type BodyFit = 'All' | 'Slim' | 'Athletic' | 'Broad';
export type UserBodyType = 'Slim' | 'Athletic' | 'Broad';
export type FaceShape = 'Oval' | 'Round' | 'Square' | 'Diamond';
export type SkinTone = 'Fair' | 'Wheatish' | 'Dusky' | 'Deep';

export type StorePlatform = 'Amazon' | 'Myntra' | 'Flipkart' | 'Meesho';

export interface Product {
  id: number;
  created_at: string;
  code: string;
  title: string;
  image_url: string;
  extra_images?: string[] | null;
  price: number;
  original_price: number;
  category?: string;
  platform: StorePlatform;
  highlight: string;
  affiliate_link: string;
  style_type?: StyleType;
  item_slot?: ItemSlot;
  body_fit?: BodyFit;
}

export interface NewProductInput {
  code: string;
  title: string;
  image_url: string;
  extra_images: string[];
  price: number;
  original_price: number;
  category?: string;
  platform: StorePlatform;
  highlight: string;
  affiliate_link: string;
  style_type?: StyleType;
  item_slot?: ItemSlot;
  body_fit?: BodyFit;
}

export interface StyleAnalysisResult {
  faceShape: string;
  skinTone: string;
  bodyType: string;
  overallVibe: string;
  recommendedColors: string[];
  hairAndBeardTip: string;
  fitTip: string;
  slotNotes: Record<ItemSlot, string>;
}

export interface ToastMessage {
  id: number;
  type: 'success' | 'error' | 'info';
  text: string;
}

export const STYLE_FILTERS: FilterStyle[] = ['All', 'Traditional', 'Formal', 'Casual', 'Party'];
export const STYLE_TYPES: StyleType[] = ['Traditional', 'Formal', 'Casual', 'Party'];

export const SLOT_FILTERS: FilterSlot[] = [
  'All Items',
  'Topwear',
  'Bottomwear',
  'Watch',
  'Shoes',
  'Accessories',
];
export const ITEM_SLOTS: ItemSlot[] = [
  'Topwear',
  'Bottomwear',
  'Watch',
  'Shoes',
  'Accessories',
];

export const BODY_FITS: BodyFit[] = ['All', 'Slim', 'Athletic', 'Broad'];
export const USER_BODY_TYPES: { id: UserBodyType; label: string }[] = [
  { id: 'Slim', label: 'Slim' },
  { id: 'Athletic', label: 'Athletic' },
  { id: 'Broad', label: 'Broad / Muscular' },
];
export const FACE_SHAPES: FaceShape[] = ['Oval', 'Round', 'Square', 'Diamond'];
export const SKIN_TONES: SkinTone[] = ['Fair', 'Wheatish', 'Dusky', 'Deep'];

export const OCCASIONS: { id: StyleType; label: string }[] = [
  { id: 'Traditional', label: 'Traditional / Wedding' },
  { id: 'Formal', label: 'Formal & Classy' },
  { id: 'Casual', label: 'Casual & Streetwear' },
  { id: 'Party', label: 'Party / Date Night' },
];

export const LOOK_BUDGETS: { id: string; label: string; maxTotal: number | null }[] = [
  { id: '1499', label: 'Under ₹1,499', maxTotal: 1499 },
  { id: '2999', label: 'Under ₹2,999', maxTotal: 2999 },
  { id: '5999', label: 'Under ₹5,999', maxTotal: 5999 },
  { id: 'none', label: 'No Limit', maxTotal: null },
];

export const PLATFORMS: StorePlatform[] = ['Amazon', 'Myntra', 'Flipkart', 'Meesho'];
