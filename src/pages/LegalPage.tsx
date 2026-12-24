import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Mail, MapPin, Phone, ShieldCheck, ArrowLeft } from 'lucide-react';

interface LegalPageProps {
  type: 'privacy' | 'terms' | 'deletion';
}

export const LegalPage: React.FC<LegalPageProps> = ({ type }) => {
  const meta = {
    privacy: {
      title: 'Privacy Policy | Aadvik Solutions',
      eyebrow: 'Legal & Meta Compliance',
      heading: 'Privacy Policy',
      updated: 'Effective Date: December 24, 2026',
    },
    terms: {
      title: 'Terms of Service | Aadvik Solutions',
      eyebrow: 'Legal & Platform Terms',
      heading: 'Terms of Service',
      updated: 'Effective Date: December 24, 2026',
    },
    deletion: {
      title: 'User Data Deletion Instructions | Aadvik Solutions',
      eyebrow: 'Meta App Review & Privacy',
      heading: 'User Data Deletion Instructions',
      updated: 'Last Updated: December 24, 2026',
    },
  }[type];

  useEffect(() => {
    document.title = meta.title;
    window.scrollTo(0, 0);
  }, [meta.title]);

  return (
    <div className="pt-32 pb-24 bg-[#FAFAFA] min-h-screen">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <Link
          to="/"
          className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-600 hover:text-[#EA580C] mb-8 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Home</span>
        </Link>

        <div className="bg-white rounded-3xl border border-slate-200/90 shadow-sm p-8 sm:p-12 space-y-8">
          <div className="border-b border-slate-200 pb-6">
            <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-[#EA580C] mb-3">
              <ShieldCheck className="w-4 h-4" />
              <span>{meta.eyebrow}</span>
            </div>
            <h1 className="text-3xl sm:text-4xl font-extrabold font-display text-slate-900 tracking-tight">
              {meta.heading}
            </h1>
            <p className="text-xs text-slate-500 mt-2">{meta.updated}</p>
          </div>

          {type === 'privacy' && (
            <div className="space-y-6 text-sm text-slate-700 leading-relaxed">
              <section className="space-y-2">
                <h2 className="text-lg font-bold text-slate-900">1. Overview</h2>
                <p>
                  Aadvik Solutions (&ldquo;we&rdquo;, &ldquo;our&rdquo;, &ldquo;us&rdquo;) operates{' '}
                  <strong>www.aadvik.solutions</strong>, our Business Consulting platform, Get Your Website builder,
                  and <strong>Aadvik Automate</strong> (our Official Meta WhatsApp Business Cloud API automation platform).
                  We respect your privacy and handle business and customer data transparently.
                </p>
              </section>

              <section className="space-y-2">
                <h2 className="text-lg font-bold text-slate-900">2. Information We Collect</h2>
                <ul className="list-disc pl-5 space-y-1.5">
                  <li>Contact details you submit (name, business name, email, phone/WhatsApp number).</li>
                  <li>Business profile and self-reported assessment answers submitted inside our Business Health Check.</li>
                  <li>WhatsApp messages, phone numbers, delivery statuses, and opt-in/opt-out preferences processed via the Official Meta WhatsApp Business Platform / Cloud API (including our official business number <strong>+91 75662 45566</strong>).</li>
                  <li>Account credentials and authentication metadata for registered platform users.</li>
                </ul>
              </section>

              <section className="space-y-2">
                <h2 className="text-lg font-bold text-slate-900">3. How We Use Information</h2>
                <ul className="list-disc pl-5 space-y-1.5">
                  <li>To respond to customer enquiries, automate requested workflows, and provide support on WhatsApp.</li>
                  <li>To deliver Business Health reports, consulting services, and website builder functionality.</li>
                  <li>To connect client-owned WhatsApp Business Accounts (WABA) securely via Meta Embedded Signup when authorized by the client.</li>
                  <li>To prevent spam, abuse, and enforce Meta WhatsApp Business messaging policies.</li>
                </ul>
                <p>
                  We do <strong>not</strong> sell your personal data, and we never collect or store personal Meta/Facebook passwords.
                </p>
              </section>

              <section className="space-y-2">
                <h2 className="text-lg font-bold text-slate-900">4. WhatsApp Opt-In, Opt-Out &amp; Retention</h2>
                <p>
                  End users may opt out of automated promotional WhatsApp messages at any time by replying{' '}
                  <strong>STOP</strong>. Data is retained only as long as required to provide the requested service or
                  comply with applicable legal obligations, and may be deleted upon request via our{' '}
                  <Link to="/data-deletion" className="text-[#EA580C] font-semibold underline">
                    Data Deletion Instructions
                  </Link>
                  .
                </p>
              </section>

              <section className="space-y-2">
                <h2 className="text-lg font-bold text-slate-900">5. Security &amp; Third-Party Processors</h2>
                <p>
                  API requests use HTTPS encryption and HMAC webhook signature validation (<code>X-Hub-Signature-256</code>).
                  We rely on authorized infrastructure providers such as Meta Platforms (WhatsApp Cloud API), Google (Gemini AI
                  for conversational replies when enabled), Supabase (database/auth), and Vercel (hosting).
                </p>
              </section>
            </div>
          )}

          {type === 'terms' && (
            <div className="space-y-6 text-sm text-slate-700 leading-relaxed">
              <section className="space-y-2">
                <h2 className="text-lg font-bold text-slate-900">1. Acceptance of Terms</h2>
                <p>
                  By accessing <strong>www.aadvik.solutions</strong> or using Aadvik Automate, Business Consulting,
                  or Get Your Website services, you agree to these Terms of Service and applicable laws in India.
                </p>
              </section>

              <section className="space-y-2">
                <h2 className="text-lg font-bold text-slate-900">2. Official WhatsApp Business Platform Compliance</h2>
                <ul className="list-disc pl-5 space-y-1.5">
                  <li>Clients retain ownership of their WhatsApp Business Account (WABA) and phone number.</li>
                  <li>All messaging must comply with Meta&apos;s WhatsApp Business Messaging Policy and Commerce Policy.</li>
                  <li>Clients must obtain clear recipient opt-in before sending business-initiated template messages and must honor opt-out requests (such as <strong>STOP</strong>).</li>
                  <li>Spam, unlawful content, or unauthorized bulk messaging results in immediate suspension.</li>
                </ul>
              </section>

              <section className="space-y-2">
                <h2 className="text-lg font-bold text-slate-900">3. Third-Party Charges &amp; Availability</h2>
                <p>
                  Meta WhatsApp conversation/template fees are separate from Aadvik Solutions platform or implementation charges
                  unless explicitly specified in a written agreement. Service availability depends on Meta Platform uptime and
                  valid account verification.
                </p>
              </section>

              <section className="space-y-2">
                <h2 className="text-lg font-bold text-slate-900">4. Assessments &amp; AI Assistance</h2>
                <p>
                  Business Health Check scores are self-reported diagnostic assessments, not audited financial certifications.
                  AI-assisted responses are provided for general guidance and support.
                </p>
              </section>
            </div>
          )}

          {type === 'deletion' && (
            <div className="space-y-6 text-sm text-slate-700 leading-relaxed">
              <section className="space-y-2">
                <h2 className="text-lg font-bold text-slate-900">How to Request Deletion of Your Data</h2>
                <p>
                  If you interacted with Aadvik Solutions via our website, Aadvik Automate, or our official WhatsApp Business
                  number (<strong>+91 75662 45566</strong>) and want your data deleted, you can submit a request using any
                  of the methods below:
                </p>
                <ol className="list-decimal pl-5 space-y-2">
                  <li>
                    <strong>Email Request:</strong> Send an email to{' '}
                    <a
                      href="mailto:aadviksolutionsraipur@gmail.com?subject=Data%20Deletion%20Request"
                      className="text-[#EA580C] font-semibold underline"
                    >
                      aadviksolutionsraipur@gmail.com
                    </a>{' '}
                    with the subject <strong>&ldquo;Data Deletion Request&rdquo;</strong> and include the email address or
                    WhatsApp phone number associated with your record.
                  </li>
                  <li>
                    <strong>WhatsApp Opt-Out / Request:</strong> Message <strong>STOP</strong> (to stop automated messages)
                    or <strong>DELETE MY DATA</strong> to <strong>+91 75662 45566</strong> from the registered number.
                  </li>
                  <li>
                    <strong>Revoke Meta App Access:</strong> If you connected a Meta / WhatsApp Business Account via Embedded
                    Signup, you can also revoke permissions anytime from your Meta Business Settings &rarr; Integrations /
                    Connected Apps.
                  </li>
                </ol>
              </section>

              <section className="space-y-2">
                <h2 className="text-lg font-bold text-slate-900">Processing Timeline</h2>
                <p>
                  After verifying identity/ownership, we permanently delete personal contact records, conversation logs,
                  and stored access tokens within <strong>7 business days</strong> (excluding records legally required to be
                  retained for tax/billing compliance).
                </p>
              </section>
            </div>
          )}

          {/* Official Contact Footer Box */}
          <div className="pt-6 border-t border-slate-200 grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs text-slate-700">
            <div className="flex items-start gap-2.5">
              <Mail className="w-4 h-4 text-[#FF6B00] shrink-0 mt-0.5" />
              <div>
                <div className="font-bold text-slate-900">Email</div>
                <a href="mailto:aadviksolutionsraipur@gmail.com" className="hover:text-[#EA580C]">
                  aadviksolutionsraipur@gmail.com
                </a>
              </div>
            </div>
            <div className="flex items-start gap-2.5">
              <Phone className="w-4 h-4 text-[#FF6B00] shrink-0 mt-0.5" />
              <div>
                <div className="font-bold text-slate-900">WhatsApp Business</div>
                <span>+91 75662 45566</span>
              </div>
            </div>
            <div className="flex items-start gap-2.5">
              <MapPin className="w-4 h-4 text-[#FF6B00] shrink-0 mt-0.5" />
              <div>
                <div className="font-bold text-slate-900">Address</div>
                <span>Professor Colony, Patel Para, Raipur, CG</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
