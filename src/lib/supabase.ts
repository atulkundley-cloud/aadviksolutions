import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { SiteSettings, Service, Project, Testimonial, ContactEnquiry, Associate } from '../types/database';
import { INITIAL_SETTINGS, INITIAL_SERVICES, INITIAL_PROJECTS, INITIAL_TESTIMONIALS, INITIAL_ASSOCIATES } from './initialData';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

export const isSupabaseConfigured: boolean = Boolean(
  supabaseUrl &&
  supabaseAnonKey &&
  supabaseUrl.startsWith('http') &&
  !supabaseUrl.includes('your-project-id')
);

// Initialize official client if configured, else null
export const supabase: SupabaseClient | null = isSupabaseConfigured
  ? createClient(supabaseUrl, supabaseAnonKey)
  : null;

// Local storage keys for preview/fallback mode
const STORAGE_KEYS = {
  SETTINGS: 'aadvik_settings_store',
  SERVICES: 'aadvik_services_store',
  PROJECTS: 'aadvik_projects_store',
  TESTIMONIALS: 'aadvik_testimonials_store',
  ASSOCIATES: 'aadvik_associates_store',
  ENQUIRIES: 'aadvik_enquiries_store',
};

// Fallback storage helpers
function getLocal<T>(key: string, defaultValue: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return defaultValue;
    return JSON.parse(raw);
  } catch {
    return defaultValue;
  }
}

function setLocal<T>(key: string, value: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (e) {
    console.warn('LocalStorage error:', e);
  }
}

// -------------------------------------------------------------
// DATA REPOSITORY FUNCTIONS
// -------------------------------------------------------------

// Site Settings
export async function getSiteSettings(): Promise<SiteSettings> {
  if (supabase) {
    try {
      const { data, error } = await supabase
        .from('site_settings')
        .select('*')
        .eq('id', 'global')
        .single();
      if (!error && data) return data as SiteSettings;
    } catch (e) {
      console.warn('Supabase fetch site_settings failed, using local/seed fallback:', e);
    }
  }
  return getLocal<SiteSettings>(STORAGE_KEYS.SETTINGS, INITIAL_SETTINGS);
}

export async function saveSiteSettings(settings: SiteSettings): Promise<{ success: boolean; error?: string }> {
  if (supabase) {
    try {
      const { error } = await supabase
        .from('site_settings')
        .upsert({ ...settings, id: 'global', updated_at: new Date().toISOString() });
      if (error) throw error;
      setLocal(STORAGE_KEYS.SETTINGS, settings);
      return { success: true };
    } catch (e: any) {
      return { success: false, error: e.message || 'Failed to update settings in Supabase' };
    }
  }
  setLocal(STORAGE_KEYS.SETTINGS, settings);
  return { success: true };
}

// Services
export async function getServices(onlyPublished: boolean = true): Promise<Service[]> {
  if (supabase) {
    try {
      let query = supabase.from('services').select('*').order('sort_order', { ascending: true });
      if (onlyPublished) query = query.eq('published', true);
      const { data, error } = await query;
      if (!error && data && data.length > 0) return data as Service[];
    } catch (e) {
      console.warn('Supabase fetch services failed, using local/seed fallback:', e);
    }
  }
  const localList = getLocal<Service[]>(STORAGE_KEYS.SERVICES, INITIAL_SERVICES);
  return onlyPublished ? localList.filter(s => s.published) : localList;
}

export async function upsertService(service: Service): Promise<{ success: boolean; data?: Service; error?: string }> {
  if (supabase) {
    try {
      const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(service.id || '');
      const { id, ...rest } = service;
      const payload: Record<string, any> = {
        ...rest,
        updated_at: new Date().toISOString(),
      };
      if (isUuid) payload.id = id;
      const { data, error } = await supabase
        .from('services')
        .upsert(payload)
        .select()
        .single();
      if (error) throw error;
      return { success: true, data: data as Service };
    } catch (e: any) {
      return { success: false, error: e.message || 'Failed to save service to Supabase' };
    }
  }

  // Local fallback
  const list = getLocal<Service[]>(STORAGE_KEYS.SERVICES, INITIAL_SERVICES);
  const index = list.findIndex(s => s.id === service.id);
  let updatedList: Service[];
  if (index >= 0) {
    updatedList = [...list];
    updatedList[index] = service;
  } else {
    updatedList = [...list, { ...service, id: service.id || `srv-${Date.now()}` }];
  }
  setLocal(STORAGE_KEYS.SERVICES, updatedList);
  return { success: true, data: service };
}

