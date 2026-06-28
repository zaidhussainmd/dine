# Design Documentation — Verdant Table

## Design System Description
Fresh, modern, healthy-cafe aesthetic — think a premium juice bar meets minimalist restaurant app. Clean whitespace, natural green tones, rounded corners, soft shadows. The design feels light, trustworthy, and appetite-appealing without being cluttered. Mobile-first since dine-in ordering happens on phones at the table.

## Color Palette

| Token | Value | Usage |
|-------|-------|-------|
| `--color-bg` | `#ffffff` | Page backgrounds, card backgrounds |
| `--color-surface` | `#f4f9f4` | Subtle surface differentiation, input backgrounds, hover states |
| `--color-accent-green` | `#2d8659` | Primary buttons, active states, prices, table badges, primary CTAs |
| `--color-accent-lime` | `#8bc34a` | Secondary highlights, success states, "Order More" buttons, accent icons |
| `--color-text` | `#1c2a1f` | Primary text, headings, body copy |
| `--color-muted` | `#6b7d6e` | Secondary text, placeholders, disabled states, category tab inactive |
| `--color-warning` | `#e8a33d` | Low stock badges, warning alerts, pending payment indicators |

**Design Rules:**
- White/very light green background throughout — fresh, airy, healthy-cafe feel
- Rounded corners on all cards (`rounded-2xl`), soft shadows (`shadow-lg` / `shadow-xl`)
- Green accent on buttons, active states, prices
- Plenty of whitespace, natural and clean typography
- Subtle leaf/organic shapes allowed in hero background only (CSS or SVG, no heavy illustration libraries)
- Fully mobile responsive — mobile is the PRIMARY experience

## Typography

| Role | Font | Weight | Size (Mobile) | Size (Desktop) |
|------|------|--------|---------------|----------------|
| Headings (h1–h3) | Poppins | 600–700 | h1: 32px, h2: 24px, h3: 20px | h1: 48px, h2: 32px, h3: 24px |
| Body | Inter | 400–500 | 16px (minimum to prevent iOS zoom) | 16px |
| Small/Caption | Inter | 400 | 14px | 14px |
| Button | Inter | 600 | 16px | 16px |

**Implementation:** `next/font/google` with `variable: "--font-poppins"` and `variable: "--font-inter"`, `display: "swap"`

## Layout Principles

### Mobile-First (375px–767px) — PRIMARY EXPERIENCE
- Single column layout for all content
- Sticky bottom cart bar once items added (fixed, `bottom-0`, `z-50`)
- Large tap targets: minimum 44x44px, preferably 48x48px
- Form inputs: `font-size: 16px` minimum, generous padding
- Category tabs: horizontal scroll with snap
- Menu items: full-width cards with image, name, description, price, add button

### Tablet (768px–1023px)
- Menu grid: 2 columns (`grid-cols-2`)
- Cart page: side-by-side cart items + summary
- Admin tables: may need contained horizontal scroll

### Desktop (1024px+)
- Public pages: max-width 1280px (`max-w-7xl mx-auto`)
- Menu grid: 3 columns (`grid-cols-3`)
- Admin dashboard: full-width tables, no horizontal scroll needed
- Multi-column layouts for stats, forms

## Component Inventory

### 1. QR Landing Banner
- **Location**: `/order/table/[tableNumber]` top
- **Content**: Leaf icon + "Welcome! You're ordering for Table [T#]"
- **Style**: Green gradient background, white text, rounded-2xl, padding-6
- **Behavior**: Only shows on dine-in pages

### 2. Table Badge (Navbar)
- **Location**: Navbar on dine-in pages
- **Content**: Green badge "Table T#" with table icon
- **Style**: `bg-green-100 text-green-800 px-3 py-1 rounded-full text-sm font-medium`
- **Behavior**: Replaces normal nav links on `/order/table/*` routes

### 3. Menu Item Card
- **Props**: `item`, `onAddClick`, `hasAddOns`
- **Layout**: Image (aspect-square), name, description, price, add button
- **Add-ons**: If `available_addons.length > 0`, clicking "Add" opens modal/drawer instead of direct add
- **Style**: `rounded-2xl overflow-hidden shadow-md hover:shadow-lg transition-shadow bg-white`
- **Image**: Next.js `<Image>` with `fill`, `sizes="100vw"` mobile, `50vw` tablet, `33vw` desktop

