export const RESTAURANT_SUBCATEGORIES = [
  'Restaurant',
  'Cafe',
  'Fast Food Outlet',
  'Cloud Kitchen',
  'Bakery',
  'Food Court',
  'Sweet Shop',
  'Hotel Restaurant',
] as const;

export const TRANSPORT_SUBCATEGORIES = [
  'Transport Company',
  'Fleet Operator',
  'Truck Owner',
  'Logistics Company',
  'Goods Carrier',
  'Vehicle Rental & Transportation',
] as const;

export const COACHING_SUBCATEGORIES = [
  'Coaching Classes',
  'Competitive Exam Institute',
  'Computer Training Institute',
  'Skill Development Institute',
  'Tuition Classes',
  'Professional Training Centre',
] as const;

export const CONSTRUCTION_SUBCATEGORIES = [
  'Construction Contractor',
  'Civil Contractor',
  'Building Construction',
  'Infrastructure Contractor',
  'Interior Contractor',
  'Material Supply Contractor',
] as const;

export type RestaurantSubcategory = (typeof RESTAURANT_SUBCATEGORIES)[number];

export const GENERAL_TRADE_TYPES = [
  'Retail & Wholesale',
  'Electronics & Hardware',
  'Garments & Apparel',
  'FMCG & Kirana',
  'Pharmacy & Healthcare',
  'Automobile & Spare Parts',
  'Building Materials & Steel',
  'Services & Consulting',
] as const;

export const ALL_TRADE_TYPES = [
  ...GENERAL_TRADE_TYPES,
  ...RESTAURANT_SUBCATEGORIES,
  ...TRANSPORT_SUBCATEGORIES,
  ...COACHING_SUBCATEGORIES,
  ...CONSTRUCTION_SUBCATEGORIES,
] as const;

export type BusinessCategoryType =
  | 'RESTAURANT'
  | 'TRANSPORT'
  | 'COACHING'
  | 'CONSTRUCTION'
  | 'GENERAL';

export interface BusinessLike {
  businessCategory?: string | null;
  tradeType?: string | null;
  subscription?: {
    plan?: string | null;
    status?: string | null;
  } | null;
}

export interface RestaurantPlatformControl {
  restaurantModuleEnabled: boolean;
  enabledGeneralCategories?: string[];
  enabledSubcategories: string[];
  enabledCategories?: BusinessCategoryType[];
  enabledTransportSubcategories?: string[];
  enabledCoachingSubcategories?: string[];
  enabledConstructionSubcategories?: string[];
  enabledPlans: string[];
}

export const DEFAULT_RESTAURANT_PLATFORM_CONTROL: RestaurantPlatformControl = {
  restaurantModuleEnabled: true,
  enabledGeneralCategories: [...GENERAL_TRADE_TYPES],
  enabledSubcategories: [...RESTAURANT_SUBCATEGORIES],
  enabledCategories: ['GENERAL', 'RESTAURANT', 'TRANSPORT', 'COACHING', 'CONSTRUCTION'],
  enabledTransportSubcategories: [...TRANSPORT_SUBCATEGORIES],
  enabledCoachingSubcategories: [...COACHING_SUBCATEGORIES],
  enabledConstructionSubcategories: [...CONSTRUCTION_SUBCATEGORIES],
  enabledPlans: ['FREE_TRIAL', 'STARTER', 'GROWTH', 'GROWTH_PRO', 'SCALE', 'ENTERPRISE'],
};

export interface ModuleConfig {
  category: BusinessCategoryType;
  isRestaurant: boolean;
  isTransport: boolean;
  isCoaching: boolean;
  isConstruction: boolean;
  subcategory: string | null;
  modules: {
    standardDashboard: boolean;
    invoices: boolean;
    quotations: boolean;
    customers: boolean;
    inventory: boolean;
    purchases: boolean;
    suppliers: boolean;
    expenses: boolean;
    reports: boolean;
    whatsapp: boolean;
    accountantErp: boolean;
    restaurantDashboard: boolean;
    restaurantPos: boolean;
    restaurantTables: boolean;
    restaurantMenu: boolean;
    restaurantKds: boolean;
    restaurantBilling: boolean;
    restaurantRecipes: boolean;
    restaurantReservations: boolean;
    restaurantQrOrdering: boolean;
    restaurantReports: boolean;
    restaurantStaffRoles: boolean;
    transportErp: boolean;
    coachingErp: boolean;
    constructionErp: boolean;
  };
}

export function isRestaurantTradeType(tradeType?: string | null): boolean {
  if (!tradeType) return false;
  const normalized = tradeType.trim().toLowerCase();
  if (normalized === 'restaurant' || normalized === 'food & beverage' || normalized === 'f&b') {
    return true;
  }
  return RESTAURANT_SUBCATEGORIES.some((sub) => sub.toLowerCase() === normalized);
}

