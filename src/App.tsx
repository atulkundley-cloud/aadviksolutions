import React, { useEffect, lazy, Suspense } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { SiteProvider } from './context/SiteContext';
import { AuthProvider } from './context/AuthContext';
import { BgiAuthProvider } from './context/BgiAuthContext';
import { Navbar } from './components/layout/Navbar';
import { Footer } from './components/layout/Footer';
import { RouteSeoManager } from './components/seo/RouteSeoManager';
import { SmoothScroll } from './components/ui/SmoothScroll';
import {
  CylinderScrollProgress,
  CinematicPageReveal,
} from './components/home/CylinderRollerSection';
import { getTenantSubdomainFromHost } from './lib/wbTemplates';

// Eager Homepage so initial landing paints immediately
import { HomePage } from './pages/HomePage';
import { MaintenancePage } from './components/MaintenancePage';

const MAINTENANCE_MODE = import.meta.env.VITE_MAINTENANCE_MODE === 'true';

// Lazy-loaded Public Pages (keeps homepage bundle tiny & fast)
const AboutPage = lazy(() => import('./pages/AboutPage').then((m) => ({ default: m.AboutPage })));
const ServicesPage = lazy(() => import('./pages/ServicesPage').then((m) => ({ default: m.ServicesPage })));
const ServiceDetailPage = lazy(() => import('./pages/ServiceDetailPage').then((m) => ({ default: m.ServiceDetailPage })));
const WhatsAppDemoPage = lazy(() => import('./pages/WhatsAppDemoPage').then((m) => ({ default: m.WhatsAppDemoPage })));
const PortfolioPage = lazy(() => import('./pages/PortfolioPage').then((m) => ({ default: m.PortfolioPage })));
const ProjectDetailPage = lazy(() => import('./pages/ProjectDetailPage').then((m) => ({ default: m.ProjectDetailPage })));
const BlogPage = lazy(() => import('./pages/BlogPage').then((m) => ({ default: m.BlogPage })));
const BlogPostPage = lazy(() => import('./pages/BlogPostPage').then((m) => ({ default: m.BlogPostPage })));
const FaqPage = lazy(() => import('./pages/FaqPage').then((m) => ({ default: m.FaqPage })));
const ContactPage = lazy(() => import('./pages/ContactPage').then((m) => ({ default: m.ContactPage })));
const LegalPage = lazy(() => import('./pages/LegalPage').then((m) => ({ default: m.LegalPage })));
const NotFoundPage = lazy(() => import('./pages/NotFoundPage').then((m) => ({ default: m.NotFoundPage })));

// Lazy-loaded Admin Pages (never downloaded by public visitors)
const AdminLayout = lazy(() => import('./pages/admin/AdminLayout').then((m) => ({ default: m.AdminLayout })));
const AdminLoginPage = lazy(() => import('./pages/admin/AdminLoginPage').then((m) => ({ default: m.AdminLoginPage })));
const AdminDashboard = lazy(() => import('./pages/admin/AdminDashboard').then((m) => ({ default: m.AdminDashboard })));
const AdminSettings = lazy(() => import('./pages/admin/AdminSettings').then((m) => ({ default: m.AdminSettings })));
const AdminServices = lazy(() => import('./pages/admin/AdminServices').then((m) => ({ default: m.AdminServices })));
const AdminProjects = lazy(() => import('./pages/admin/AdminProjects').then((m) => ({ default: m.AdminProjects })));
const AdminAssociates = lazy(() => import('./pages/admin/AdminAssociates').then((m) => ({ default: m.AdminAssociates })));
const AdminTestimonials = lazy(() => import('./pages/admin/AdminTestimonials').then((m) => ({ default: m.AdminTestimonials })));
const AdminEnquiries = lazy(() => import('./pages/admin/AdminEnquiries').then((m) => ({ default: m.AdminEnquiries })));
const AdminOwnWhatsAppPage = lazy(() => import('./pages/admin/AdminOwnWhatsAppPage').then((m) => ({ default: m.AdminOwnWhatsAppPage })));
const AdminGoogleReviewsPage = lazy(() => import('./pages/admin/AdminGoogleReviewsPage').then((m) => ({ default: m.AdminGoogleReviewsPage })));
const AdminSeoPage = lazy(() => import('./pages/admin/AdminSeoPage').then((m) => ({ default: m.AdminSeoPage })));
const WhatsAppStandaloneApp = lazy(() => import('./pages/admin/WhatsAppStandaloneApp').then((m) => ({ default: m.WhatsAppStandaloneApp })));
const AadvikAiAdminPage = lazy(() => import('./pages/admin/AadvikAiAdminPage').then((m) => ({ default: m.AadvikAiAdminPage })));

// Lazy-loaded Restaurant ERP (heavy — never loaded on main site!)
const SpiceStarApp = lazy(() => import('./pages/restaurant/SpiceStarApp').then((m) => ({ default: m.SpiceStarApp })));

