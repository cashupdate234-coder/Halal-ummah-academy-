import type { MerchantCategory } from './types';

export const SITE_TITLE = 'Halal Ummah Academy';
export const SITE_TAGLINE = 'Halal Earning is Fard';
export const SURVEYMARS_URL = 'https://surveymars.com/q/TFQxPhQU7';

export const NAIRA = (n: number) =>
  new Intl.NumberFormat('en-NG', { style: 'currency', currency: 'NGN', maximumFractionDigits: 0 }).format(n);

export const CAPITAL_RANGES = [
  'Under 10,000',
  '10,000 - 50,000',
  '50,000 - 100,000',
  '100,000 - 500,000',
  '500,000 - 1,000,000',
  'Above 1,000,000',
];

export const CATEGORY_LABELS: Record<MerchantCategory, string> = {
  food: 'Food & Drink',
  fashion: 'Clothing & Fashion',
  services: 'Services & Trades',
  education: 'Education',
  tech: 'Tech & Design',
  finance: 'Islamic Finance',
};

export const BROWSE_GROUPS: { key: string; label: string; categories: MerchantCategory[] }[] = [
  { key: 'all', label: 'All', categories: [] },
  { key: 'food', label: 'Food', categories: ['food'] },
  { key: 'fashion', label: 'Clothing', categories: ['fashion'] },
  { key: 'services', label: 'Services', categories: ['services'] },
  { key: 'finance', label: 'Finance', categories: ['finance'] },
  { key: 'education', label: 'Education', categories: ['education'] },
  { key: 'tech', label: 'Tech', categories: ['tech'] },
];

export const CATEGORY_ICONS: Record<MerchantCategory, string> = {
  food: 'UtensilsCrossed',
  fashion: 'Scissors',
  services: 'Wrench',
  education: 'BookOpen',
  tech: 'Laptop',
  finance: 'Landmark',
};

export const MERCHANT_CATEGORIES: MerchantCategory[] = ['food', 'fashion', 'services', 'education', 'tech', 'finance'];

export const KITABAH_CATEGORIES = {
  income: ['Halal Income', 'Mudarabah Profit', 'Waqf Fund', 'Other Income'],
  expense: ['Waqf Expense', 'Business Expense', 'Family Expense', 'Personal'],
};

export const HALAL_WARNING_MESSAGE =
  'Assalamu Alaikum. Please observe the adab of the Brotherhood. When contacting a sister merchant, business communication only, purpose stated clearly, and family members informed where appropriate.';

export const whatsappHalalMessage = (name: string, business: string) =>
  `Assalamu Alaikum, I saw you on Halal Ummah Brotherhood. ${name} of ${business}, I need your halal service...`;

export const whatsappLink = (phone: string, message: string) =>
  `https://wa.me/${phone.replace(/[^0-9]/g, '')}?text=${encodeURIComponent(message)}`;
