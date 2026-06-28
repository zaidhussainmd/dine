# Technical Requirements Document — Verdant Table

## System Overview
Verdant Table is a Next.js 14 (App Router) restaurant ordering platform with two distinct order flows converging into a single Supabase database. The system handles dine-in QR ordering (no upfront payment required) and takeaway/delivery ordering (Razorpay payment required), unified in one admin dashboard.

## Architecture Overview

```mermaid
graph TD
    A[Dine-in Customer] -->|Scans QR| B[/order/table/[tableNumber]/]
    C[Takeaway/Delivery Customer] -->|Visits Site| D[/page.tsx → /menu/]
    B --> E[CartContext: SET_ORDER_SOURCE dine_in]
    D --> F[OrderTypeToggle: SET_ORDER_SOURCE takeaway/delivery]
    E --> G[Add Items → Cart]
    F --> G
    G --> H[Checkout Page]
    H -->|Dine-in: Pay at Table| I[Create Order: payment_status=pay_at_table]
    H -->|Dine-in: Pay Now / Takeaway / Delivery| J[Razorpay Flow]
    J --> K[/api/create-order → Razorpay Order]
    K --> L[Razorpay Checkout Modal]
    L -->|Success| M[/api/verify-payment]
    M --> N[Update payment_status=paid, order_status=received]
    N --> O[Trigger Notifications]
    O --> P[Clear Cart (preserve table context if dine_in)]
    P --> Q[/order-confirmed/[orderNumber]]
    
    I --> R[(Supabase orders table)]
    N --> R
    R --> S[Admin Dashboard: Polling every 10s]
    S --> T[Tabs: All | Dine-In | Takeaway | Delivery]
    T --> U[Update Status → WhatsApp (takeaway/delivery only)]
```

**Critical Architecture Decision**: Dine-in orders and takeaway/delivery orders are stored in the SAME orders table, differentiated by an `order_source` column ('dine_in' | 'takeaway' | 'delivery'). This allows the admin dashboard to query a single table and filter/tab between order types, rather than maintaining two separate schemas.

## Technology Choices with Justification

| Layer | Choice | Justification |
|-------|--------|---------------|
| Framework | Next.js 14 App Router | Server components, streaming, built-in API routes, optimal for SEO on public pages |
| Styling | Tailwind CSS only | Utility-first, no runtime overhead, consistent design system, tree-shakable |
| Database | Supabase (hosted Postgres) | Managed Postgres, Auth, Storage, Realtime, RLS — zero infrastructure |
| Auth | Supabase Auth | Email/password for staff only, integrates with RLS, no custom auth needed |
| Payment | Razorpay | Indian market leader, UPI/card/wallet support, test mode, webhook verification |
| Notifications | Twilio WhatsApp + Resend | WhatsApp for instant restaurant/customer alerts, Email for confirmations |
| QR Generation | qrcode.react | Client-side rendering, no server dependency, high-quality SVG/PNG output |
| Fonts | next/font/google (Poppins + Inter) | Self-hosted, zero layout shift, font-display: swap |
| Icons | lucide-react | Tree-shakable, consistent stroke weight, React-native |

## Frontend Requirements

### Pages & Routes
| Route | Purpose | Auth Required |
|-------|---------|---------------|
| `/` | Public homepage with OrderTypeToggle | No |
| `/menu` | Takeaway/delivery menu with category tabs | No |
| `/order/table/[tableNumber]` | Dine-in QR landing, validates table | No |
| `/cart` | Cart review, discount codes, proceed to checkout | No |
| `/checkout` | Conditional forms per order_source, payment | No |
| `/order-confirmed/[orderNumber]` | Confirmation + status tracker | No |
| `/track-order` | Order lookup by order number | No |
| `/admin` | Login page (Supabase Auth) | No |
| `/admin/dashboard` | Stats + recent orders | Yes (staff) |
| `/admin/orders` | Tabbed orders table, polling, status updates | Yes (staff) |
| `/admin/menu` | Menu CRUD, add-ons, stock toggle | Yes (admin) |
| `/admin/tables` | Table CRUD, QR generation, download | Yes (admin) |

### Responsive Breakpoints (Mobile-First)
- **375px–767px (Mobile — PRIMARY)**: Single column menu, sticky cart bar, large tap targets
- **768px–1023px (Tablet)**: 2-column menu grid
- **1024px+ (Desktop)**: 3-column menu grid, full admin tables

## State Management & Data Flow

### Cart Shape (Exact — No Deviation)

```typescript
interface CartItem {
  id: string;              // generated from menu item slug
  name: string;
  price: number;
  quantity: number;
  image: string;
  selectedAddOns: string[]; // e.g. ["extra_cheese", "no_onion"]
}

interface CartState {
  items: CartItem[];
  orderSource: 'dine_in' | 'takeaway' | 'delivery';
  tableNumber: string | null; // only set when orderSource is 'dine_in'
  discountCode: string | null;
  discountValue: number;
  discountType: 'percentage' | 'fixed' | null;
}
```

