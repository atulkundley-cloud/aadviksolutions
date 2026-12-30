export interface SiteSettings {
  id: string;
  company_name: string;
  tagline: string;
  hero_title: string;
  hero_subtitle: string;
  hero_description: string;
  primary_phone: string;
  secondary_phone?: string;
  email: string;
  address: string;
  whatsapp_number: string;
  logo_url: string;
  instagram_url: string;
  facebook_url: string;
  youtube_url: string;
  linkedin_url: string;
  meta_title: string;
  meta_description: string;
  og_image_url: string;
  updated_at?: string;
}

export interface Service {
  id: string;
  slug: string;
  title: string;
  short_description: string;
  full_description: string;
  icon: string;
  image_url: string;
  features: string[];
  sort_order: number;
  published: boolean;
  created_at?: string;
  updated_at?: string;
}

export interface Project {
  id: string;
  slug: string;
  title: string;
  client: string;
  year: string;
  category: 'branding' | 'digital' | 'web' | 'event' | 'marketing' | 'print';
  thumbnail_url: string;
  summary: string;
  challenge?: string;
  solution?: string;
  results?: string;
  tags: string[];
  gallery_urls: string[];
  featured: boolean;
  sort_order: number;
  published: boolean;
  created_at?: string;
  updated_at?: string;
}

export interface Testimonial {
  id: string;
  client_name: string;
  company: string;
  role: string;
  content: string;
  rating: number;
  avatar_url?: string;
  project_name?: string;
  is_verified: boolean;
  sort_order: number;
  published: boolean;
  created_at?: string;
  updated_at?: string;
}

export interface ContactEnquiry {
  id: string;
  name: string;
  email: string;
  phone?: string;
  service?: string;
  message: string;
  status: 'new' | 'contacted' | 'in_progress' | 'closed';
  ip_hash?: string;
  created_at: string;
}

export interface AdminProfile {
  id: string;
  email: string;
  full_name?: string;
  role: 'superadmin' | 'admin' | 'editor';
  created_at: string;
  updated_at: string;
}

export interface PageContent {
  id: string;
  slug: string;
  title: string;
  subtitle?: string;
  content: Record<string, any>;
  meta_title?: string;
  meta_description?: string;
  published: boolean;
  updated_at?: string;
}

export interface Associate {
  id: string;
  name: string;
  category: string;
  description: string;
  logo_url: string;
  website_url?: string;
  sort_order: number;
  published: boolean;
  created_at?: string;
  updated_at?: string;
}
