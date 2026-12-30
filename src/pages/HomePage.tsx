import React, { useEffect } from 'react';
import { HeroSection } from '../components/home/HeroSection';
import { ServicesBento } from '../components/home/ServicesBento';
import { PortfolioPreview } from '../components/home/PortfolioPreview';
import { OurLegacySection } from '../components/home/OurLegacySection';
import { MethodologySection } from '../components/home/MethodologySection';
import { TestimonialsSection } from '../components/home/TestimonialsSection';
import { OurAssociatesSection } from '../components/home/OurAssociatesSection';
import { ContactCTA } from '../components/home/ContactCTA';
import { useSite } from '../context/SiteContext';

export const HomePage: React.FC = () => {
  const { settings } = useSite();

  useEffect(() => {
    document.title = settings.meta_title || 'Aadvik Solutions — Infinite solutions. One vision.';
  }, [settings.meta_title]);

  return (
    <div className="relative">
      <HeroSection />
      <ServicesBento />
      <PortfolioPreview />
      <OurLegacySection />
      <MethodologySection />
      <TestimonialsSection />
      <OurAssociatesSection />
      <ContactCTA />
    </div>
  );
};
