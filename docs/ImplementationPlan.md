# Implementation Plan — Verdant Table

## Project Milestones (1:1 Mapping to Phases 1–14)

| Phase | Milestone | Description |
|-------|-----------|-------------|
| 0 | Planning & Documentation | All 8 docs created, reviewed, consistent |
| 1 | API Keys Guide | `API_KEYS_GUIDE.md` with exact line numbers |
| 2 | Supabase Setup | Tables, seed data, RLS, `lib/supabase.ts` |
| 3 | Project Setup | Next.js 14 scaffold, dependencies, folder structure |
| 4 | Cart Context + Navbar + Footer | Core state, navigation, hydration gate |
| 5 | Dine-in QR Landing Page | Table validation, welcome banner, menu |
| 6 | Public Homepage + Menu | Hero, OrderTypeToggle, category tabs, menu grid |
| 7 | Cart Page | Cart review, discounts, summary |
| 8 | Checkout Page | Conditional forms, Razorpay integration |
| 9 | Order Confirmed + Tracking | Confirmation pages, status trackers |
| 10 | Admin Panel | Auth, dashboard, orders, menu, tables, QR |
| 11 | Notifications System | WhatsApp (Twilio) + Email (Resend) |
| 12 | QR Code Generation | Admin QR generation + download |
| 13 | Responsive & Performance | Breakpoint testing, Lighthouse optimization |
| 14 | Final Checks | Full verification, tracker update, launch |

---

## Detailed Tasks

### Phase 0: Planning & Documentation

| ID | Task | Priority | Dependency | Complexity | Status |
|----|------|----------|------------|------------|--------|
| 0.1 | Create verdant-table/ root folder | P0 | — | Low | Pending |
| 0.2 | Create PRD.md | P0 | 0.1 | Medium | Pending |
| 0.3 | Create TRD.md | P0 | 0.1 | Medium | Pending |
| 0.4 | Create UserFlows.md | P0 | 0.1 | Medium | Pending |
| 0.5 | Create Design.md | P0 | 0.1 | Medium | Pending |
| 0.6 | Create Schema.md | P0 | 0.1 | Medium | Pending |
| 0.7 | Create ImplementationPlan.md | P0 | 0.1 | Medium | Pending |
| 0.8 | Create TRACKER.md | P0 | 0.1 | Low | Pending |
| 0.9 | Create AgentRules.md | P0 | 0.1 | Low | Pending |
| 0.10 | Review all 8 docs for consistency | P0 | 0.2–0.9 | High | Pending |
| 0.11 | Fix gaps found in review | P0 | 0.10 | Medium | Pending |
| 0.12 | Confirm Phase 0 complete | P0 | 0.11 | Low | Pending |

### Phase 1: API Keys Documentation

| ID | Task | Priority | Dependency | Complexity | Status |
|----|------|----------|------------|------------|--------|
| 1.1 | Create API_KEYS_GUIDE.md with exact line numbers | P0 | 0.12 | Low | Pending |
| 1.2 | Update TRACKER.md | P0 | 1.1 | Low | Pending |

### Phase 2: Supabase Setup

| ID | Task | Priority | Dependency | Complexity | Status |
|----|------|----------|------------|------------|--------|
| 2.1 | Create Supabase project (manual) | P0 | 1.2 | Low | Pending |
| 2.2 | Create `tables` table with RLS | P0 | 2.1 | Medium | Pending |
| 2.3 | Create `menu_items` table with RLS | P0 | 2.1 | Medium | Pending |
| 2.4 | Create `orders` table with RLS | P0 | 2.1 | Medium | Pending |
| 2.5 | Create `discount_codes` table with RLS | P0 | 2.1 | Medium | Pending |
| 2.6 | Seed `tables` with T1–T10 | P0 | 2.2 | Low | Pending |
| 2.7 | Seed `menu_items` with 14 items + add-ons | P0 | 2.3 | Medium | Pending |
| 2.8 | Seed `discount_codes` with FRESH10, WELCOME50 | P0 | 2.5 | Low | Pending |
| 2.9 | Create indexes for performance | P1 | 2.2–2.5 | Low | Pending |
| 2.10 | Create `/lib/supabase.ts` client | P0 | 2.1 | Low | Pending |
| 2.11 | Update TRACKER.md | P0 | 2.10 | Low | Pending |

