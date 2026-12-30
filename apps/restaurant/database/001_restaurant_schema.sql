-- ============================================================================
-- PakkaChittha Restaurant Management Module — Standalone PostgreSQL Schema
-- Extracted from PakkaChittha (PostgreSQL / Supabase compatible)
--
-- Shared Core Tables (required by foreign keys & auth):
--   "User", "Business", "BusinessMembership", "Session", "Branch",
--   "FinancialYear", "Subscription", "Customer", "Invoice", "InvoiceItem",
--   "Payment", "Product", "Supplier", "AccountingGroup", "Ledger", "Voucher"
--
-- Restaurant-Specific Tables (14 tables):
--   "RestaurantConfig", "RestaurantFloor", "RestaurantTable", "KitchenStation",
--   "MenuCategory", "MenuItem", "RawMaterial", "RawMaterialBranchStock",
--   "RawMaterialMovement", "MenuRecipeItem", "RestaurantOrder",
--   "RestaurantOrderItem", "Reservation", "RestaurantCustomerProfile"
-- ============================================================================

DO $$ BEGIN CREATE TYPE "DietaryType" AS ENUM ('VEG', 'NON_VEG', 'EGG', 'VEGAN'); EXCEPTION WHEN duplicate_object THEN NULL; END $$;
DO $$ BEGIN CREATE TYPE "TableStatus" AS ENUM ('AVAILABLE', 'OCCUPIED', 'RESERVED', 'BILLED'); EXCEPTION WHEN duplicate_object THEN NULL; END $$;
DO $$ BEGIN CREATE TYPE "RestaurantOrderType" AS ENUM ('DINE_IN', 'TAKEAWAY', 'DELIVERY', 'QR_ORDER', 'ONLINE'); EXCEPTION WHEN duplicate_object THEN NULL; END $$;
DO $$ BEGIN CREATE TYPE "RestaurantOrderStatus" AS ENUM ('OPEN', 'KITCHEN', 'PREPARING', 'READY', 'SERVED', 'BILLED', 'COMPLETED', 'CANCELLED'); EXCEPTION WHEN duplicate_object THEN NULL; END $$;
DO $$ BEGIN CREATE TYPE "KotStatus" AS ENUM ('PENDING', 'PREPARING', 'READY', 'SERVED', 'CANCELLED'); EXCEPTION WHEN duplicate_object THEN NULL; END $$;
DO $$ BEGIN CREATE TYPE "ReservationStatus" AS ENUM ('CONFIRMED', 'SEATED', 'COMPLETED', 'CANCELLED', 'NO_SHOW'); EXCEPTION WHEN duplicate_object THEN NULL; END $$;
DO $$ BEGIN CREATE TYPE "RawMaterialMovementType" AS ENUM ('PURCHASE', 'RECIPE_DEDUCTION', 'WASTAGE', 'ADJUSTMENT', 'RETURN'); EXCEPTION WHEN duplicate_object THEN NULL; END $$;

