-- ==============================================================================
-- Aadvik Solutions - Production Seed Data
-- File: supabase/seed.sql
-- ==============================================================================

-- 1. SITE SETTINGS
INSERT INTO public.site_settings (
    id,
    company_name,
    tagline,
    hero_title,
    hero_subtitle,
    hero_description,
    primary_phone,
    secondary_phone,
    email,
    address,
    whatsapp_number,
    logo_url,
    instagram_url,
    facebook_url,
    youtube_url,
    linkedin_url,
    meta_title,
    meta_description,
    og_image_url
) VALUES (
    'global',
    'Aadvik Solutions',
    'Infinite solutions. One vision.',
    'Infinite solutions. One vision.',
    'Future of Growth',
    'Aadvik Solutions is a digital growth studio in Raipur, Chhattisgarh helping businesses scale with websites, official WhatsApp API automation, branding, performance marketing, and practical consulting.',
    '+91 75664 45566',
    '',
    'aadviksolutionsraipur@gmail.com',
    'Professor Colony, Patel Para, Raipur, CG',
    '917566445566',
    '/logo.png',
    'https://www.instagram.com/aadvik_solutions_raipur/',
    'https://facebook.com/aadviksolutions',
    'https://youtube.com/@aadviksolutions',
    'https://linkedin.com/company/aadviksolutions',
    'Aadvik Solutions — Infinite solutions. One vision.',
    'A premium advertising and branding studio in Raipur. Designing brands, running high-ROI campaigns and building experiences that dominate the market.',
    '/logo.png'
) ON CONFLICT (id) DO UPDATE SET
    company_name = EXCLUDED.company_name,
    tagline = EXCLUDED.tagline,
    hero_title = EXCLUDED.hero_title,
    hero_subtitle = EXCLUDED.hero_subtitle,
    hero_description = EXCLUDED.hero_description,
    primary_phone = EXCLUDED.primary_phone,
    email = EXCLUDED.email,
    address = EXCLUDED.address,
    whatsapp_number = EXCLUDED.whatsapp_number;