### 4. Sticky Cart Bar
- **Position**: Fixed bottom on mobile, appears after first item added
- **Content**: Item count, subtotal, "View Cart" button
- **Animation**: Slide-up from bottom (`translate-y-full` → `translate-y-0`, 300ms ease-out)
- **Style**: `bg-white border-t border-green-100 shadow-xl px-4 py-3`
- **Z-index**: 50 (above content, below modals)

### 5. Order Type Toggle
- **Location**: Homepage hero, below tagline
- **Options**: "Takeaway" | "Delivery" as segmented control
- **Style**: Green accent for active, surface for inactive, rounded-xl
- **Behavior**: Calls `SET_ORDER_SOURCE`, navigates to `/menu`

### 6. Add-on Selection Modal/Drawer
- **Trigger**: Menu item with `available_addons` clicked
- **Mobile**: Full-screen drawer from bottom (`fixed inset-0 z-50`)
- **Desktop**: Centered modal (`max-w-md`)
- **Content**: Checkbox list of add-ons with prices, "Add to Cart" button
- **Composite Key**: Returns `selectedAddOns` array for CartContext

### 7. Admin Order Card (Expanded Row)
- **Trigger**: Click row in orders table
- **Content**: Full order details, items with add-ons as tags, status dropdown
- **Status Options**: Dynamic per `order_source`
- **Style**: `bg-surface rounded-xl p-4 animate-slide-down`

### 8. Status Pipeline Stepper
- **Location**: Order confirmed page, track order page, admin expanded row
- **Steps**: Dynamic per order_source
- **Visual**: Connected circles with lines, active step highlighted green, completed steps checkmarked
- **Animation**: Progress line fills as steps complete (CSS transition)

## Interaction & Animation Guidelines

### Sticky Cart Bar Slide-Up
```css
@keyframes slideUp {
  from { transform: translateY(100%); opacity: 0; }
  to { transform: translateY(0); opacity: 1; }
}
.sticky-cart-bar { animation: slideUp 300ms ease-out; }
```

### Add-on Checkbox Interactions
- Custom styled checkboxes: `w-5 h-5 rounded border-2 border-green-300 checked:bg-green-600 checked:border-green-600`
- Label click toggles checkbox (full row clickable)
- Price updates inline as add-ons selected

### Order Status Pipeline Progress
- Each step: circle + label
- Connecting line: `bg-green-200` default, `bg-green-500` for completed segments
- Active step: `bg-green-600 text-white` with pulse animation
- Transition: `transition-all duration-500` on status change

### Modal/Drawer Transitions
- Backdrop: `bg-black/50` fade-in 200ms
- Content: `translate-y-full` → `translate-y-0` (drawer) or `scale-95` → `scale-100` (modal)
- Spring-like easing: `cubic-bezier(0.34, 1.56, 0.64, 1)`

### Button States
- Primary: `bg-green-700 hover:bg-green-800 active:bg-green-900 text-white`
- Secondary: `bg-surface hover:bg-green-100 text-green-800 border border-green-200`
- Disabled: `opacity-50 cursor-not-allowed`
- Loading: Spinner icon + "Processing..." text, disabled

### Form Input Focus
- `focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent`
- Error: `border-red-400 focus:ring-red-400` with error message below

## Responsive Strategy — Mobile is PRIMARY

### Mobile (375px–767px) — MAIN EXPERIENCE
- Single column menu
- Large tap-friendly add buttons (min 48px height)
- Sticky "View Cart" bar at bottom of screen
- Category tabs: horizontal scroll with `snap-x`
- Checkout forms: full width, minimal typing for dine-in (name + phone only)
- No horizontal scroll on any page
- Form inputs `font-size: 16px` minimum

### Tablet (768px–1023px)
- Menu grid: 2 columns
- Cart page: 2-column layout (items | summary)
- Admin: tables readable, contained horizontal scroll if needed

### Desktop (1024px+)
- Public menu: 3-column grid
- Admin dashboard: full-width table views
- Max content width 1280px on public pages (`max-w-7xl`)

## Accessibility Notes
- Semantic HTML: `<nav>`, `<main>`, `<section>`, `<article>`, `<aside>`
- Color contrast: All text meets WCAG AA (4.5:1 minimum)
- Focus visible: Custom focus rings on all interactive elements
- ARIA labels: Icon-only buttons, status badges, cart count
- Keyboard navigation: All modals trap focus, ESC closes
- Reduced motion: Respect `prefers-reduced-motion` for animations