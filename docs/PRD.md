# Product Requirements Document — Verdant Table

## Problem Statement
Modern restaurants in Hyderabad lack a unified ordering platform that seamlessly handles both dine-in QR ordering and takeaway/delivery ordering. Existing solutions either focus on one flow or require separate systems, leading to operational complexity for staff and inconsistent experiences for customers.

## Vision
Create a fresh, modern ordering platform for Verdant Table — a healthy cafe/restaurant in Hyderabad — that unifies dine-in QR ordering and takeaway/delivery into a single codebase, single database, and single staff dashboard, delivering a premium mobile-first experience.

## Goals
- Launch a production-ready demo showcasing both ordering flows
- Achieve mobile Lighthouse score ≥ 80 (critical for dine-in QR scanning)
- Demonstrate real-time-ish staff dashboard with 10-second polling
- Integrate real payment (Razorpay) and notifications (Twilio WhatsApp + Resend email)
- Maintain clean, maintainable codebase with comprehensive documentation

## Success Metrics
- Mobile Lighthouse Performance ≥ 80, Desktop ≥ 90
- Zero hydration mismatches in CartContext
- Both ordering flows functional end-to-end
- Admin dashboard correctly filters and displays orders by source
- Notifications fire correctly for all order types
- QR codes scan reliably when printed at 300x300px

## Target Users & Personas

### 1. Dine-in Customer (Primary Mobile User)
- Sits at table, scans QR code on phone
- Wants minimal friction: no account creation, no upfront payment required
- Orders multiple rounds during meal
- Expects large tap targets, fast loading on mobile data

### 2. Takeaway/Delivery Customer
- Visits website directly on mobile or desktop
- Browses full menu, customizes items
- Pays upfront via Razorpay
- Tracks order status via order number

### 3. Restaurant Staff / Admin
- Uses desktop primarily (1440px)
- Needs live view of all incoming orders from both flows
- Updates order status through defined pipelines
- Generates and prints QR codes for tables
- Manages menu items and table configuration

## User Stories

**Dine-in Customer**
- As a dine-in customer, I want to scan a QR code and immediately see the menu for my table so I can order without waiting for a server
- As a dine-in customer, I want to choose "Pay at Table" or "Pay Now Online" at checkout so I have payment flexibility
- As a dine-in customer, I want to order a second round without rescanning the QR code so my experience is seamless

**Takeaway/Delivery Customer**
- As a takeaway customer, I want to choose "Takeaway" or "Delivery" on the homepage so I see the right flow
- As a delivery customer, I want to enter my address and PIN code (validated as 6 digits) so my order reaches me
- As a customer, I want to apply discount codes (FRESH10, WELCOME50) so I get savings

**Staff/Admin**
- As staff, I want a single dashboard with tabs for Dine-In, Takeaway, Delivery so I see all orders in one place
- As staff, I want to update order status and have WhatsApp sent automatically to takeaway/delivery customers
- As admin, I want to generate QR codes for tables and download them for printing
- As admin, I want to manage menu items, categories, add-ons, and stock status

## Core Features

### Dine-in Flow
- Unique QR code per table encoding `/order/table/[tableNumber]`
- Table validation on page load (friendly error if invalid/inactive)
- Automatic table context via `SET_ORDER_SOURCE('dine_in', tableNumber)`
- Cart shows table badge, preserves table context after order
- Checkout: Name + Phone only, payment choice (Pay at Table / Pay Now Online)
- Order goes to kitchen with table number, no payment required if "Pay at Table"

### Takeaway/Delivery Flow
- Homepage OrderTypeToggle: Takeaway | Delivery
- Full menu browsing with category tabs
- Add-on selection modal for customizable items
- Delivery: address + PIN code (6-digit validation)
- Razorpay payment required before order confirmation
- Order tracking with status pipeline

