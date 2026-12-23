import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { SiteSettings, Service, Project, Testimonial } from '../types/database';
import { getSiteSettings, getServices, getProjects, getTestimonials } from '../lib/supabase';
import { INITIAL_SETTINGS, INITIAL_SERVICES, INITIAL_PROJECTS, INITIAL_TESTIMONIALS } from '../lib/initialData';

interface SiteContextType {
  settings: SiteSettings;
  services: Service[];
  projects: Project[];
  testimonials: Testimonial[];
  loading: boolean;
  refreshData: () => Promise<void>;
  updateLocalSettings: (settings: SiteSettings) => void;
}

const SiteContext = createContext<SiteContextType | undefined>(undefined);

export const SiteProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [settings, setSettings] = useState<SiteSettings>(INITIAL_SETTINGS);
  const [services, setServices] = useState<Service[]>(INITIAL_SERVICES);
  const [projects, setProjects] = useState<Project[]>(INITIAL_PROJECTS);
  const [testimonials, setTestimonials] = useState<Testimonial[]>(INITIAL_TESTIMONIALS);
  const [loading, setLoading] = useState<boolean>(true);

  const loadAll = useCallback(async () => {
    try {
      const [fetchedSettings, fetchedServices, fetchedProjects, fetchedTestimonials] = await Promise.all([
        getSiteSettings(),
        getServices(true),
        getProjects(true),
        getTestimonials(true),
      ]);

      if (fetchedSettings) setSettings(fetchedSettings);
      if (fetchedServices && fetchedServices.length > 0) setServices(fetchedServices);
      if (fetchedProjects && fetchedProjects.length > 0) setProjects(fetchedProjects);
      if (fetchedTestimonials && fetchedTestimonials.length > 0) setTestimonials(fetchedTestimonials);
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
  };

  return (
    <SiteContext.Provider
      value={{
        settings,
        services,
        projects,
        testimonials,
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