// Lazy-loaded Business Consulting & Growth Intelligence Module
const BusinessConsultingPage = lazy(() => import('./pages/bgi/BusinessConsultingPage').then((m) => ({ default: m.BusinessConsultingPage })));
const ProductsPage = lazy(() => import('./pages/bgi/ProductsPage').then((m) => ({ default: m.ProductsPage })));
const BgiAuthPage = lazy(() => import('./pages/bgi/BgiAuthPage').then((m) => ({ default: m.BgiAuthPage })));
const AssessmentPage = lazy(() => import('./pages/bgi/AssessmentPage').then((m) => ({ default: m.AssessmentPage })));
const ReportPage = lazy(() => import('./pages/bgi/ReportPage').then((m) => ({ default: m.ReportPage })));
const CheckoutPage = lazy(() => import('./pages/bgi/CheckoutPage').then((m) => ({ default: m.CheckoutPage })));
const CustomerDashboardPage = lazy(() => import('./pages/bgi/CustomerDashboardPage').then((m) => ({ default: m.CustomerDashboardPage })));
const ConsultantDashboardPage = lazy(() => import('./pages/bgi/ConsultantDashboardPage').then((m) => ({ default: m.ConsultantDashboardPage })));
const BgiAdminPage = lazy(() => import('./pages/bgi/BgiAdminPage').then((m) => ({ default: m.BgiAdminPage })));

// Lazy-loaded Aadvik Automate Self-Service WhatsApp SaaS Platform
const AadvikAutomatePage = lazy(() => import('./pages/automate/AadvikAutomatePage').then((m) => ({ default: m.AadvikAutomatePage })));
const AutomateOnboardingPage = lazy(() => import('./pages/automate/AutomateOnboardingPage').then((m) => ({ default: m.AutomateOnboardingPage })));
const AutomateDashboardPage = lazy(() => import('./pages/automate/AutomateDashboardPage').then((m) => ({ default: m.AutomateDashboardPage })));
const AutomateAdminPage = lazy(() => import('./pages/automate/AutomateAdminPage').then((m) => ({ default: m.AutomateAdminPage })));

// Lazy-loaded Get Your Website Multi-Tenant Builder
const GetYourWebsitePage = lazy(() => import('./pages/wb/GetYourWebsitePage').then((m) => ({ default: m.GetYourWebsitePage })));
const WebsiteBuilderWizard = lazy(() => import('./pages/wb/WebsiteBuilderWizard').then((m) => ({ default: m.WebsiteBuilderWizard })));
const MyAccountPage = lazy(() => import('./pages/wb/MyAccountPage').then((m) => ({ default: m.MyAccountPage })));
const PublishedSitePage = lazy(() => import('./pages/wb/PublishedSitePage').then((m) => ({ default: m.PublishedSitePage })));
const WebsiteAdminPage = lazy(() => import('./pages/wb/WebsiteAdminPage').then((m) => ({ default: m.WebsiteAdminPage })));

const AadvikAiWidget = lazy(() => import('./components/ai/AadvikAiWidget'));

const PageLoader: React.FC = () => (
  <div className="min-h-[60vh] flex items-center justify-center bg-[#FAFAFA]">
    <div className="w-8 h-8 border-2 border-[#FF6B00] border-t-transparent rounded-full animate-spin" />
  </div>
);

const ScrollToTop: React.FC = () => {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
  }, [pathname]);
  return null;
};

const PublicLayout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { pathname } = useLocation();
  return (
    <div className="flex flex-col min-h-screen bg-[#FAFAFA] text-slate-900 overflow-x-clip">
      <SmoothScroll />
      <CylinderScrollProgress />
      <Navbar />
      <main className="flex-1">
        <Suspense fallback={<PageLoader />}>
          <CinematicPageReveal routeKey={pathname}>{children}</CinematicPageReveal>
        </Suspense>
      </main>
      <Footer />
      <Suspense fallback={null}>
        <AadvikAiWidget />
      </Suspense>
    </div>
  );
};

export const App: React.FC = () => {
  // Application-level wildcard subdomain tenant resolution (businessname.aadvik.solutions)
  const tenantSubdomain = getTenantSubdomainFromHost(window.location.hostname);
  if (tenantSubdomain) {
    return (
      <Router>
        <Suspense fallback={<PageLoader />}>
          <PublishedSitePage forcedSubdomain={tenantSubdomain} />
        </Suspense>
      </Router>
    );
  }

  // Toggleable Maintenance Mode via VITE_MAINTENANCE_MODE=true (keeps /admin accessible)
  if (MAINTENANCE_MODE && !window.location.pathname.startsWith('/admin')) {
    return <MaintenancePage />;
  }

  return (
    <AuthProvider>
      <BgiAuthProvider>
        <SiteProvider>
          <Router>
            <RouteSeoManager />
            <ScrollToTop />
            <Suspense fallback={<PageLoader />}>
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
                <Route path="/faq" element={<PublicLayout><FaqPage /></PublicLayout>} />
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
                <Route path="/spicestar" element={<SpiceStarApp />} />
                <Route path="/spicestar/*" element={<SpiceStarApp />} />

                {/* Single Unified Super Admin Login */}
                <Route path="/admin/login" element={<AdminLoginPage />} />

                {/* Single Unified Super Admin Console */}
                <Route path="/admin" element={<AdminLayout />}>
                  <Route index element={<AdminDashboard />} />
                  <Route path="settings" element={<AdminSettings />} />
                  <Route path="seo" element={<AdminSeoPage />} />
                  <Route path="services" element={<AdminServices />} />
                  <Route path="projects" element={<AdminProjects />} />
                  <Route path="associates" element={<AdminAssociates />} />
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
            </Suspense>
          </Router>
        </SiteProvider>
      </BgiAuthProvider>
    </AuthProvider>
  );
};

export default App;
