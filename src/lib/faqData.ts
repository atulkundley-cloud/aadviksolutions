export interface FaqItem {
  id: string;
  category:
    | 'General'
    | 'Websites & E-commerce'
    | 'WhatsApp Automation'
    | 'Digital Marketing & SEO'
    | 'Branding, Design & Print'
    | 'Software & Web Apps'
    | 'Events & Sponsorships'
    | 'Outdoor Ads & 3D Printing'
    | 'Business Consulting';
  question: string;
  answer: string;
}

export const FAQ_CATEGORIES: Array<'All' | FaqItem['category']> = [
  'All',
  'General',
  'Websites & E-commerce',
  'WhatsApp Automation',
  'Digital Marketing & SEO',
  'Branding, Design & Print',
  'Software & Web Apps',
  'Events & Sponsorships',
  'Outdoor Ads & 3D Printing',
  'Business Consulting',
];

export const FAQ_ITEMS: FaqItem[] = [
  // General
  {
    id: 'gen-1',
    category: 'General',
    question: 'What does Aadvik Solutions do?',
    answer:
      'Aadvik Solutions helps businesses grow with websites, e-commerce stores, WhatsApp Business API automation, digital marketing, SEO, branding, graphic design, custom software, printing, event management, outdoor ads, 3D printing, and business consulting.',
  },
  {
    id: 'gen-2',
    category: 'General',
    question: 'Where is Aadvik Solutions located?',
    answer:
      'Our office is in Professor Colony, Patel Para, Raipur, Chhattisgarh (492001). We work closely with businesses in Raipur, Bilaspur, Durg, Bhilai, Korba, Rajnandgaon, Jagdalpur, and also serve clients across India online.',
  },
  {
    id: 'gen-3',
    category: 'General',
    question: 'How can I start a project with you?',
    answer:
      'Just call or WhatsApp us on +91 75664 45566, email aadviksolutionsraipur@gmail.com, or send your details through our Contact page. We will talk about your goal, explain the best option simply, and share a clear plan.',
  },
  {
    id: 'gen-4',
    category: 'General',
    question: 'Do you work with small businesses and startups?',
    answer:
      'Yes. We work with small shops, local service businesses, startups, growing brands, and established companies. We suggest practical solutions that match your current stage and budget.',
  },

  // Websites & E-commerce
  {
    id: 'web-1',
    category: 'Websites & E-commerce',
    question: 'What types of websites do you build?',
    answer:
      'We build business websites, service websites, portfolio sites, landing pages, custom React web platforms, dynamic admin-managed websites, and full e-commerce online stores.',
  },
  {
    id: 'web-2',
    category: 'Websites & E-commerce',
    question: 'Will my website work well on mobile phones?',
    answer:
      'Yes. Most visitors browse on mobile, so every website we create is designed to look clean, load fast, and work smoothly on phones, tablets, and desktop screens.',
  },
  {
    id: 'web-3',
    category: 'Websites & E-commerce',
    question: 'What is the "Get Your Website" builder?',
    answer:
      'Get Your Website is our easy no-code website builder for small businesses who want to go online quickly. You can try all templates FREE for 7 days, and after that it is ₹499/month. It includes mobile-ready design, a WhatsApp button, and basic SEO setup.',
  },
  {
    id: 'web-4',
    category: 'Websites & E-commerce',
    question: 'Can you build an online store with payment options?',
    answer:
      'Yes. Our e-commerce websites include product catalogs, categories, search, shopping cart, UPI/card payment gateway setup, order management, and optional WhatsApp order alerts.',
  },
  {
    id: 'web-5',
    category: 'Websites & E-commerce',
    question: 'Will my website be SEO-friendly for Google?',
    answer:
      'Yes. We set up clean URLs, proper page titles, meta descriptions, heading structure, mobile responsiveness, sitemaps, and basic structured data so Google can read and index your pages easily.',
  },

  // WhatsApp Automation
  {
    id: 'wa-1',
    category: 'WhatsApp Automation',
    question: 'What is WhatsApp Business API automation?',
    answer:
      'It connects your business number to the Official Meta WhatsApp Cloud API so you can reply to customers 24/7, use welcome menus, run AI chatbots, manage one shared inbox for your team, and send approved updates automatically.',
  },
  {
    id: 'wa-2',
    category: 'WhatsApp Automation',
    question: 'How is the official API different from the normal WhatsApp Business app?',
    answer:
      'The normal app works on limited devices and needs manual replies. The official API supports multiple staff agents on one number, automated menus, chatbot replies, CRM/website integration, and policy-safe approved templates.',
  },
  {
    id: 'wa-3',
    category: 'WhatsApp Automation',
    question: 'Can I test WhatsApp automation before buying?',
    answer:
      'Yes. You can try our interactive live demo console on our website without signing up, or start a 7-day / 1,000-message free trial on Aadvik Automate.',
  },
  {
    id: 'wa-4',
    category: 'WhatsApp Automation',
    question: 'Do I keep ownership of my business phone number?',
    answer:
      'Yes. Your WhatsApp Business Account (WABA) and phone number always stay under your own Meta Business account.',
  },

  // Digital Marketing & SEO
  {
    id: 'dm-1',
    category: 'Digital Marketing & SEO',
    question: 'What digital marketing services do you offer?',
    answer:
      'We handle SEO, Google Business Profile optimization, social media marketing, reels and content planning, Meta Ads (Instagram & Facebook), Google Search & Display Ads, and WhatsApp lead follow-up.',
  },
  {
    id: 'dm-2',
    category: 'Digital Marketing & SEO',
    question: 'How does SEO help my business in Raipur?',
    answer:
      'SEO helps your business show up when local people search on Google for services you offer. Over time, better visibility brings more genuine calls, website visits, and WhatsApp enquiries without paying for every single click.',
  },
  {
    id: 'dm-3',
    category: 'Digital Marketing & SEO',
    question: 'Do you guarantee the #1 position on Google?',
    answer:
      'No honest SEO agency can guarantee the #1 spot because Google controls its rankings. We focus on strong technical SEO, helpful content, local relevance, and consistent improvement so your site has the best chance to grow.',
  },
  {
    id: 'dm-4',
    category: 'Digital Marketing & SEO',
    question: 'What is included in Social Media Marketing?',
    answer:
      'We plan monthly content calendars, design posts and carousels, create short reels/motion graphics, help manage comments and messages, and review what content performs best.',
  },

  // Branding, Design & Print
  {
    id: 'bd-1',
    category: 'Branding, Design & Print',
    question: 'Do you design logos and complete brand identities?',
    answer:
      'Yes. Beyond just a logo, we create color palettes, font systems, brand guidelines, messaging style, visiting cards, social templates, and packaging design so your brand looks consistent everywhere.',
  },
  {
    id: 'bd-2',
    category: 'Branding, Design & Print',
    question: 'What graphic design work do you handle?',
    answer:
      'We design brochures, flyers, product catalogues, pitch decks, menus, banners, digital ad creatives, infographics, and print-ready artwork.',
  },
  {
    id: 'bd-3',
    category: 'Branding, Design & Print',
    question: 'What printing services do you provide?',
    answer:
      'We handle commercial offset and digital printing, visiting cards, brochures, custom boxes, retail packaging, foil and spot UV finishes, large-format vinyl/flex prints, and corporate stationery.',
  },

  // Software & Web Apps
  {
    id: 'sw-1',
    category: 'Software & Web Apps',
    question: 'Can you build custom software for my business?',
    answer:
      'Yes. If ready-made apps do not fit your work, we build custom software for billing, inventory, CRM, lead tracking, staff dashboards, and daily operations tailored to your exact workflow.',
  },
  {
    id: 'sw-2',
    category: 'Software & Web Apps',
    question: 'What is the difference between a website and a web application?',
    answer:
      'A website mainly shares information about your business and collects enquiries. A web application lets users log in and do work inside the browser — like dashboards, booking systems, portals, ERP, or SaaS tools.',
  },

  // Events & Sponsorships
  {
    id: 'ev-1',
    category: 'Events & Sponsorships',
    question: 'What kind of events do you manage?',
    answer:
      'We manage corporate events, product launches, business conclaves, cultural festivals, and expos — including stage design, LED walls, lighting, sound, artist coordination, and on-ground branding.',
  },
  {
    id: 'ev-2',
    category: 'Events & Sponsorships',
    question: 'How do your corporate & sponsorship solutions work?',
    answer:
      'We help structure sponsorship packages, design professional sponsor pitch decks, plan brand activation stalls, and deliver on-ground visibility for partner brands.',
  },

  // Outdoor Ads & 3D Printing
  {
    id: 'od-1',
    category: 'Outdoor Ads & 3D Printing',
    question: 'Do you provide outdoor advertising and hoardings in Raipur?',
    answer:
      'Yes. We assist with billboard and hoarding placements, digital outdoor LED displays, transit branding, and mall activations across high-traffic areas in Raipur and Chhattisgarh.',
  },
  {
    id: 'od-2',
    category: 'Outdoor Ads & 3D Printing',
    question: 'What can you make with 3D printing?',
    answer:
      'We offer 3D printing for product prototypes, architectural scale models, custom branded displays, trophies, and creative small-batch parts.',
  },

  // Business Consulting
  {
    id: 'bc-1',
    category: 'Business Consulting',
    question: 'What is the Free Business Health Check?',
    answer:
      'It is a simple self-assessment across 10 key areas of your business — like sales, marketing, operations, finances, and automation. You get a clear score and a practical 30/60/90-day action plan to fix weak spots.',
  },
  {
    id: 'bc-2',
    category: 'Business Consulting',
    question: 'Do you provide ongoing business growth support after the checkup?',
    answer:
      'Yes. After reviewing your health check report, our team can help you implement the right fixes — whether that means better marketing, a website, WhatsApp automation, or custom business software.',
  },
];