export async function deleteServiceRecord(id: string): Promise<{ success: boolean; error?: string }> {
  if (supabase) {
    try {
      const { error } = await supabase.from('services').delete().eq('id', id);
      if (error) throw error;
    } catch (e: any) {
      return { success: false, error: e.message };
    }
  }
  const list = getLocal<Service[]>(STORAGE_KEYS.SERVICES, INITIAL_SERVICES);
  setLocal(STORAGE_KEYS.SERVICES, list.filter(s => s.id !== id));
  return { success: true };
}

// Projects
export async function getProjects(onlyPublished: boolean = true): Promise<Project[]> {
  if (supabase) {
    try {
      let query = supabase.from('projects').select('*').order('sort_order', { ascending: true });
      if (onlyPublished) query = query.eq('published', true);
      const { data, error } = await query;
      if (!error && data && data.length > 0) return data as Project[];
    } catch (e) {
      console.warn('Supabase fetch projects failed, using local/seed fallback:', e);
    }
  }
  const localList = getLocal<Project[]>(STORAGE_KEYS.PROJECTS, INITIAL_PROJECTS);
  return onlyPublished ? localList.filter(p => p.published) : localList;
}

export async function upsertProject(project: Project): Promise<{ success: boolean; data?: Project; error?: string }> {
  if (supabase) {
    try {
      const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(project.id || '');
      const { id, ...rest } = project;
      const payload: Record<string, any> = {
        ...rest,
        updated_at: new Date().toISOString(),
      };
      if (isUuid) payload.id = id;
      const { data, error } = await supabase
        .from('projects')
        .upsert(payload)
        .select()
        .single();
      if (error) throw error;
      return { success: true, data: data as Project };
    } catch (e: any) {
      return { success: false, error: e.message || 'Failed to save project to Supabase' };
    }
  }

  const list = getLocal<Project[]>(STORAGE_KEYS.PROJECTS, INITIAL_PROJECTS);
  const index = list.findIndex(p => p.id === project.id);
  let updatedList: Project[];
  if (index >= 0) {
    updatedList = [...list];
    updatedList[index] = project;
  } else {
    updatedList = [...list, { ...project, id: project.id || `proj-${Date.now()}` }];
  }
  setLocal(STORAGE_KEYS.PROJECTS, updatedList);
  return { success: true, data: project };
}

export async function deleteProjectRecord(id: string): Promise<{ success: boolean; error?: string }> {
  if (supabase) {
    try {
      const { error } = await supabase.from('projects').delete().eq('id', id);
      if (error) throw error;
    } catch (e: any) {
      return { success: false, error: e.message };
    }
  }
  const list = getLocal<Project[]>(STORAGE_KEYS.PROJECTS, INITIAL_PROJECTS);
  setLocal(STORAGE_KEYS.PROJECTS, list.filter(p => p.id !== id));
  return { success: true };
}

// Testimonials
export async function getTestimonials(onlyPublished: boolean = true): Promise<Testimonial[]> {
  if (supabase) {
    try {
      let query = supabase.from('testimonials').select('*').order('sort_order', { ascending: true });
      if (onlyPublished) query = query.eq('published', true);
      const { data, error } = await query;
      if (!error && data && data.length > 0) return data as Testimonial[];
    } catch (e) {
      console.warn('Supabase fetch testimonials failed, using local/seed fallback:', e);
    }
  }
  const localList = getLocal<Testimonial[]>(STORAGE_KEYS.TESTIMONIALS, INITIAL_TESTIMONIALS);
  return onlyPublished ? localList.filter(t => t.published) : localList;
}