### Phase 3: Project Setup

| ID | Task | Priority | Dependency | Complexity | Status |
|----|------|----------|------------|------------|--------|
| 3.1 | Scaffold Next.js 14 App Router in verdant-table/ | P0 | 2.11 | Medium | Pending |
| 3.2 | Install dependencies: tailwindcss, lucide-react, @supabase/supabase-js, razorpay, resend, twilio, qrcode.react | P0 | 3.1 | Low | Pending |
| 3.3 | Configure Poppins + Inter via next/font/google | P0 | 3.1 | Low | Pending |
| 3.4 | Create globals.css with color variables | P0 | 3.1 | Low | Pending |
| 3.5 | Create .env.local with all placeholders | P0 | 3.1 | Low | Pending |
| 3.6 | Create folder structure (app, components, lib, api) | P0 | 3.1 | Low | Pending |
| 3.7 | Update TRACKER.md | P0 | 3.6 | Low | Pending |

### Phase 4: Cart Context, Navbar, Footer

| ID | Task | Priority | Dependency | Complexity | Status |
|----|------|----------|------------|------------|--------|
| 4.1 | Build CartContext.tsx with exact CartState/CartItem shapes | P0 | 3.7 | High | Pending |
| 4.2 | Implement composite key logic (id + selectedAddOns) | P0 | 4.1 | High | Pending |
| 4.3 | Implement reducers: SET_ORDER_SOURCE, ADD_ITEM, REMOVE_ITEM, UPDATE_QUANTITY, CLEAR_CART | P0 | 4.1 | High | Pending |
| 4.4 | **HYDRATION GATE**: Add mounted state gate via useEffect to prevent hydration mismatch | P0 | 4.1 | **Critical** | Pending |
| 4.5 | Persist to localStorage under "verdant_table_cart" | P0 | 4.1 | Medium | Pending |
| 4.6 | CLEAR_CART preserves orderSource + tableNumber | P0 | 4.3 | Medium | Pending |
| 4.7 | Build OrderTypeToggle.tsx | P0 | 4.1 | Medium | Pending |
| 4.8 | Build Navbar.tsx (dine-in badge vs public nav) | P0 | 4.1 | Medium | Pending |
| 4.9 | Build Footer.tsx | P0 | 4.1 | Low | Pending |
| 4.10 | Update TRACKER.md | P0 | 4.9 | Low | Pending |

### Phase 5: Dine-in QR Landing Page

| ID | Task | Priority | Dependency | Complexity | Status |
|----|------|----------|------------|------------|--------|
| 5.1 | Create `/app/order/table/[tableNumber]/page.tsx` | P0 | 4.10 | High | Pending |
| 5.2 | Validate tableNumber against Supabase on load | P0 | 5.1 | High | Pending |
| 5.3 | Show friendly error for invalid/inactive table | P0 | 5.2 | Medium | Pending |
| 5.4 | Call SET_ORDER_SOURCE('dine_in', tableNumber) | P0 | 5.1 | Medium | Pending |
| 5.5 | Welcome banner with table number + leaf icon | P0 | 5.1 | Low | Pending |
| 5.6 | Reuse MenuItemCard component for menu display | P0 | 5.1 | Medium | Pending |
| 5.7 | Sticky cart bar appears after first item | P0 | 5.1 | Medium | Pending |
| 5.8 | Update TRACKER.md | P0 | 5.7 | Low | Pending |

### Phase 6: Public Homepage + Menu Page

| ID | Task | Priority | Dependency | Complexity | Status |
|----|------|----------|------------|------------|--------|
| 6.1 | Build `/app/page.tsx` with hero, tagline, OrderTypeToggle | P0 | 4.10 | High | Pending |
| 6.2 | Hero: green gradient + organic leaf shapes (CSS/SVG) | P0 | 6.1 | Medium | Pending |
| 6.3 | Feature highlights: Locally Sourced, Made Fresh Daily, Healthy & Delicious | P0 | 6.1 | Low | Pending |
| 6.4 | Footer CTA: "Dining with us? Scan QR..." | P0 | 6.1 | Low | Pending |
| 6.5 | Build `/app/menu/page.tsx` with category tabs | P0 | 4.10 | High | Pending |
| 6.6 | Fetch menu_items from Supabase | P0 | 6.5 | Medium | Pending |
| 6.7 | Responsive grid: 1 col mobile, 2 tablet, 3 desktop | P0 | 6.5 | Medium | Pending |
| 6.8 | MenuItemCard: add-on modal/drawer for items with addons | P0 | 6.5 | High | Pending |
| 6.9 | Sticky cart bar on mobile | P0 | 6.5 | Medium | Pending |
| 6.10 | Update TRACKER.md | P0 | 6.9 | Low | Pending |