-- 2. CORE SERVICES (9 services)
INSERT INTO public.services (slug, title, short_description, full_description, icon, image_url, features, sort_order, published)
VALUES
(
    'whatsapp-api',
    'WhatsApp API',
    'Connect, automate, and grow with WhatsApp Business API.',
    'Transform how you communicate with your customers using the enterprise WhatsApp Business API. Deploy automated broadcast campaigns, conversational chatbots, customer onboarding workflows, and CRM synchronization for unprecedented open and conversion rates.',
    'MessageSquare',
    'https://images.unsplash.com/photo-1611746872915-64382b5c76da?q=80&w=1200&auto=format&fit=crop',
    ARRAY['Official Meta Green Tick Verification', 'Automated Customer Care Chatbots', 'Personalized Rich-Media Broadcasts', 'ERP & CRM Webhook Integrations', 'Multi-Agent Support Inbox'],
    1,
    true
),
(
    'brand-identity-strategy',
    'Brand Identity & Strategy',
    'We architect unforgettable visual systems and brand authority.',
    'A complete brand isn''t just a logo—it is a worldview. We sculpt comprehensive visual positioning, typographic harmonies, color science, packaging guidelines, and brand narratives that make your competitors irrelevant.',
    'Palette',
    'https://images.unsplash.com/photo-1600132806370-bf17e65e942f?q=80&w=1200&auto=format&fit=crop',
    ARRAY['Visual Identity & Brand Architecture', 'Comprehensive Brand Guidelines', 'Logo Systems & Vector Suites', 'Tone of Voice & Messaging Bible', 'Stationery & Packaging Design'],
    2,
    true
),
(
    'social-media',
    'Social Media',
    'Cult-building content, motion design, and high-engagement creators.',
    'Stop posting noise. We produce high-retention short-form videos, provocative carousels, algorithmic engagement loops, and community management that turns passive viewers into devout brand advocates.',
    'Share2',
    'https://images.unsplash.com/photo-1611162617213-7d7a39e9b1d7?q=80&w=1200&auto=format&fit=crop',
    ARRAY['Content Strategy & Calendar Design', 'High-Retention Video Editing & Reels', 'Interactive Community Management', 'Influencer Collaboration Networks', 'Monthly Metric & Growth Audits'],
    3,
    true
),
(
    'graphic-design',
    'Graphic Design',
    'High-end digital, corporate, and print marketing assets.',
    'Precision graphic design that arrests attention. From corporate presentations and marketing collateral to environmental banners, 3D mockups, and annual reports, we craft every pixel with razor-sharp intent.',
    'Layers',
    'https://images.unsplash.com/photo-1626785774573-4b799315345d?q=80&w=1200&auto=format&fit=crop',
    ARRAY['Marketing & Sales Decks', 'Brochures, Catalogues & Flyers', 'Digital Banners & Display Ads', 'Vector Illustrations & Infographics', 'Print-Ready High-Res Production Files'],
    4,
    true
),
(
    'performance-marketing',
    'Performance Marketing',
    'Data-driven, high-ROI lead generation and paid acquisition campaigns.',
    'Every rupee spent must earn its keep. We build full-funnel advertising architectures across Meta Ads, Google Search, YouTube, and retargeting systems engineered for maximum return on ad spend (ROAS).',
    'TrendingUp',
    'https://images.unsplash.com/photo-1460925895917-afdab827c52f?q=80&w=1200&auto=format&fit=crop',
    ARRAY['Meta Ads (Instagram & Facebook)', 'Google Ads (Search, Display & YouTube)', 'Conversion Rate Optimization (CRO)', 'Custom Tracking & Pixel Diagnostics', 'A/B Creative & Landing Page Testing'],
    5,
    true
),
(
    'website-design-development',
    'Website Design & Development',
    'Ultra-fast, high-converting next-gen digital platforms.',
    'Modern web experiences crafted with modern frontend technologies, headless architecture, lightning-fast Core Web Vitals, and responsive interfaces that establish instant credibility and effortlessly convert visitors.',
    'Code',
    'https://images.unsplash.com/photo-1547658719-da2b51169166?q=80&w=1200&auto=format&fit=crop',
    ARRAY['Custom Next.js & React Web Apps', 'Dynamic Content Management (Supabase/Headless)', 'Mobile-First Responsive Layouts', 'SEO & Core Web Vitals Optimization', 'Ultra-Secure Cloud Deployment'],
    6,
    true
),
(
    'event-management',
    'Event Management',
    'Flawless end-to-end execution of corporate events and grand expos.',
    'From massive corporate summits and product launches to high-profile cultural festivals and award nights, we handle stage architecture, light & sound engineering, celebrity coordination, and guest flow seamlessly.',
    'Calendar',
    'https://images.unsplash.com/photo-1540575467063-178a50c2df87?q=80&w=1200&auto=format&fit=crop',
    ARRAY['Corporate Conferences & Summits', 'Product Launches & Expos', 'Stage Fabrication & AV Tech', 'Artist & Emcee Management', 'Live Streaming & Media Coverage'],
    7,
    true
),
(
    'outdoor-advertising',
    'Outdoor Advertising',
    'Strategic high-visibility billboards, gantries, and transit placements.',
    'Dominate key urban thoroughfares, highway junctions, and high-traffic shopping districts with prime OOH (Out-of-Home) billboards, digital LED hoardings, and transit wraps designed for unmissable impact.',
    'Megaphone',
    'https://images.unsplash.com/photo-1542751371-adc38448a05e?q=80&w=1200&auto=format&fit=crop',
    ARRAY['Prime Billboards & Hoardings', 'Digital Outdoor LED Displays', 'Transit & Bus Wrap Advertising', 'Mall & Cinema Multiplex Branding', 'High-Footfall Geographic Mapping'],
    8,
    true
),
(
    'printing-solutions',
    'Printing Solutions',
    'State-of-the-art offset, digital, and large-format printing.',
    'Tangible brand experiences delivered on premium materials. We provide luxury business cards with UV spot effects, foil stamping, retail packaging boxes, large format banners, and custom corporate gift kits.',
    'Printer',
    'https://images.unsplash.com/photo-1563986768609-322da13575f3?q=80&w=1200&auto=format&fit=crop',
    ARRAY['Offset & Commercial Printing', 'Luxury Specialty Finishes (Foil/Spot UV)', 'Corrugated & Custom Product Packaging', 'Large Format Vinyl & Flex Prints', 'Corporate Stationery & Merchandising'],
    9,
    true
)
ON CONFLICT (slug) DO UPDATE SET
    title = EXCLUDED.title,
    short_description = EXCLUDED.short_description,
    full_description = EXCLUDED.full_description,
    icon = EXCLUDED.icon,
    image_url = EXCLUDED.image_url,
    features = EXCLUDED.features,
    sort_order = EXCLUDED.sort_order,
    published = EXCLUDED.published;