export async function upsertTestimonial(testimonial: Testimonial): Promise<{ success: boolean; data?: Testimonial; error?: string }> {
  if (supabase) {
    try {
      const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(testimonial.id || '');
      const { id, ...rest } = testimonial;
      const payload: Record<string, any> = {
        ...rest,
        updated_at: new Date().toISOString(),
      };
      if (isUuid) payload.id = id;
      const { data, error } = await supabase
        .from('testimonials')
        .upsert(payload)
        .select()
        .single();
      if (error) throw error;
      return { success: true, data: data as Testimonial };
    } catch (e: any) {
      return { success: false, error: e.message || 'Failed to save testimonial to Supabase' };
    }
  }

  const list = getLocal<Testimonial[]>(STORAGE_KEYS.TESTIMONIALS, INITIAL_TESTIMONIALS);
  const index = list.findIndex(t => t.id === testimonial.id);
  let updatedList: Testimonial[];
  if (index >= 0) {
    updatedList = [...list];
    updatedList[index] = testimonial;
  } else {
    updatedList = [...list, { ...testimonial, id: testimonial.id || `test-${Date.now()}` }];
  }
  setLocal(STORAGE_KEYS.TESTIMONIALS, updatedList);
  return { success: true, data: testimonial };
}

export async function deleteTestimonialRecord(id: string): Promise<{ success: boolean; error?: string }> {
  if (supabase) {
    try {
      const { error } = await supabase.from('testimonials').delete().eq('id', id);
      if (error) throw error;
    } catch (e: any) {
      return { success: false, error: e.message };
    }
  }
  const list = getLocal<Testimonial[]>(STORAGE_KEYS.TESTIMONIALS, INITIAL_TESTIMONIALS);
  setLocal(STORAGE_KEYS.TESTIMONIALS, list.filter(t => t.id !== id));
  return { success: true };
}

// Contact Enquiries
export async function submitContactEnquiry(enquiry: Omit<ContactEnquiry, 'id' | 'status' | 'created_at'>): Promise<{ success: boolean; error?: string }> {
  const payload = {
    ...enquiry,
    name: enquiry.name.trim(),
    email: enquiry.email.trim(),
    message: enquiry.message.trim(),
    status: 'new' as const,
    created_at: new Date().toISOString(),
  };

  if (supabase) {
    try {
      const { error } = await supabase.from('contact_enquiries').insert([payload]);
      if (error) throw error;
      return { success: true };
    } catch (e: any) {
      return { success: false, error: e.message || 'Failed to transmit enquiry to database' };
    }
  }

  // Local fallback
  const list = getLocal<ContactEnquiry[]>(STORAGE_KEYS.ENQUIRIES, []);
  const newRecord: ContactEnquiry = {
    ...payload,
    id: `enq-${Date.now()}`,
  };
  setLocal(STORAGE_KEYS.ENQUIRIES, [newRecord, ...list]);
  return { success: true };
}

export async function getContactEnquiries(): Promise<ContactEnquiry[]> {
  if (supabase) {
    try {
      const { data, error } = await supabase
        .from('contact_enquiries')
        .select('*')
        .order('created_at', { ascending: false });
      if (!error && data) return data as ContactEnquiry[];
    } catch (e) {
      console.warn('Supabase fetch contact enquiries failed:', e);
    }
  }
  return getLocal<ContactEnquiry[]>(STORAGE_KEYS.ENQUIRIES, [
    {
      id: 'demo-1',
      name: 'Aditya Verma',
      email: 'aditya@example.com',
      phone: '+91 98261 12345',
      service: 'WhatsApp API',
      message: 'Interested in WhatsApp API automation for our retail customer support desk.',
      status: 'new',
      created_at: new Date(Date.now() - 3600000 * 4).toISOString(),
    },
    {
      id: 'demo-2',
      name: 'Pooja Singhania',
      email: 'pooja@singhaniafoods.com',
      phone: '+91 94252 67890',
      service: 'Brand Identity & Strategy',
      message: 'Looking to rebrand our packaged gourmet snack line with new packaging and visual guidelines.',
      status: 'contacted',
      created_at: new Date(Date.now() - 86400000 * 2).toISOString(),
    }
  ]);
}

export async function updateEnquiryStatus(id: string, status: ContactEnquiry['status']): Promise<{ success: boolean; error?: string }> {
  if (supabase) {
    try {
      const { error } = await supabase
        .from('contact_enquiries')
        .update({ status })
        .eq('id', id);
      if (error) throw error;
      return { success: true };
    } catch (e: any) {
      return { success: false, error: e.message };
    }
  }

  const list = getLocal<ContactEnquiry[]>(STORAGE_KEYS.ENQUIRIES, []);
  const updated = list.map(e => e.id === id ? { ...e, status } : e);
  setLocal(STORAGE_KEYS.ENQUIRIES, updated);
  return { success: true };
}