export function isTransportTradeType(tradeType?: string | null): boolean {
  if (!tradeType) return false;
  const normalized = tradeType.trim().toLowerCase();
  if (normalized === 'transport' || normalized === 'transport & logistics') return true;
  return TRANSPORT_SUBCATEGORIES.some((sub) => sub.toLowerCase() === normalized);
}

export function isCoachingTradeType(tradeType?: string | null): boolean {
  if (!tradeType) return false;
  const normalized = tradeType.trim().toLowerCase();
  if (normalized === 'coaching' || normalized === 'education' || normalized === 'coaching classes') return true;
  return COACHING_SUBCATEGORIES.some((sub) => sub.toLowerCase() === normalized);
}

export function isConstructionTradeType(tradeType?: string | null): boolean {
  if (!tradeType) return false;
  const normalized = tradeType.trim().toLowerCase();
  if (normalized === 'construction' || normalized === 'contractor') return true;
  return CONSTRUCTION_SUBCATEGORIES.some((sub) => sub.toLowerCase() === normalized);
}

export function resolveBusinessCategory(business?: BusinessLike | null): BusinessCategoryType {
  if (!business) return 'GENERAL';
  const cat = (business.businessCategory || '').toUpperCase();
  if (cat === 'RESTAURANT') return 'RESTAURANT';
  if (cat === 'TRANSPORT') return 'TRANSPORT';
  if (cat === 'COACHING') return 'COACHING';
  if (cat === 'CONSTRUCTION') return 'CONSTRUCTION';
  if (isRestaurantTradeType(business.tradeType)) return 'RESTAURANT';
  if (isTransportTradeType(business.tradeType)) return 'TRANSPORT';
  if (isCoachingTradeType(business.tradeType)) return 'COACHING';
  if (isConstructionTradeType(business.tradeType)) return 'CONSTRUCTION';
  return 'GENERAL';
}

export function isRestaurantBusiness(business?: BusinessLike | null): boolean {
  return resolveBusinessCategory(business) === 'RESTAURANT';
}

export function getModuleConfig(
  business?: BusinessLike | null,
  platformControl: RestaurantPlatformControl = DEFAULT_RESTAURANT_PLATFORM_CONTROL
): ModuleConfig {
  const category = resolveBusinessCategory(business);
  const plan = (business?.subscription?.plan || 'FREE_TRIAL').toUpperCase();
  const isFreeKhata = plan === 'FREE_KHATA';

  const enabledCats = platformControl.enabledCategories;
  const categoryAllowed = !enabledCats || enabledCats.length === 0 || enabledCats.includes(category);

  const subcategoryAllowed =
    !business?.tradeType ||
    !isRestaurantTradeType(business.tradeType) ||
    platformControl.enabledSubcategories.some(
      (s) => s.toLowerCase() === business.tradeType?.trim().toLowerCase()
    );

  const planAllowed =
    platformControl.enabledPlans.length === 0 ||
    platformControl.enabledPlans.some((p) => p.toUpperCase() === plan);

  const isRestaurant =
    category === 'RESTAURANT' &&
    !isFreeKhata &&
    platformControl.restaurantModuleEnabled &&
    subcategoryAllowed &&
    planAllowed;

  const isTransport = category === 'TRANSPORT' && !isFreeKhata && categoryAllowed;
  const isCoaching = category === 'COACHING' && !isFreeKhata && categoryAllowed;
  const isConstruction = category === 'CONSTRUCTION' && !isFreeKhata && categoryAllowed;

  const isIndustrySpecialized = isRestaurant || isTransport || isCoaching || isConstruction;

  return {
    category: isRestaurant
      ? 'RESTAURANT'
      : isTransport
        ? 'TRANSPORT'
        : isCoaching
          ? 'COACHING'
          : isConstruction
            ? 'CONSTRUCTION'
            : 'GENERAL',
    isRestaurant,
    isTransport,
    isCoaching,
    isConstruction,
    subcategory: isIndustrySpecialized ? (business?.tradeType || category) : null,
    modules: {
      standardDashboard: !isIndustrySpecialized,
      invoices: true,
      quotations: !isRestaurant && !isCoaching,
      customers: true,
      inventory: !isIndustrySpecialized,
      purchases: true,
      suppliers: true,
      expenses: true,
      reports: true,
      whatsapp: true,
      accountantErp: true,

      restaurantDashboard: isRestaurant,
      restaurantPos: isRestaurant,
      restaurantTables: isRestaurant,
      restaurantMenu: isRestaurant,
      restaurantKds: isRestaurant,
      restaurantBilling: isRestaurant,
      restaurantRecipes: isRestaurant,
      restaurantReservations: isRestaurant,
      restaurantQrOrdering: isRestaurant,
      restaurantReports: isRestaurant,
      restaurantStaffRoles: isRestaurant,

      transportErp: isTransport,
      coachingErp: isCoaching,
      constructionErp: isConstruction,
    },
  };
}