### Staff Dashboard
- Supabase Auth login (email/password)
- Tabbed orders view: All | Dine-In | Takeaway | Delivery
- Visual badges: green (dine-in with table#), blue (takeaway/delivery)
- 10-second polling for new orders
- Status pipeline per order source:
  - Dine-in: Received → Preparing → Ready → Served
  - Takeaway: Received → Preparing → Ready for Pickup
  - Delivery: Received → Preparing → Out for Delivery → Delivered
- WhatsApp notifications on status change (takeaway/delivery only)
- Menu management (CRUD, add-ons, stock toggle)
- Table management (CRUD, QR generation, download PNG)

### Notifications
- WhatsApp to restaurant on every new order (all types)
- WhatsApp to customer on status change (takeaway/delivery only)
- Email via Resend: customer confirmation (takeaway/delivery), restaurant notification (all)

### Discount Codes
- FRESH10 → 10% discount (type: 'percentage')
- WELCOME50 → ₹50 discount (type: 'fixed')
- Applied at cart/checkout, validated server-side

## Nice-to-Have Features (Out of Scope)
- Customer accounts / loyalty program
- WebSocket real-time updates (polling is sufficient for demo)
- Multi-language support
- Kitchen display system (KDS) separate view)
- Inventory management with auto-deduction
- Table reservation system
- Split bill functionality
- Tip/suggestion at checkout

## Functional Requirements

| ID | Requirement |
|----|-------------|
| FR-001 | Each restaurant table has a unique QR code generated by admin, encoding a URL like `/order/table/[tableNumber]` |
| FR-002 | Scanning a table QR code must pre-fill the table number in the order — customer should never need to manually type their table number |
| FR-003 | Dine-in orders do NOT require upfront payment by default — customer selects "Pay at Table" or "Pay Now Online" at checkout |
| FR-004 | Takeaway/delivery orders REQUIRE upfront payment via Razorpay before the order is confirmed |
| FR-005 | Discount code application: FRESH10 → 10% discount (type: 'percentage'), WELCOME50 → ₹50 discount (type: 'fixed'). Use the word "fixed" consistently everywhere — never "flat" |
| FR-006 | Cart item identity must use a composite key of `id + selectedAddOns` (since menu items can have customizable add-ons like extra cheese, no onions, etc.) — NOT id alone, to avoid merging differently-customized versions of the same item into one cart line |
| FR-007 | PIN code field (takeaway delivery only) must validate as exactly 6 numeric digits |
| FR-008 | Admin dashboard must visually distinguish dine-in orders (tagged with table number, green badge) from takeaway/delivery orders (tagged with order type, blue badge) in the same orders table |
| FR-009 | CartContext must automatically load state from localStorage on initial mount and save on every change, but dine-in cart state must also store the active table number so a refreshed page retains table context |

## Non-Functional Requirements

| Category | Requirement |
|----------|-------------|
| Performance | Mobile Lighthouse score ≥ 80 (CRITICAL since dine-in ordering is mobile-first), Desktop ≥ 90 |
| Usability | Tap targets ≥ 44x44px. Form input text ≥ 16px to prevent iOS auto-zoom |
| Responsive | Testing required at three breakpoints: 375px (mobile — PRIMARY), 768px (tablet), 1440px (desktop — admin dashboard primarily used here) |
| Real-time | New orders appear within reasonable refresh interval (polling every 10 seconds acceptable — no websockets required) |
| Compatibility | Cross-browser: Chrome, Safari, Firefox, Edge |
| Accessibility | Semantic HTML, proper contrast ratios, keyboard navigation, ARIA labels where needed |
| Security | RLS on all Supabase tables, server-side payment verification, no secrets in client bundle |

## Risks & Assumptions

**Risks**
- QR code points to wrong/inactive table → Mitigation: validate table_number against tables table on page load
- Cart composite key bug merges differently customized items → Mitigation: explicit unit test logic for ADD_ITEM with different add-on combinations
- Hydration mismatch in CartContext → Mitigation: mounted state gate (useEffect pattern from previous projects)
- Razorpay test mode limitations → Mitigation: use Razorpay test keys, document clearly
- Supabase RLS complexity → Mitigation: define policies carefully in Schema.md

**Assumptions**
- Supabase project already created with credentials available
- Razorpay account in test mode with keys available
- Twilio WhatsApp sandbox configured with verified numbers
- Resend domain verified or using Resend's default domain for testing
- Admin user created in Supabase Auth manually before first login