### Phase 7: Cart Page

| ID | Task | Priority | Dependency | Complexity | Status |
|----|------|----------|------------|------------|--------|
| 7.1 | Build `/app/cart/page.tsx` | P0 | 4.10 | High | Pending |
| 7.2 | Order type badge at top (Table T# / Takeaway / Delivery) | P0 | 7.1 | Medium | Pending |
| 7.3 | Cart items: thumbnail, name, add-on tags, qty controls (composite key), line total, remove | P0 | 7.1 | High | Pending |
| 7.4 | Empty cart state with "Browse Menu" button | P0 | 7.1 | Low | Pending |
| 7.5 | Order summary: subtotal, delivery charge (delivery only, ₹40 free > ₹500), discount field, total | P0 | 7.1 | Medium | Pending |
| 7.6 | Discount codes: FRESH10 (10%), WELCOME50 (₹50 fixed) | P0 | 7.5 | Medium | Pending |
| 7.7 | "Proceed to Checkout" button | P0 | 7.1 | Low | Pending |
| 7.8 | Update TRACKER.md | P0 | 7.7 | Low | Pending |

### Phase 8: Checkout Page

| ID | Task | Priority | Dependency | Complexity | Status |
|----|------|----------|------------|------------|--------|
| 8.1 | Build `/app/checkout/page.tsx` with conditional sections | P0 | 7.8 | High | Pending |
| 8.2 | Dine-in: table confirmation (read-only), Name + Phone, payment choice (Pay at Table / Pay Now Online) | P0 | 8.1 | High | Pending |
| 8.3 | Takeaway: Name, Phone, Email, Pickup time selector | P0 | 8.1 | Medium | Pending |
| 8.4 | Delivery: Name, Phone, Email, Address, PIN code (6-digit validation) | P0 | 8.1 | High | Pending |
| 8.5 | Razorpay flow: /api/create-order → checkout modal → /api/verify-payment | P0 | 8.1 | High | Pending |
| 8.6 | Pay at Table: saves order directly, payment_status=pay_at_table, redirects to confirmed | P0 | 8.2 | Medium | Pending |
| 8.7 | Discount field in checkout summary | P0 | 8.1 | Medium | Pending |
| 8.8 | Create `/api/create-order/route.ts` | P0 | 8.5 | High | Pending |
| 8.9 | Create `/api/verify-payment/route.ts` with signature verification | P0 | 8.5 | High | Pending |
| 8.10 | Update TRACKER.md | P0 | 8.9 | Low | Pending |

### Phase 9: Order Confirmed + Tracking

| ID | Task | Priority | Dependency | Complexity | Status |
|----|------|----------|------------|------------|--------|
| 9.1 | Build `/app/order-confirmed/[orderNumber]/page.tsx` | P0 | 8.10 | High | Pending |
| 9.2 | Fetch order from Supabase by order_number | P0 | 9.1 | Medium | Pending |
| 9.3 | Animated CSS checkmark | P0 | 9.1 | Low | Pending |
| 9.4 | Dine-in: "Order sent to kitchen for Table [T#]" + "Order More" button | P0 | 9.1 | Medium | Pending |
| 9.5 | Takeaway: "Ready for pickup at [time]" + WhatsApp button | P0 | 9.1 | Medium | Pending |
| 9.6 | Delivery: "On its way!" + estimated time + WhatsApp button | P0 | 9.1 | Medium | Pending |
| 9.7 | Status tracker stepper (dynamic per order_source) | P0 | 9.1 | High | Pending |
| 9.8 | Build `/app/track-order/page.tsx` with order number input | P0 | 9.1 | Medium | Pending |
| 9.9 | Update TRACKER.md | P0 | 9.8 | Low | Pending |

### Phase 10: Admin Panel

| ID | Task | Priority | Dependency | Complexity | Status |
|----|------|----------|------------|------------|--------|
| 10.1 | Build `/app/admin/page.tsx` — Supabase Auth login | P0 | 3.7 | Medium | Pending |
| 10.2 | Build `/app/admin/dashboard/page.tsx` — protected, stats, recent orders | P0 | 10.1 | High | Pending |
| 10.3 | Build `/app/admin/orders/page.tsx` — tabs, polling (10s), badges, status dropdown | P0 | 10.1 | High | Pending |
| 10.4 | Status dropdown options dynamic per order_source | P0 | 10.3 | Medium | Pending |
| 10.5 | WhatsApp trigger on status update (takeaway/delivery only) | P0 | 10.3 | Medium | Pending |
| 10.6 | Build `/app/admin/menu/page.tsx` — CRUD, add-ons, stock toggle | P0 | 10.1 | High | Pending |
| 10.7 | Build `/app/admin/tables/page.tsx` — list, QR modal, download PNG, add table | P0 | 10.1 | High | Pending |
| 10.8 | Create `/api/admin/update-order-status/route.ts` | P0 | 10.3 | Medium | Pending |
| 10.9 | Create `/api/admin/generate-qr/route.ts` | P0 | 10.7 | Medium | Pending |
| 10.10 | Update TRACKER.md | P0 | 10.9 | Low | Pending |

### Phase 11: Notifications System

| ID | Task | Priority | Dependency | Complexity | Status |
|----|------|----------|------------|------------|--------|
| 11.1 | Create `/lib/notifications.ts` with WhatsApp + Email functions | P0 | 2.1 | High | Pending |
| 11.2 | WhatsApp to restaurant: new dine-in order template | P0 | 11.1 | Medium | Pending |
| 11.3 | WhatsApp to restaurant: new takeaway/delivery order template | P0 | 11.1 | Medium | Pending |
| 11.4 | WhatsApp to customer: status update (takeaway/delivery only) | P0 | 11.1 | Medium | Pending |
| 11.5 | Email via Resend: customer confirmation (takeaway/delivery) | P0 | 11.1 | Medium | Pending |
| 11.6 | Email via Resend: restaurant notification (all types) | P0 | 11.1 | Medium | Pending |
| 11.7 | Create `/api/send-notifications/route.ts` | P0 | 11.1 | Medium | Pending |
| 11.8 | Integrate notifications in verify-payment + update-order-status | P0 | 11.7 | High | Pending |
| 11.9 | Update TRACKER.md | P0 | 11.8 | Low | Pending |

### Phase 12: QR Code Generation System

| ID | Task | Priority | Dependency | Complexity | Status |
|----|------|----------|------------|------------|--------|
| 12.1 | Implement `/api/admin/generate-qr/route.ts` | P0 | 10.9 | Medium | Pending |
| 12.2 | Generate URL: NEXT_PUBLIC_APP_URL/order/table/[table_number] | P0 | 12.1 | Low | Pending |
| 12.3 | Return data for qrcode.react client-side rendering | P0 | 12.1 | Low | Pending |
| 12.4 | Test QR render at 300x300px minimum, high contrast | P0 | 12.3 | Medium | Pending |
| 12.5 | Download as PNG button in admin tables page | P0 | 12.3 | Medium | Pending |
| 12.6 | Update TRACKER.md | P0 | 12.5 | Low | Pending |

### Phase 13: Responsive & Performance Optimization

| ID | Task | Priority | Dependency | Complexity | Status |
|----|------|----------|------------|------------|--------|
| 13.1 | Mobile (375px) testing — HIGHEST PRIORITY | P0 | 12.6 | High | Pending |
| 13.2 | Verify: single column menu, sticky cart bar, thumb-friendly add-ons, no horizontal scroll, 16px inputs | P0 | 13.1 | High | Pending |
| 13.3 | Tablet (768px) testing — 2-col menu, admin contained scroll | P0 | 13.1 | Medium | Pending |
| 13.4 | Desktop (1440px) testing — 3-col menu, full admin tables, max-width 1280px | P0 | 13.1 | Medium | Pending |
| 13.5 | Performance: Next.js Image everywhere, priority on hero only | P0 | 13.1 | Medium | Pending |
| 13.6 | Fonts via next/font/google, display: swap | P0 | 3.3 | Low | Pending |
| 13.7 | Admin polling capped at 10s with cleanup | P0 | 10.3 | Low | Pending |
| 13.8 | No hydration warnings (mounted gate verified) | P0 | 4.4 | Critical | Pending |
| 13.9 | No unused imports, console errors | P0 | 13.1 | Low | Pending |
| 13.10 | SEO: meta tags on public pages, alt text, one h1 per page | P1 | 13.1 | Low | Pending |
| 13.11 | Lighthouse mobile ≥ 80, desktop ≥ 90 | P0 | 13.1 | High | Pending |
| 13.12 | Update TRACKER.md | P0 | 13.11 | Low | Pending |

### Phase 14: Final Checks

| ID | Task | Priority | Dependency | Complexity | Status |
|----|------|----------|------------|------------|--------|
| 14.1 | Verify all 8 docs in docs/ exist and consistent | P0 | 0.12 | Medium | Pending |
| 14.2 | Verify API_KEYS_GUIDE.md line numbers correct | P0 | 1.1 | Low | Pending |
| 14.3 | Verify TRACKER.md fully up to date | P0 | 13.12 | Low | Pending |
| 14.4 | Functional: QR validation, SET_ORDER_SOURCE, composite key, dine-in Pay at Table, Razorpay required for takeaway/delivery, Razorpay verification, orders save with correct order_source, admin tabs filter correctly, polling 10s, WhatsApp fires correctly, QR generation scannable, tracking works, discount codes work, PIN 6-digit validation, CLEAR_CART preserves table context | P0 | 13.12 | Critical | Pending |
| 14.5 | Mobile (375px) thorough test: no overflow, sticky cart works, add-on selector thumb-friendly, dine-in checkout < 30s typing | P0 | 13.2 | Critical | Pending |
| 14.6 | Desktop (1440px): admin fully usable, public 3-col grid | P0 | 13.4 | Medium | Pending |
| 14.7 | Performance: no plain <img>, no console errors/hydration warnings, Lighthouse scores met | P0 | 13.11 | Critical | Pending |
| 14.8 | TRACKER.md reflects 100% completion, all tasks complete, bugs documented | P0 | 14.3 | Low | Pending |
| 14.9 | Run dev server, confirm localhost:3000 live | P0 | 14.8 | Low | Pending |
| 14.10 | Manual test: QR scan simulation (/order/table/T1), takeaway/delivery flow (homepage) | P0 | 14.9 | Critical | Pending |

---

## Risks & Mitigations

| Risk | Impact | Likelihood | Mitigation |
|------|--------|------------|------------|
| QR code points to wrong/inactive table | High | Medium | Validate table_number against `tables` table on page load, show friendly error if not found or `is_active=false` |
| Cart composite key bug merges differently customized items | High | Medium | Explicit unit test logic for ADD_ITEM with different add-on combinations (same id, different add-ons = separate lines) |
| Hydration mismatch in CartContext | High | High | **Mounted state gate** (useEffect pattern): `const [mounted, setMounted] = useState(false); useEffect(() => setMounted(true), []);` — only render cart-dependent UI after mounted |
| Razorpay test mode limitations | Medium | Low | Use Razorpay test keys, document in API_KEYS_GUIDE, test with test card numbers |
| Supabase RLS complexity blocks staff access | Medium | Medium | Define policies carefully in Schema.md, test with anon + authenticated roles |
| WhatsApp sandbox number limitations | Medium | Medium | Use Twilio sandbox with verified numbers, document in API_KEYS_GUIDE |
| Mobile performance < 80 Lighthouse | High | Medium | Optimize images, reduce JS bundle, prioritize critical CSS, test early and often |
| Admin polling causes excessive Supabase reads | Low | Low | Cap at 10s, cleanup interval on unmount, consider `select` with specific columns |

---

## Hydration Mismatch Mitigation (Explicit Task)

**Task 4.4 (Critical)**: The CartContext must implement a mounted state gate to prevent hydration mismatches when reading from localStorage on initial render.

```typescript
// In CartProvider
const [mounted, setMounted] = useState(false);

useEffect(() => {
  setMounted(true);
  // Read from localStorage here
  const stored = localStorage.getItem('verdant_table_cart');
  if (stored) {
    try {
      const parsed = JSON.parse(stored);
      // Validate shape, hydrate state
    } catch {}
  }
}, []);

// In components using cart:
if (!mounted) return <Skeleton />; // or null
// Render cart count, badge, etc.
```

This pattern has caused issues in previous projects — **do not skip this task**.