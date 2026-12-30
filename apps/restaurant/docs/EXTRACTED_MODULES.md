# Extracted Modules, Dependencies & Database Inventory

## 1. Frontend Pages (`src/app/`)
- `/` (`src/app/page.tsx`) — Restaurant Dashboard (`RestaurantGuard` + `RestaurantDashboardView`)
- `/login` (`src/app/login/page.tsx`) — Independent Email/Password & 6-Digit Staff PIN Login
- `/restaurant/pos` — POS & Order Management (Dine-in, Takeaway, Delivery, Settlement)
- `/restaurant/tables` — Floor & Table Availability Management
- `/restaurant/menu` — Food Menu, Categories, Dietary Types, Variants & Addons
- `/restaurant/kds` — Kitchen Display System & KOT Preparation Status
- `/restaurant/qr-ordering` — Table QR Code Management & Settings
- `/restaurant/reservations` — Table Reservations
- `/restaurant/recipes` — Recipes & Raw Material Stock Deduction
- `/restaurant/reports` — Restaurant Sales, Tax & Item Reports (with Excel export)
- `/qr/[token]` — Guest QR Menu & Self-Ordering Page
- `/invoices`, `/invoices/new`, `/invoices/[id]`, `/invoices/[id]/print` — GST & Non-GST Invoices + Thermal/A4 Print
- `/customers`, `/customers/[id]` — Customer Database & Credit Balances
- `/staff` — Staff & Role/Permission Management
- `/settings`, `/settings/printer` — Restaurant Profile, Tax, Service Charge & Printer Settings

## 2. API Routes (`src/app/api/`)
- `/api/health` — Database connectivity check
- `/api/auth/{login,logout,me,pin}` — Session authentication & PIN login
- `/api/restaurant/{config,dashboard,kds,menu,orders,raw-materials,reports,reservations,tables}`
- `/api/restaurant/qr/[token]` — Public guest QR menu & order submission
- `/api/invoices`, `/api/invoices/[id]`, `/api/invoices/[id]/{payments,void}`, `/api/invoices/next-number`
- `/api/customers`, `/api/customers/[id]`, `/api/customers/[id]/reminder`
- `/api/settings`, `/api/settings/logo`, `/api/staff`

## 3. Shared Core & Excluded Modules
- **Included Shared Dependencies:** `AuthContext`, `ToastContext`, `ActionModalContext`, `I18nProvider`, `guards.ts`, `session.ts`, `service.ts`, `roles.ts`, `billingEngine.ts`, `recipeEngine.ts`, `calculator.ts`, `sequence.ts`, `upiQr.ts`, `bluetoothPrinter.ts`, `customerService.ts`, `invoiceService.ts`, `paymentService.ts`.
- **Excluded PakkaChittha Modules:** Transport & Logistics, Coaching & Institutes, Construction & Contractors, Ghar Kharcha (Household), Free Khata, Platform Admin, Knowledge Hub, Quotations, Razorpay/YouPI subscriptions, Cloudflare adapter.

## 4. Database Tables
- **Restaurant-Specific (14 tables):** `RestaurantConfig`, `RestaurantFloor`, `RestaurantTable`, `KitchenStation`, `MenuCategory`, `MenuItem`, `RawMaterial`, `RawMaterialBranchStock`, `RawMaterialMovement`, `MenuRecipeItem`, `RestaurantOrder`, `RestaurantOrderItem`, `Reservation`, `RestaurantCustomerProfile`.
- **Shared Core Tables:** `User`, `Business`, `BusinessMembership`, `Session`, `Branch`, `FinancialYear`, `Subscription`, `Role`, `Permission`, `RolePermission`, `Customer`, `InvoiceSequence`, `Invoice`, `InvoiceItem`, `Payment`, `Product`, `StockMovement`, `Supplier`, `Expense`, `AccountingGroup`, `Ledger`, `Voucher`, `VoucherEntry`, `LedgerBalance`, `AuditEvent`.

## 5. External npm Dependencies
`next`, `react`, `react-dom`, `@prisma/client`, `@prisma/adapter-pg`, `pg`, `bcryptjs`, `lucide-react`, `qrcode`, `jspdf`, `jspdf-autotable`, `exceljs`, `prisma`, `tsx`, `typescript`, `tailwindcss`.