### Cart Item Identity Rule (Explicit)
Cart items are uniquely identified by a **COMPOSITE KEY** of `id + selectedAddOns` (the add-ons array sorted and joined into a string for comparison). The `ADD_ITEM` action must check this composite key — if a matching id AND identical add-on combination already exists in the cart, increment that item's quantity instead of creating a duplicate entry. The same menu item with two DIFFERENT add-on selections must appear as two separate line items. `REMOVE_ITEM` and `UPDATE_QUANTITY` must also operate using this same composite key, never by id alone.

### Action Reducers

| Action | Payload | Behavior |
|--------|---------|----------|
| `SET_ORDER_SOURCE` | `{ orderSource, tableNumber? }` | Sets orderSource and tableNumber (called once when QR scanned, or when user picks Takeaway/Delivery) |
| `ADD_ITEM` | `{ item, selectedAddOns }` | Uses composite key (id + selectedAddOns). Increments quantity if match, else adds new entry |
| `REMOVE_ITEM` | `{ id, selectedAddOns }` | Removes by composite key |
| `UPDATE_QUANTITY` | `{ id, selectedAddOns, quantity }` | Updates by composite key. If quantity ≤ 0, removes item |
| `CLEAR_CART` | — | Resets items, discountCode, discountValue, discountType. **Preserves** orderSource and tableNumber |

### Synchronization
A `useEffect` hook inside `CartProvider` must write the current cart state to `localStorage` under key `"verdant_table_cart"` on every change, and read from `localStorage` on initial mount. Add a **"mounted" state gate** using `useEffect` to prevent hydration mismatch warnings — do not render cart-dependent UI until `mounted` is true.

```typescript
// Pattern for hydration gate
const [mounted, setMounted] = useState(false);
useEffect(() => { setMounted(true); }, []);
// Only render cart count/badge after mounted === true
```

## Security Requirements
- **Supabase RLS**: All tables have Row Level Security enabled
- **Auth**: Staff-only access to `/admin/*` routes via Supabase Auth session check
- **Payment**: Razorpay signature verification server-side in `/api/verify-payment`
- **Environment**: All secrets in `.env.local`, never committed. `API_KEYS_GUIDE.md` documents exact line numbers
- **Validation**: Server-side validation for all API routes (discount codes, PIN codes, order data)

## Performance Requirements
- Mobile Lighthouse ≥ 80, Desktop ≥ 90
- Next.js `<Image>` everywhere with `priority={true}` only on hero
- Fonts via `next/font/google` with `display: swap`
- Admin polling capped at 10 seconds (setInterval + cleanup)
- No hydration warnings (mounted state gate)
- Code splitting via App Router (automatic per route)

## API Strategy
All API routes under `/app/api/` using Next.js Route Handlers:
- `POST /api/create-order` — Creates Razorpay order + saves pending order to Supabase
- `POST /api/verify-payment` — Verifies Razorpay signature, updates order, triggers notifications
- `POST /api/send-notifications` — Sends WhatsApp (Twilio) + Email (Resend)
- `PATCH /api/admin/update-order-status` — Updates order_status, triggers customer WhatsApp if takeaway/delivery
- `POST /api/admin/generate-qr` — Returns QR code data URL for table number

## Authentication Strategy
- **Supabase Auth** with email/password
- Only staff/admin users exist in Auth (no customer accounts)
- Middleware or layout-level session check protects `/admin/*` routes
- Service role key used only in server-side API routes (never client)

## Deployment Strategy
- **Vercel**: Frontend + API routes (auto-deploy on push)
- **Supabase**: Database, Auth, Storage (hosted)
- **Environment Variables**: Configured in Vercel dashboard (copied from `.env.local`)
- **Domains**: `vercel.app` for demo, custom domain optional

## Testing Strategy

| Level | Tool | Scope |
|-------|------|-------|
| Unit | Vitest | CartContext reducers (composite key logic), discount calculations, PIN validation |
| Integration | Playwright | Full dine-in flow, takeaway/delivery flow, admin dashboard |
| Visual | Manual | 3 breakpoints (375px, 768px, 1440px), mobile PRIMARY |
| Lighthouse | CI/Manual | Performance, Accessibility, Best Practices, SEO |
| Smoke | Manual | QR scan simulation, Razorpay test payment, WhatsApp delivery |

**Critical Test Cases for Cart Composite Key:**
1. Add "Bowl" with `["extra_cheese"]` → 1 line item
2. Add "Bowl" with `["extra_cheese"]` again → quantity becomes 2
3. Add "Bowl" with `["no_onion"]` → separate line item (different add-ons)
4. Add "Bowl" with `[]` (no add-ons) → separate line item
5. Remove by composite key removes only that specific combination