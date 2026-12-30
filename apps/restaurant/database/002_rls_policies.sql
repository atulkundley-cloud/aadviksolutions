-- ============================================================================
-- Row-Level Security (RLS) Policies for Restaurant Management Tables
-- Enforces strict tenant isolation by businessId.
-- ============================================================================

ALTER TABLE "RestaurantConfig" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "RestaurantFloor" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "RestaurantTable" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "KitchenStation" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "MenuCategory" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "MenuItem" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "RawMaterial" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "RawMaterialMovement" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "MenuRecipeItem" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "RestaurantOrder" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "Reservation" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "RestaurantCustomerProfile" ENABLE ROW LEVEL SECURITY;

-- Example Supabase/PostgreSQL tenant isolation policy using app.current_business_id
-- Server-side Prisma calls connect as the database role; set app.current_business_id
-- per transaction when using connection-level RLS enforcement.
DO $$
DECLARE
  tbl TEXT;
BEGIN
  FOREACH tbl IN ARRAY ARRAY[
    'RestaurantConfig', 'RestaurantFloor', 'RestaurantTable', 'KitchenStation',
    'MenuCategory', 'MenuItem', 'RawMaterial', 'RawMaterialMovement',
    'MenuRecipeItem', 'RestaurantOrder', 'Reservation', 'RestaurantCustomerProfile'
  ]
  LOOP
    EXECUTE format(
      'DROP POLICY IF EXISTS tenant_isolation ON %I;
       CREATE POLICY tenant_isolation ON %I
       USING ("businessId" = current_setting(''app.current_business_id'', true))
       WITH CHECK ("businessId" = current_setting(''app.current_business_id'', true));',
      tbl, tbl
    );
  END LOOP;
END $$;