-- 3. PORTFOLIO & CASE STUDIES
INSERT INTO public.projects (slug, title, client, year, category, thumbnail_url, summary, challenge, solution, results, tags, gallery_urls, featured, sort_order, published)
VALUES
(
    'malhar-cafe-branding',
    'Malhar Café Identity',
    'Malhar Café',
    '2023',
    'branding',
    'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?q=80&w=1200&auto=format&fit=crop',
    'Comprehensive brand identity, environmental graphics, and packaging design for an artisanal café experience.',
    'Malhar Café required an iconic identity that stood out in a competitive urban food culture while reflecting warmth, rhythm, and culinary heritage.',
    'Designed a distinct typographic emblem, bespoke earthy palette, menu layouts, eco-friendly takeaway packaging, and in-store aesthetic guidelines.',
    'Immediate regional recognition, 40% surge in footfall within the launch quarter, and viral social media traction.',
    ARRAY['Brand Strategy', 'Logo Suite', 'Packaging Design', 'Environmental Visuals'],
    ARRAY['https://images.unsplash.com/photo-1554118811-1e0d58224f24?q=80&w=1000', 'https://images.unsplash.com/photo-1501339847302-ac426a4a7cbb?q=80&w=1000'],
    true,
    1,
    true
),
(
    'nayak-motors-digital',
    'Nayak Motors Digital Surge',
    'Nayak Motors',
    '2024',
    'digital',
    'https://images.unsplash.com/photo-1533558701576-23c65e0272fb?q=80&w=1200&auto=format&fit=crop',
    'High-conversion performance marketing, WhatsApp automation, and social media dominance for a multi-brand automotive showroom.',
    'The client faced rising customer acquisition costs and low lead-to-test-drive conversion via traditional advertising.',
    'Implemented targeted Meta Ads hyper-localized around test-drive radius, combined with automated WhatsApp appointment booking bots and interactive vehicle walkaround reels.',
    'Generated 480+ verified high-intent test drive bookings in 60 days with a 3.4x reduction in Cost Per Lead (CPL).',
    ARRAY['Performance Marketing', 'WhatsApp Automation', 'Video Production', 'Meta Ads'],
    ARRAY['https://images.unsplash.com/photo-1552519507-da3b142c6e3d?q=80&w=1000'],
    true,
    2,
    true
),
(
    'silver-springs-web',
    'Silver Springs Luxury Portal',
    'Silver Springs Real Estate',
    '2024',
    'web',
    'https://images.unsplash.com/photo-1460925895917-afdab827c52f?q=80&w=1200&auto=format&fit=crop',
    'An interactive, ultra-luxury residential portal with dynamic 3D site walkthroughs, interactive unit selectors, and instant VIP consultation booking.',
    'A premier real estate enclave required a world-class digital experience matching the architectural caliber of their luxury villas.',
    'Engineered an ultra-fast headless web platform with bespoke floorplan visualizers, interactive location maps, and WhatsApp CRM integration.',
    'Over 18,000 unique organic visitors in the first 90 days, with 85% of Phase-1 luxury villas booked within 4 months.',
    ARRAY['Web Architecture', 'UI/UX Design', '3D Walkthrough Integration', 'SEO Optimization'],
    ARRAY['https://images.unsplash.com/photo-1600585154340-be6161a56a0c?q=80&w=1000'],
    true,
    3,
    true
),
(
    'chhattisgarh-fest-event',
    'Chhattisgarh Fest Mega Event',
    'State Tourism & Culture Board',
    '2024',
    'event',
    'https://images.unsplash.com/photo-1540575467063-178a50c2df87?q=80&w=1200&auto=format&fit=crop',
    'Complete end-to-end stage design, audiovisual orchestration, live broadcast, and outdoor media campaign for a 3-day cultural extravaganza.',
    'Managing massive footfalls (50,000+ daily), multi-stage schedules, VIP protocol security, and coordinated state-wide media broadcasting.',
    'Executed custom mega-truss stage structures, synchronization of 4K LED backdrops, real-time drone livestreams, and extensive citywide hoarding campaigns.',
    'Record-breaking 160,000+ attendees over 3 days, seamless zero-incident security management, and extensive state-wide press acclaim.',
    ARRAY['Stage Production', 'OOH Billboards', 'Live Broadcasting', 'Crowd Engineering'],
    ARRAY['https://images.unsplash.com/photo-1514525253161-7a46d19cd819?q=80&w=1000'],
    true,
    4,
    true
)
ON CONFLICT (slug) DO UPDATE SET
    title = EXCLUDED.title,
    client = EXCLUDED.client,
    summary = EXCLUDED.summary,
    challenge = EXCLUDED.challenge,
    solution = EXCLUDED.solution,
    results = EXCLUDED.results,
    tags = EXCLUDED.tags,
    gallery_urls = EXCLUDED.gallery_urls,
    featured = EXCLUDED.featured,
    sort_order = EXCLUDED.sort_order;

