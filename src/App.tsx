import React, { useEffect, lazy, Suspense } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { SiteProvider } from './context/SiteContext';
import { AuthProvider } from './context/AuthContext';
import { BgiAuthProvider } from './context/BgiAuthContext';
import { Navbar } from './components/layout/Navbar';
import { Footer } from './components/layout/Footer';
import { RouteSeoManager } from './components/seo/RouteSeoManager';

// Existing Public Pages (Preserved)
import { HomePage } from './pages/HomePage';
import { AboutPage } from './pages/AboutPage';
import { ServicesPage } from './pages/ServicesPage';
import { ServiceDetailPage } from './pages/ServiceDetailPage';
import { WhatsAppDemoPage } from './pages/WhatsAppDemoPage';
import { PortfolioPage } from './pages/PortfolioPage';
import { ProjectDetailPage } from './pages/ProjectDetailPage';
import { BlogPage } from './pages/BlogPage';
import { BlogPostPage } from './pages/BlogPostPage';
import { ContactPage } from './pages/ContactPage';
import { LegalPage } from './pages/LegalPage';
import { NotFoundPage } from './pages/NotFoundPage';

// Existing Admin Pages (Preserved)
import { AdminLayout } from './pages/admin/AdminLayout';
import { AdminLoginPage } from './pages/admin/AdminLoginPage';
import { AdminDashboard } from './pages/admin/AdminDashboard';
import { AdminSettings } from './pages/admin/AdminSettings';
import { AdminServices } from './pages/admin/AdminServices';
import { AdminProjects } from './pages/admin/AdminProjects';
import { AdminTestimonials } from './pages/admin/AdminTestimonials';
import { AdminEnquiries } from './pages/admin/AdminEnquiries';
import { AdminOwnWhatsAppPage } from './pages/admin/AdminOwnWhatsAppPage';
import { AdminGoogleReviewsPage } from './pages/admin/AdminGoogleReviewsPage';
import { WhatsAppStandaloneApp } from './pages/admin/WhatsAppStandaloneApp';
import { SpiceStarApp } from './pages/restaurant/SpiceStarApp';

// New Business Consulting & Growth Intelligence Module
import { BusinessConsultingPage } from './pages/bgi/BusinessConsultingPage';
import { ProductsPage } from './pages/bgi/ProductsPage';
import { BgiAuthPage } from './pages/bgi/BgiAuthPage';
import { AssessmentPage } from './pages/bgi/AssessmentPage';
import { ReportPage } from './pages/bgi/ReportPage';
import { CheckoutPage } from './pages/bgi/CheckoutPage';
import { CustomerDashboardPage } from './pages/bgi/CustomerDashboardPage';
import { ConsultantDashboardPage } from './pages/bgi/ConsultantDashboardPage';
import { BgiAdminPage } from './pages/bgi/BgiAdminPage';

// Aadvik Automate Self-Service WhatsApp SaaS Platform
import { AadvikAutomatePage } from './pages/automate/AadvikAutomatePage';
import { AutomateOnboardingPage } from './pages/automate/AutomateOnboardingPage';
import { AutomateDashboardPage } from './pages/automate/AutomateDashboardPage';
import { AutomateAdminPage } from './pages/automate/AutomateAdminPage';

// Get Your Website Multi-Tenant Builder
import { GetYourWebsitePage } from './pages/wb/GetYourWebsitePage';
import { WebsiteBuilderWizard } from './pages/wb/WebsiteBuilderWizard';
import { MyAccountPage } from './pages/wb/MyAccountPage';
import { PublishedSitePage } from './pages/wb/PublishedSitePage';
import { WebsiteAdminPage } from './pages/wb/WebsiteAdminPage';
import { getTenantSubdomainFromHost } from './lib/wbTemplates';
import { AadvikAiAdminPage } from './pages/admin/AadvikAiAdminPage';

const AadvikAiWidget = lazy(() => import('./components/ai/AadvikAiWidget'));

const ScrollToTop: React.FC = () => {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
  }, [pathname]);
  return null;
};

const PublicLayout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  return (
    <div className="flex flex-col min-h-screen bg-[#FAFAFA] text-slate-900">
      <Navbar />
      <main className="flex-1">{children}</main>
      <Footer />
      <Suspense fallback={null}>
        <AadvikAiWidget />
      </Suspense>
    </div>
  );
};

