export interface Level {
  id: string;
  level_number: number;
  title: string;
  description: string | null;
  badge_text: string | null;
}

export interface ContentStep {
  step: number;
  title: string;
  body: string;
}

export interface Destroyer {
  name: string;
  description: string;
}

export interface Witness {
  name: string;
  role: string;
}

export interface Lecture {
  id: string;
  level_id: string;
  lecture_number: number;
  title: string;
  subtitle: string | null;
  arabic_ayah: string | null;
  english_translation: string | null;
  hadith_1_arabic: string | null;
  hadith_1_translation: string | null;
  hadith_1_grade: string | null;
  content_steps: ContentStep[];
  destroyers: Destroyer[];
  pdf_url: string | null;
  flyer_url: string | null;
  hook_url: string | null;
  video_url: string | null;
  is_published: boolean;
}

export interface BrotherhoodMember {
  id: string;
  full_name: string;
  location_state: string | null;
  location_town: string | null;
  gender: 'brother' | 'sister' | null;
  occupation_skill: string;
  business_name: string | null;
  what_offer: string | null;
  what_need: string | null;
  capital_range: string | null;
  level_completed: number;
  is_verified: boolean;
  is_waqf_business: boolean;
  whatsapp_private?: string | null;
  latitude: number | null;
  longitude: number | null;
  portfolio_images: string[];
  created_at?: string;
}

export type MerchantCategory = 'food' | 'fashion' | 'services' | 'education' | 'tech' | 'finance';

export interface Merchant {
  id: string;
  business_name: string;
  category: MerchantCategory;
  description: string | null;
  location_state: string | null;
  location_town: string | null;
  latitude: number | null;
  longitude: number | null;
  whatsapp_business: string | null;
  halal_certificate: boolean;
  no_riba: boolean;
  no_free_mixing: boolean;
  no_music: boolean;
  is_verified: boolean;
  is_waqf_business: boolean;
  gender_owner: 'brother' | 'sister' | null;
  rating: number;
  reviews_count: number;
}

export interface Review {
  id: string;
  merchant_id: string;
  reviewer_name: string;
  rating: number;
  review: string;
  created_at?: string;
}

export interface MudarabahPair {
  id: string;
  skill_member_id: string | null;
  capital_member_id: string | null;
  skill_member_name: string;
  capital_member_name: string;
  capital_amount: number;
  profit_share_skill: number;
  profit_share_capital: number;
  status: 'pending' | 'active' | 'completed';
  created_at?: string;
}

export interface WaqfDeed {
  id: string;
  waqif_name: string;
  mawquf_description: string;
  mawquf_alayh: string;
  nazir_name: string | null;
  conditions: string | null;
  witnesses: Witness[];
  is_registered_cac: boolean;
  is_verified: boolean;
  created_at?: string;
}

export interface WaqfDonation {
  id: string;
  donor_name: string;
  purpose: string;
  amount: number;
  created_at?: string;
}

export interface MudarabahPool {
  id: string;
  pool_name: string;
  monthly_contribution: number;
  target_members: number;
  description: string | null;
}

export type KitabahType = 'income' | 'expense';

export interface KitabahEntry {
  id: string;
  owner_key: string;
  type: KitabahType;
  amount: number;
  category: string;
  description: string | null;
  entry_date: string;
  branch_name: string | null;
}

export interface ApprenticePost {
  id: string;
  business_name: string;
  title: string;
  description: string | null;
  location_state: string | null;
  is_open: boolean;
}

export interface SiteSettings {
  site_url: string | null;
  is_maintenance: boolean;
}