export async function deleteEnquiryRecord(id: string): Promise<{ success: boolean; error?: string }> {
  if (supabase) {
    try {
      const { error } = await supabase
        .from('contact_enquiries')
        .delete()
        .eq('id', id);
      if (error) throw error;
      return { success: true };
    } catch (e: any) {
      return { success: false, error: e.message };
    }
  }

  const list = getLocal<ContactEnquiry[]>(STORAGE_KEYS.ENQUIRIES, []);
  setLocal(STORAGE_KEYS.ENQUIRIES, list.filter(e => e.id !== id));
  return { success: true };
}

// Associates / Partners
export async function getAssociates(onlyPublished: boolean = true): Promise<Associate[]> {
  if (supabase) {
    try {
      let query = supabase.from('associates').select('*').order('sort_order', { ascending: true });
      if (onlyPublished) query = query.eq('published', true);
      const { data, error } = await query;
      if (!error && data && data.length > 0) return data as Associate[];
    } catch (e) {
      console.warn('Supabase fetch associates failed, using local/seed fallback:', e);
    }
  }
  const localList = getLocal<Associate[]>(STORAGE_KEYS.ASSOCIATES, INITIAL_ASSOCIATES);
  return onlyPublished ? localList.filter((a) => a.published) : localList;
}

export async function upsertAssociate(associate: Associate): Promise<{ success: boolean; data?: Associate; error?: string }> {
  const list = getLocal<Associate[]>(STORAGE_KEYS.ASSOCIATES, INITIAL_ASSOCIATES);
  const saveLocal = (saved: Associate) => {
    const idx = list.findIndex((a) => a.id === saved.id || a.id === associate.id);
    const updated =
      idx >= 0 ? list.map((item, i) => (i === idx ? saved : item)) : [...list, saved];
    setLocal(STORAGE_KEYS.ASSOCIATES, updated);
  };

  if (supabase) {
    try {
      const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(associate.id || '');
      const { id, ...rest } = associate;
      const payload: Record<string, any> = {
        ...rest,
        updated_at: new Date().toISOString(),
      };
      if (isUuid) payload.id = id;
      const { data, error } = await supabase
        .from('associates')
        .upsert(payload)
        .select()
        .single();
      if (error) throw error;
      saveLocal(data as Associate);
      return { success: true, data: data as Associate };
    } catch (e: any) {
      // Save locally if table is not created yet in Supabase
      console.warn('Supabase upsert associates fallback to localStorage:', e?.message);
      saveLocal(associate);
      return { success: true, data: associate };
    }
  }

  saveLocal(associate);
  return { success: true, data: associate };
}

export async function deleteAssociateRecord(id: string): Promise<{ success: boolean; error?: string }> {
  if (supabase) {
    try {
      const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id || '');
      if (isUuid) {
        await supabase.from('associates').delete().eq('id', id);
      }
    } catch (e: any) {
      console.warn('Supabase delete associate fallback to localStorage:', e?.message);
    }
  }
  const list = getLocal<Associate[]>(STORAGE_KEYS.ASSOCIATES, INITIAL_ASSOCIATES);
  setLocal(STORAGE_KEYS.ASSOCIATES, list.filter((a) => a.id !== id));
  return { success: true };
}

// Storage asset uploader
export async function uploadAssetFile(file: File): Promise<{ success: boolean; url?: string; error?: string }> {
  if (supabase) {
    try {
      const fileExt = file.name.split('.').pop();
      const fileName = `${Date.now()}-${Math.random().toString(36).substring(2, 8)}.${fileExt}`;
      const filePath = `uploads/${fileName}`;

      const { error: uploadError } = await supabase.storage
        .from('website-assets')
        .upload(filePath, file, {
          cacheControl: '3600',
          upsert: false,
        });

      if (uploadError) throw uploadError;

      const { data: publicUrlData } = supabase.storage
        .from('website-assets')
        .getPublicUrl(filePath);

      return { success: true, url: publicUrlData.publicUrl };
    } catch (e: any) {
      return { success: false, error: e.message || 'Supabase storage upload failed' };
    }
  }

  // Fallback: Read as base64 data URL for instant local preview
  return new Promise((resolve) => {
    const reader = new FileReader();
    reader.onload = () => {
      resolve({ success: true, url: reader.result as string });
    };
    reader.onerror = () => {
      resolve({ success: false, error: 'Failed to read file locally' });
    };
    reader.readAsDataURL(file);
  });
}