export const App: React.FC = () => {
  // Application-level wildcard subdomain tenant resolution (businessname.aadvik.solutions)
  // Never exposes dashboard or admin routes on customer subdomains.
  const tenantSubdomain = getTenantSubdomainFromHost(window.location.hostname);
  if (tenantSubdomain) {
    return (
      <Router>
        <PublishedSitePage forcedSubdomain={tenantSubdomain} />
      </Router>
    );
  }

  return (
    <AuthProvider>
      <BgiAuthProvider>
        <SiteProvider>
          <Router>
            <RouteSeoManager />
            <ScrollToTop />
            <Routes>
              {/* Existing Public Routes */}
              <Route path="/" element={<PublicLayout><HomePage /></PublicLayout>} />
              <Route path="/about" element={<PublicLayout><AboutPage /></PublicLayout>} />
              <Route path="/services" element={<PublicLayout><ServicesPage /></PublicLayout>} />
              <Route path="/services/whatsapp-automation" element={<PublicLayout><AadvikAutomatePage /></PublicLayout>} />
              <Route path="/services/whatsapp-automation/demo" element={<PublicLayout><WhatsAppDemoPage /></PublicLayout>} />
              <Route path="/services/:slug" element={<PublicLayout><ServiceDetailPage /></PublicLayout>} />
              <Route path="/whatsapp-automation" element={<PublicLayout><AadvikAutomatePage /></PublicLayout>} />
              <Route path="/whatsapp-api-automation" element={<PublicLayout><AadvikAutomatePage /></PublicLayout>} />

              {/* Aadvik Automate Self-Service SaaS Routes */}
              <Route path="/aadvik-automate" element={<PublicLayout><AadvikAutomatePage /></PublicLayout>} />
              <Route path="/aadvik-automate/onboarding" element={<PublicLayout><AutomateOnboardingPage /></PublicLayout>} />
              <Route path="/aadvik-automate/dashboard" element={<PublicLayout><AutomateDashboardPage /></PublicLayout>} />
              <Route path="/aadvik-automate/admin" element={<Navigate to="/admin/automation" replace />} />

              {/* Get Your Website Multi-Tenant Builder Routes */}
              <Route path="/get-your-website" element={<PublicLayout><GetYourWebsitePage /></PublicLayout>} />
              <Route path="/get-your-website/builder" element={<PublicLayout><WebsiteBuilderWizard /></PublicLayout>} />
              <Route path="/get-your-website/admin" element={<Navigate to="/admin/website-builder" replace />} />
              <Route path="/my-account" element={<PublicLayout><MyAccountPage /></PublicLayout>} />
              <Route path="/site/:subdomain" element={<PublishedSitePage />} />
              <Route path="/aadvik-ai/admin" element={<Navigate to="/admin/ai" replace />} />
              <Route path="/portfolio" element={<PublicLayout><PortfolioPage /></PublicLayout>} />
              <Route path="/portfolio/:slug" element={<PublicLayout><ProjectDetailPage /></PublicLayout>} />
              <Route path="/blog" element={<PublicLayout><BlogPage /></PublicLayout>} />
              <Route path="/blog/:slug" element={<PublicLayout><BlogPostPage /></PublicLayout>} />
              <Route path="/contact" element={<PublicLayout><ContactPage /></PublicLayout>} />
              <Route path="/privacy-policy" element={<PublicLayout><LegalPage type="privacy" /></PublicLayout>} />
              <Route path="/terms-of-service" element={<PublicLayout><LegalPage type="terms" /></PublicLayout>} />
              <Route path="/data-deletion" element={<PublicLayout><LegalPage type="deletion" /></PublicLayout>} />

              {/* Business Consulting & Growth Intelligence Routes */}
              <Route path="/business-consulting" element={<PublicLayout><BusinessConsultingPage /></PublicLayout>} />
              <Route path="/business-consulting/products" element={<PublicLayout><ProductsPage /></PublicLayout>} />
              <Route path="/business-consulting/login" element={<PublicLayout><BgiAuthPage mode="login" /></PublicLayout>} />
              <Route path="/business-consulting/register" element={<PublicLayout><BgiAuthPage mode="register" /></PublicLayout>} />
              <Route path="/business-consulting/assessment" element={<PublicLayout><AssessmentPage /></PublicLayout>} />
              <Route path="/business-consulting/reports/:id" element={<PublicLayout><ReportPage /></PublicLayout>} />
              <Route path="/business-consulting/checkout" element={<PublicLayout><CheckoutPage /></PublicLayout>} />
              <Route path="/dashboard" element={<PublicLayout><CustomerDashboardPage /></PublicLayout>} />
              <Route path="/consultant" element={<PublicLayout><ConsultantDashboardPage /></PublicLayout>} />
              <Route path="/bgi-admin" element={<Navigate to="/admin/consulting" replace />} />

              {/* Standalone Installable Mobile App (ONLY WhatsApp Live Inbox) */}
              <Route path="/whatsapp-app" element={<WhatsAppStandaloneApp />} />

              {/* Private Spice Star Family Dhaba Restaurant ERP (hidden from public site & robots.txt) */}
              <Route path="/restaurant" element={<SpiceStarApp />} />
              <Route path="/restaurant/*" element={<SpiceStarApp />} />

              {/* Single Unified Super Admin Login */}
              <Route path="/admin/login" element={<AdminLoginPage />} />

              {/* Single Unified Super Admin Console (All Site, Automation, WhatsApp, AI & Platform Controls) */}
              <Route path="/admin" element={<AdminLayout />}>
                <Route index element={<AdminDashboard />} />
                <Route path="settings" element={<AdminSettings />} />
                <Route path="services" element={<AdminServices />} />
                <Route path="projects" element={<AdminProjects />} />
                <Route path="testimonials" element={<AdminTestimonials />} />
                <Route path="google-reviews" element={<AdminGoogleReviewsPage />} />
                <Route path="enquiries" element={<AdminEnquiries />} />
                <Route path="whatsapp-live" element={<AdminOwnWhatsAppPage />} />
                <Route path="automation" element={<AutomateAdminPage />} />
                <Route path="ai" element={<AadvikAiAdminPage />} />
                <Route path="consulting" element={<BgiAdminPage />} />
                <Route path="website-builder" element={<WebsiteAdminPage />} />
              </Route>

              {/* 404 Catch-All */}
              <Route path="*" element={<PublicLayout><NotFoundPage /></PublicLayout>} />
            </Routes>
          </Router>
        </SiteProvider>
      </BgiAuthProvider>
    </AuthProvider>
  );
};

export default App;
