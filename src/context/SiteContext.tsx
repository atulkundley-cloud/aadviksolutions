import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { SiteSettings, Service, Project, Testimonial, Associate } from '../types/database';
import { getSiteSettings, getServices, getProjects, getTestimonials, getAssociates } from '../lib/supabase';
import { INITIAL_SETTINGS, INITIAL_SERVICES, INITIAL_PROJECTS, INITIAL_TESTIMONIALS, INITIAL_ASSOCIATES } from '../lib/initialData';

interface SiteContextType {
  settings: SiteSettings;
  services: Service[];
  projects: Project[];
  testimonials: Testimonial[];
  associates: Associate[];
  loading: boolean;
  refreshData: () => Promise<void>;
  updateLocalSettings: (settings: SiteSettings) => void;
}

interface CachedSitePayload {
  v: number;
  ts: number;
  settings?: SiteSettings;
  services?: Service[];
  projects?: Project[];
  testimonials?: Testimonial[];
  associates?: Associate[];
}

const SITE_CACHE_KEY = 'aadvik_site_cache';
const SITE_CACHE_VERSION = 3;

function readCachedSiteData(): CachedSitePayload | null {
  try {
    const raw = localStorage.getItem(SITE_CACHE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as CachedSitePayload;
    if (!parsed || parsed.v !== SITE_CACHE_VERSION) return null;
    return parsed;
  } catch {
    return null;
  }
}

function writeCachedSiteData(payload: Omit<CachedSitePayload, 'v' | 'ts'>) {
  try {
    const data: CachedSitePayload = {
      v: SITE_CACHE_VERSION,
      ts: Date.now(),
      ...payload,
    };
    localStorage.setItem(SITE_CACHE_KEY, JSON.stringify(data));
  } catch {
    // ignore storage quota errors
  }
}

const SiteContext = createContext<SiteContextType | undefined>(undefined);

export const SiteProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const initialCache = readCachedSiteData();
  const [settings, setSettings] = useState<SiteSettings>(initialCache?.settings || INITIAL_SETTINGS);
  const [services, setServices] = useState<Service[]>(
    initialCache?.services && initialCache.services.length > 0 ? initialCache.services : INITIAL_SERVICES
  );
  const [projects, setProjects] = useState<Project[]>(
    initialCache?.projects && initialCache.projects.length > 0 ? initialCache.projects : INITIAL_PROJECTS
  );
  const [testimonials, setTestimonials] = useState<Testimonial[]>(
    initialCache?.testimonials && initialCache.testimonials.length > 0
      ? initialCache.testimonials
      : INITIAL_TESTIMONIALS
  );
  const [associates, setAssociates] = useState<Associate[]>(
    initialCache?.associates && initialCache.associates.length > 0
      ? initialCache.associates
      : INITIAL_ASSOCIATES
  );
  const [loading, setLoading] = useState<boolean>(!initialCache);

  const loadAll = useCallback(async () => {
    try {
      const [
        fetchedSettings,
        fetchedServices,
        fetchedProjects,
        fetchedTestimonials,
        fetchedAssociates,
      ] = await Promise.all([
        getSiteSettings(),
        getServices(true),
        getProjects(true),
        getTestimonials(true),
        getAssociates(true),
      ]);

      const nextSettings = fetchedSettings || undefined;
      const nextServices = fetchedServices && fetchedServices.length > 0 ? fetchedServices : undefined;
      const nextProjects = fetchedProjects && fetchedProjects.length > 0 ? fetchedProjects : undefined;
      const nextTestimonials =
        fetchedTestimonials && fetchedTestimonials.length > 0 ? fetchedTestimonials : undefined;
      const nextAssociates =
        fetchedAssociates && fetchedAssociates.length > 0 ? fetchedAssociates : undefined;

      if (nextSettings) setSettings(nextSettings);
      if (nextServices) setServices(nextServices);
      if (nextProjects) setProjects(nextProjects);
      if (nextTestimonials) setTestimonials(nextTestimonials);
      if (nextAssociates) setAssociates(nextAssociates);

      writeCachedSiteData({
        settings: nextSettings,
        services: nextServices,
        projects: nextProjects,
        testimonials: nextTestimonials,
        associates: nextAssociates,
      });
    } catch (err) {
      console.warn('Error loading dynamic site data:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const updateLocalSettings = (newSettings: SiteSettings) => {
    setSettings(newSettings);
    const existing = readCachedSiteData();
    writeCachedSiteData({
      settings: newSettings,
      services: existing?.services,
      projects: existing?.projects,
      testimonials: existing?.testimonials,
      associates: existing?.associates,
    });
  };

  return (
    <SiteContext.Provider
      value={{
        settings,
        services,
        projects,
        testimonials,
        associates,
        loading,
        refreshData: loadAll,
        updateLocalSettings,
      }}
    >
      {children}
    </SiteContext.Provider>
  );
};

export const useSite = () => {
  const context = useContext(SiteContext);
  if (!context) {
    throw new Error('useSite must be used within a SiteProvider');
  }
  return context;
};