-- 4. VERIFIED TESTIMONIALS (Realistic client partners)
INSERT INTO public.testimonials (client_name, company, role, content, rating, avatar_url, project_name, is_verified, sort_order, published)
VALUES
(
    'Rajat Agrawal',
    'Malhar Hospitality Group',
    'Managing Director',
    'Aadvik Solutions transformed Malhar Café from a local eatery into an iconic lifestyle brand. Their sense of aesthetics, typography, and customer emotion is unmatched in Central India.',
    5,
    'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?q=80&w=200&auto=format&fit=crop',
    'Malhar Café Identity',
    true,
    1,
    true
),
(
    'Vikas Nayak',
    'Nayak Motors',
    'Operations Head',
    'The performance marketing and WhatsApp API automation designed by Aadvik delivered direct, measurable showroom visits. No fluff, just pure ROI and relentless execution.',
    5,
    'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?q=80&w=200&auto=format&fit=crop',
    'Nayak Motors Digital Surge',
    true,
    2,
    true
),
(
    'Sneha Sharma',
    'Silver Springs Enclave',
    'VP Marketing',
    'Our luxury residential project needed a website that resonated with ultra-high-net-worth buyers. Aadvik delivered a website that set a new benchmark for real estate presentation in the state.',
    5,
    'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?q=80&w=200&auto=format&fit=crop',
    'Silver Springs Luxury Portal',
    true,
    3,
    true
)
ON CONFLICT DO NOTHING;

-- 5. ADMIN PROFILE BOOTSTRAP INSTRUCTIONS (DOCUMENTED EXAMPLE)
-- To promote an existing Supabase Auth user to superadmin, run:
-- INSERT INTO public.admin_profiles (id, email, full_name, role)
-- VALUES ('<YOUR_SUPABASE_AUTH_USER_UUID>', 'aadviksolutionsraipur@gmail.com', 'Aadvik Administrator', 'superadmin')
-- ON CONFLICT (id) DO UPDATE SET role = 'superadmin';
