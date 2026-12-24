/**
 * Lightweight GA4 / GTM conversion tracking helper for GTM-K9WF52F6.
 * Pushes structured events to window.dataLayer without breaking SSR or ad-blockers.
 */

declare global {
  interface Window {
    dataLayer?: Record<string, unknown>[];
  }
}

export type AadvikEventName =
  | 'contact_form_submit'
  | 'whatsapp_click'
  | 'product_signup'
  | 'pricing_cta_click'
  | 'demo_request'
  | 'assessment_start'
  | 'assessment_complete';

export function trackEvent(
  eventName: AadvikEventName,
  params: Record<string, unknown> = {}
) {
  try {
    window.dataLayer = window.dataLayer || [];
    window.dataLayer.push({
      event: eventName,
      page_path: window.location.pathname,
      ...params,
    });
  } catch {
    // Non-blocking analytics
  }
}

export function trackWhatsAppClick(source: string) {
  trackEvent('whatsapp_click', { source });
}

export function trackContactSubmit(service: string) {
  trackEvent('contact_form_submit', { service });
}

export function trackProductSignup(product: string) {
  trackEvent('product_signup', { product });
}

export function trackPricingClick(planName: string, product: string) {
  trackEvent('pricing_cta_click', { plan_name: planName, product });
}

export function trackDemoRequest(product: string) {
  trackEvent('demo_request', { product });
}