CREATE TABLE IF NOT EXISTS "RestaurantConfig" (
  "id" TEXT PRIMARY KEY,
  "businessId" TEXT NOT NULL UNIQUE REFERENCES "Business"("id") ON DELETE CASCADE,
  "subcategory" TEXT NOT NULL DEFAULT 'Restaurant',
  "enableGst" BOOLEAN NOT NULL DEFAULT FALSE,
  "defaultGstRate" DOUBLE PRECISION NOT NULL DEFAULT 5,
  "isTaxInclusive" BOOLEAN NOT NULL DEFAULT FALSE,
  "enableServiceCharge" BOOLEAN NOT NULL DEFAULT FALSE,
  "serviceChargePercent" DOUBLE PRECISION NOT NULL DEFAULT 5,
  "enablePackagingCharge" BOOLEAN NOT NULL DEFAULT FALSE,
  "defaultPackagingCharge" DOUBLE PRECISION NOT NULL DEFAULT 0,
  "qrOrderingEnabled" BOOLEAN NOT NULL DEFAULT TRUE,
  "qrRequireLogin" BOOLEAN NOT NULL DEFAULT FALSE,
  "qrPaymentMode" TEXT NOT NULL DEFAULT 'PAY_AFTER_SERVICE',
  "qrMenuVisible" BOOLEAN NOT NULL DEFAULT TRUE,
  "autoPrintKot" BOOLEAN NOT NULL DEFAULT FALSE,
  "kotPrefix" TEXT NOT NULL DEFAULT 'KOT',
  "orderPrefix" TEXT NOT NULL DEFAULT 'ORD',
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS "RestaurantFloor" (
  "id" TEXT PRIMARY KEY,
  "businessId" TEXT NOT NULL REFERENCES "Business"("id") ON DELETE CASCADE,
  "branchId" TEXT REFERENCES "Branch"("id") ON DELETE SET NULL,
  "name" TEXT NOT NULL,
  "sortOrder" INTEGER NOT NULL DEFAULT 0,
  "isActive" BOOLEAN NOT NULL DEFAULT TRUE,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS "RestaurantFloor_businessId_branchId_idx" ON "RestaurantFloor"("businessId", "branchId");

CREATE TABLE IF NOT EXISTS "RestaurantTable" (
  "id" TEXT PRIMARY KEY,
  "businessId" TEXT NOT NULL REFERENCES "Business"("id") ON DELETE CASCADE,
  "branchId" TEXT REFERENCES "Branch"("id") ON DELETE SET NULL,
  "floorId" TEXT REFERENCES "RestaurantFloor"("id") ON DELETE SET NULL,
  "tableNumber" TEXT NOT NULL,
  "capacity" INTEGER NOT NULL DEFAULT 4,
  "status" "TableStatus" NOT NULL DEFAULT 'AVAILABLE',
  "qrToken" TEXT NOT NULL UNIQUE,
  "isActive" BOOLEAN NOT NULL DEFAULT TRUE,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE ("businessId", "tableNumber")
);
CREATE INDEX IF NOT EXISTS "RestaurantTable_businessId_status_idx" ON "RestaurantTable"("businessId", "status");
CREATE INDEX IF NOT EXISTS "RestaurantTable_qrToken_idx" ON "RestaurantTable"("qrToken");

CREATE TABLE IF NOT EXISTS "KitchenStation" (
  "id" TEXT PRIMARY KEY,
  "businessId" TEXT NOT NULL REFERENCES "Business"("id") ON DELETE CASCADE,
  "branchId" TEXT REFERENCES "Branch"("id") ON DELETE SET NULL,
  "name" TEXT NOT NULL,
  "printerName" TEXT,
  "isDefault" BOOLEAN NOT NULL DEFAULT FALSE,
  "isActive" BOOLEAN NOT NULL DEFAULT TRUE,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS "KitchenStation_businessId_idx" ON "KitchenStation"("businessId");

CREATE TABLE IF NOT EXISTS "MenuCategory" (
  "id" TEXT PRIMARY KEY,
  "businessId" TEXT NOT NULL REFERENCES "Business"("id") ON DELETE CASCADE,
  "name" TEXT NOT NULL,
  "sortOrder" INTEGER NOT NULL DEFAULT 0,
  "isActive" BOOLEAN NOT NULL DEFAULT TRUE,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE ("businessId", "name")
);
CREATE INDEX IF NOT EXISTS "MenuCategory_businessId_idx" ON "MenuCategory"("businessId");

CREATE TABLE IF NOT EXISTS "MenuItem" (
  "id" TEXT PRIMARY KEY,
  "businessId" TEXT NOT NULL REFERENCES "Business"("id") ON DELETE CASCADE,
  "categoryId" TEXT REFERENCES "MenuCategory"("id") ON DELETE SET NULL,
  "stationId" TEXT REFERENCES "KitchenStation"("id") ON DELETE SET NULL,
  "name" TEXT NOT NULL,
  "shortCode" TEXT,
  "description" TEXT,
  "dietaryType" "DietaryType" NOT NULL DEFAULT 'VEG',
  "basePrice" DOUBLE PRECISION NOT NULL,
  "taxRate" DOUBLE PRECISION NOT NULL DEFAULT 5,
  "hsnCode" TEXT DEFAULT '996331',
  "imageUrl" TEXT,
  "variants" JSONB,
  "addons" JSONB,
  "isAvailable" BOOLEAN NOT NULL DEFAULT TRUE,
  "isActive" BOOLEAN NOT NULL DEFAULT TRUE,
  "prepTimeMins" INTEGER NOT NULL DEFAULT 15,
  "sortOrder" INTEGER NOT NULL DEFAULT 0,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS "MenuItem_businessId_isAvailable_idx" ON "MenuItem"("businessId", "isAvailable");
CREATE INDEX IF NOT EXISTS "MenuItem_categoryId_idx" ON "MenuItem"("categoryId");

CREATE TABLE IF NOT EXISTS "RawMaterial" (
  "id" TEXT PRIMARY KEY,
  "businessId" TEXT NOT NULL REFERENCES "Business"("id") ON DELETE CASCADE,
  "name" TEXT NOT NULL,
  "unit" TEXT NOT NULL DEFAULT 'kg',
  "currentStock" DOUBLE PRECISION NOT NULL DEFAULT 0,
  "minThreshold" DOUBLE PRECISION NOT NULL DEFAULT 5,
  "costPerUnit" DOUBLE PRECISION NOT NULL DEFAULT 0,
  "supplierId" TEXT,
  "isActive" BOOLEAN NOT NULL DEFAULT TRUE,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE ("businessId", "name")
);
CREATE INDEX IF NOT EXISTS "RawMaterial_businessId_idx" ON "RawMaterial"("businessId");

CREATE TABLE IF NOT EXISTS "RawMaterialBranchStock" (
  "id" TEXT PRIMARY KEY,
  "rawMaterialId" TEXT NOT NULL REFERENCES "RawMaterial"("id") ON DELETE CASCADE,
  "branchId" TEXT NOT NULL REFERENCES "Branch"("id") ON DELETE CASCADE,
  "stock" DOUBLE PRECISION NOT NULL DEFAULT 0,
  "minThreshold" DOUBLE PRECISION NOT NULL DEFAULT 5,
  "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE ("rawMaterialId", "branchId")
);

CREATE TABLE IF NOT EXISTS "RawMaterialMovement" (
  "id" TEXT PRIMARY KEY,
  "businessId" TEXT NOT NULL REFERENCES "Business"("id") ON DELETE CASCADE,
  "rawMaterialId" TEXT NOT NULL REFERENCES "RawMaterial"("id") ON DELETE CASCADE,
  "branchId" TEXT,
  "type" "RawMaterialMovementType" NOT NULL,
  "quantity" DOUBLE PRECISION NOT NULL,
  "unitCost" DOUBLE PRECISION,
  "referenceType" TEXT,
  "referenceId" TEXT,
  "notes" TEXT,
  "createdByUserId" TEXT,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS "RawMaterialMovement_businessId_createdAt_idx" ON "RawMaterialMovement"("businessId", "createdAt");
CREATE INDEX IF NOT EXISTS "RawMaterialMovement_rawMaterialId_idx" ON "RawMaterialMovement"("rawMaterialId");

CREATE TABLE IF NOT EXISTS "MenuRecipeItem" (
  "id" TEXT PRIMARY KEY,
  "businessId" TEXT NOT NULL REFERENCES "Business"("id") ON DELETE CASCADE,
  "menuItemId" TEXT NOT NULL REFERENCES "MenuItem"("id") ON DELETE CASCADE,
  "rawMaterialId" TEXT NOT NULL REFERENCES "RawMaterial"("id") ON DELETE CASCADE,
  "quantityUsed" DOUBLE PRECISION NOT NULL,
  "unit" TEXT NOT NULL DEFAULT 'kg',
  UNIQUE ("menuItemId", "rawMaterialId")
);
CREATE INDEX IF NOT EXISTS "MenuRecipeItem_businessId_idx" ON "MenuRecipeItem"("businessId");

CREATE TABLE IF NOT EXISTS "RestaurantOrder" (
  "id" TEXT PRIMARY KEY,
  "businessId" TEXT NOT NULL REFERENCES "Business"("id") ON DELETE CASCADE,
  "branchId" TEXT REFERENCES "Branch"("id") ON DELETE SET NULL,
  "tableId" TEXT REFERENCES "RestaurantTable"("id") ON DELETE SET NULL,
  "customerId" TEXT REFERENCES "Customer"("id") ON DELETE SET NULL,
  "invoiceId" TEXT UNIQUE REFERENCES "Invoice"("id") ON DELETE SET NULL,
  "orderNumber" TEXT NOT NULL,
  "orderType" "RestaurantOrderType" NOT NULL DEFAULT 'DINE_IN',
  "status" "RestaurantOrderStatus" NOT NULL DEFAULT 'OPEN',
  "guestCount" INTEGER NOT NULL DEFAULT 1,
  "customerName" TEXT,
  "customerPhone" TEXT,
  "subtotal" DOUBLE PRECISION NOT NULL DEFAULT 0,
  "discountAmount" DOUBLE PRECISION NOT NULL DEFAULT 0,
  "discountType" TEXT NOT NULL DEFAULT 'AMOUNT',
  "serviceCharge" DOUBLE PRECISION NOT NULL DEFAULT 0,
  "packagingCharge" DOUBLE PRECISION NOT NULL DEFAULT 0,
  "taxTotal" DOUBLE PRECISION NOT NULL DEFAULT 0,
  "cgstTotal" DOUBLE PRECISION NOT NULL DEFAULT 0,
  "sgstTotal" DOUBLE PRECISION NOT NULL DEFAULT 0,
  "igstTotal" DOUBLE PRECISION NOT NULL DEFAULT 0,
  "roundOff" DOUBLE PRECISION NOT NULL DEFAULT 0,
  "grandTotal" DOUBLE PRECISION NOT NULL DEFAULT 0,
  "paymentMethod" "PaymentMethod",
  "paymentSplits" JSONB,
  "notes" TEXT,
  "waiterUserId" TEXT,
  "billedAt" TIMESTAMP(3),
  "completedAt" TIMESTAMP(3),
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE ("businessId", "orderNumber")
);
CREATE INDEX IF NOT EXISTS "RestaurantOrder_businessId_status_idx" ON "RestaurantOrder"("businessId", "status");
CREATE INDEX IF NOT EXISTS "RestaurantOrder_businessId_createdAt_idx" ON "RestaurantOrder"("businessId", "createdAt");
CREATE INDEX IF NOT EXISTS "RestaurantOrder_tableId_idx" ON "RestaurantOrder"("tableId");

CREATE TABLE IF NOT EXISTS "RestaurantOrderItem" (
  "id" TEXT PRIMARY KEY,
  "orderId" TEXT NOT NULL REFERENCES "RestaurantOrder"("id") ON DELETE CASCADE,
  "menuItemId" TEXT REFERENCES "MenuItem"("id") ON DELETE SET NULL,
  "stationId" TEXT REFERENCES "KitchenStation"("id") ON DELETE SET NULL,
  "kotNumber" TEXT,
  "kotStatus" "KotStatus" NOT NULL DEFAULT 'PENDING',
  "itemName" TEXT NOT NULL,
  "variantName" TEXT,
  "addons" JSONB,
  "quantity" DOUBLE PRECISION NOT NULL DEFAULT 1,
  "unitPrice" DOUBLE PRECISION NOT NULL,
  "taxRate" DOUBLE PRECISION NOT NULL DEFAULT 5,
  "lineTotal" DOUBLE PRECISION NOT NULL,
  "notes" TEXT,
  "isCancelled" BOOLEAN NOT NULL DEFAULT FALSE,
  "preparedAt" TIMESTAMP(3),
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS "RestaurantOrderItem_orderId_idx" ON "RestaurantOrderItem"("orderId");
CREATE INDEX IF NOT EXISTS "RestaurantOrderItem_kotStatus_idx" ON "RestaurantOrderItem"("kotStatus");

CREATE TABLE IF NOT EXISTS "Reservation" (
  "id" TEXT PRIMARY KEY,
  "businessId" TEXT NOT NULL REFERENCES "Business"("id") ON DELETE CASCADE,
  "branchId" TEXT REFERENCES "Branch"("id") ON DELETE SET NULL,
  "tableId" TEXT REFERENCES "RestaurantTable"("id") ON DELETE SET NULL,
  "customerName" TEXT NOT NULL,
  "customerPhone" TEXT NOT NULL,
  "guestCount" INTEGER NOT NULL DEFAULT 2,
  "reservationAt" TIMESTAMP(3) NOT NULL,
  "status" "ReservationStatus" NOT NULL DEFAULT 'CONFIRMED',
  "notes" TEXT,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS "Reservation_businessId_reservationAt_idx" ON "Reservation"("businessId", "reservationAt");

CREATE TABLE IF NOT EXISTS "RestaurantCustomerProfile" (
  "id" TEXT PRIMARY KEY,
  "businessId" TEXT NOT NULL REFERENCES "Business"("id") ON DELETE CASCADE,
  "customerId" TEXT NOT NULL UNIQUE REFERENCES "Customer"("id") ON DELETE CASCADE,
  "preferences" TEXT,
  "favoriteItems" JSONB,
  "totalVisits" INTEGER NOT NULL DEFAULT 0,
  "totalSpent" DOUBLE PRECISION NOT NULL DEFAULT 0,
  "lastVisitAt" TIMESTAMP(3),
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS "RestaurantCustomerProfile_businessId_idx" ON "RestaurantCustomerProfile"("businessId");
