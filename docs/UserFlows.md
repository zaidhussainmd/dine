# User Flow Documentation — Verdant Table

## 1. Dine-in Flow

```mermaid
flowchart TD
    A[Customer sits at table] --> B[Scans QR code on table]
    B --> C{Valid table?}
    C -->|No| D[Show friendly error: "This table link seems invalid or inactive. Please ask our staff for assistance."]
    D --> E[Contact info displayed]
    C -->|Yes| F[/order/table/[tableNumber]/ loads]
    F --> G[SET_ORDER_SOURCE('dine_in', tableNumber)]
    G --> H[Welcome banner: "Welcome! You're ordering for Table [T#]"]
    H --> I[Browse menu by category]
    I --> J[Select item]
    J --> K{Item has add-ons?}
    K -->|Yes| L[Open add-on selection modal/drawer]
    L --> M[Customer selects add-ons]
    M --> N[ADD_ITEM with composite key]
    K -->|No| N
    N --> O[Sticky cart bar appears: "View Cart (X items) — ₹XXX"]
    O --> P{Order more?}
    P -->|Yes| I
    P -->|No| Q[Click View Cart → /cart]
    Q --> R[Review cart, apply discount code]
    R --> S[Proceed to Checkout → /checkout]
    S --> T[Contact: Name + Phone only]
    T --> U{Payment choice}
    U -->|Pay at Table| V[Place Order → payment_method=pay_at_table, payment_status=pay_at_table]
    U -->|Pay Now Online| W[Razorpay flow]
    V --> X[Save order to Supabase: order_status=received]
    W --> Y[/api/create-order → Razorpay order]
    Y --> Z[Razorpay checkout modal]
    Z --> AA{Payment success?}
    AA -->|No| AB[Show error + retry button]
    AB --> W
    AA -->|Yes| AC[/api/verify-payment → verify signature]
    AC --> AD[Update payment_status=paid, order_status=received]
    AD --> AE[Trigger notifications: WhatsApp to restaurant]
    X --> AE
    AE --> AF[CLEAR_CART: preserves orderSource + tableNumber]
    AF --> AG[Redirect to /order-confirmed/[orderNumber]]
    AG --> AH[Confirmation: "Your order sent to kitchen for Table [T#]"]
    AH --> AI[Button: "Order More" → back to table menu]
```

## 2. Takeaway/Delivery Flow

```mermaid
flowchart TD
    A[Customer visits homepage /] --> B[Hero + OrderTypeToggle]
    B --> C{Select order type}
    C -->|Takeaway| D[SET_ORDER_SOURCE('takeaway', null)]
    C -->|Delivery| E[SET_ORDER_SOURCE('delivery', null)]
    D --> F[Navigate to /menu]
    E --> F
    F --> G[Browse menu with category tabs]
    G --> H[Select item]
    H --> I{Item has add-ons?}
    I -->|Yes| J[Open add-on selection modal/drawer]
    J --> K[Customer selects add-ons]
    K --> L[ADD_ITEM with composite key]
    I -->|No| L
    L --> M[Sticky cart bar appears]
    M --> N{Order more?}
    N -->|Yes| G
    N -->|No| O[Click View Cart → /cart]
    O --> P[Review cart, apply discount code]
    P --> Q[Proceed to Checkout → /checkout]
    Q --> R{orderSource?}
    R -->|Takeaway| S[Contact: Name, Phone, Email + Pickup time]
    R -->|Delivery| T[Contact: Name, Phone, Email + Full address + PIN code (6 digits)]
    S --> U[Razorpay payment required]
    T --> U
    U --> V[/api/create-order → Razorpay order]
    V --> W[Razorpay checkout modal]
    W --> X{Payment success?}
    X -->|No| Y[Show error + retry]
    Y --> V
    X -->|Yes| Z[/api/verify-payment → verify signature]
    Z --> AA[Update payment_status=paid, order_status=received]
    AA --> AB[Trigger notifications: WhatsApp to restaurant + WhatsApp to customer + Email to customer]
    AB --> AC[CLEAR_CART: clears all including orderSource]
    AC --> AD[Redirect to /order-confirmed/[orderNumber]]
    AD --> AE[Confirmation with pickup/delivery details + Track button]
```

## 3. Staff/Admin Flow

```mermaid
flowchart TD
    A[Staff visits /admin] --> B[Supabase Auth login]
    B --> C{Valid credentials?}
    C -->|No| D[Show error]
    C -->|Yes| E[Redirect to /admin/dashboard]
    E --> F[Stats: Today's Orders, Pending, Revenue, Active Tables]
    F --> G[Recent 10 orders]
    G --> H[Navigate to /admin/orders]
    H --> I[Tabs: All | Dine-In | Takeaway | Delivery]
    I --> J[Polling every 10 seconds: refetch orders]
    J --> K[Orders table with badges]
    K --> L{Click order}
    L --> M[Expand: full details, items with add-ons]
    M --> N[Update order_status dropdown]
    N --> O{order_source?}
    O -->|dine_in| P[Options: Received, Preparing, Ready, Served]
    O -->|takeaway| Q[Options: Received, Preparing, Ready for Pickup]
    O -->|delivery| R[Options: Received, Preparing, Out for Delivery, Delivered]
    P --> S[Save status → Supabase]
    Q --> S
    R --> S
    S --> T{order_source takeaway/delivery?}
    T -->|Yes| U[Trigger WhatsApp to customer: "Your order VT#### is now [status]"]
    T -->|No| V[No customer notification - they're at table]
    S --> W[Polling refresh shows updated status]
```

## 4. Error Flow: Invalid/Expired Table QR Code

```mermaid
flowchart TD
    A[Customer scans QR / visits /order/table/T99] --> B[Page loads]
    B --> C[validate tableNumber against Supabase tables table]
    C --> D{Table exists AND is_active=true?}
    D -->|No| E[Show error state]
    E --> F["This table link seems invalid or inactive. Please ask our staff for assistance."]
    F --> G[Display restaurant contact: Phone, WhatsApp, Address]
    G --> H[Button: "Try Another Table" → redirects to homepage]
    D -->|Yes| I[Normal dine-in flow]
```

## 5. Error Flow: Empty Cart Blocks Checkout

```mermaid
flowchart TD
    A[Customer clicks "Proceed to Checkout" or visits /checkout directly] --> B[CartContext: items.length === 0?]
    B -->|Yes| C[Redirect to /cart or /menu with message: "Your cart is empty. Add items to continue."]
    B -->|No| D[Allow checkout flow]
    C --> E[Customer adds items]
    E --> D
```

## 6. Error Flow: Invalid Discount Code

```mermaid
flowchart TD
    A[Customer enters discount code at cart or checkout] --> B[Apply button clicked]
    B --> C[Validate against discount_codes table: code exists, active=true]
    C --> D{Valid?}
    D -->|No| E[Show red error: "Invalid or expired discount code"]
    E --> F[Clear discount field, keep cart intact]
    D -->|Yes| G[Apply discount: calculate discountValue + discountType]
    G --> H[Update CartContext: discountCode, discountValue, discountType]
    H --> I[Recalculate totals]
```

## 7. Edge Case: Second Round Ordering (Dine-in)

```mermaid
flowchart TD
    A[Customer completes first dine-in order] --> B[CLEAR_CART called]
    B --> C[Preserves: orderSource='dine_in', tableNumber='T5']
    C --> D[Redirect to /order-confirmed/VT0001]
    D --> E[Customer clicks "Order More"]
    E --> F[Navigate to /order/table/T5]
    F --> G[Page loads, validates table T5]
    G --> H[SET_ORDER_SOURCE('dine_in', 'T5') - already set but idempotent]
    H --> I[CartContext loads from localStorage: items=[], tableNumber='T5']
    I --> J[Welcome banner shows: "Welcome! You're ordering for Table T5"]
    J --> K[Customer browses menu, adds new items]
    K --> L[New order placed with same table context]
    L --> M[Order tagged with Table T5 in kitchen/dashboard]
```

## Summary of Key Flow Differences

| Aspect | Dine-in | Takeaway | Delivery |
|--------|---------|----------|----------|
| Entry Point | QR scan → `/order/table/[tableNumber]` | Homepage → Takeaway button | Homepage → Delivery button |
| Table Context | Auto-filled via QR, validated | None | None |
| Contact Fields | Name + Phone only | Name, Phone, Email + Pickup time | Name, Phone, Email + Address + PIN (6 digits) |
| Payment | Optional: Pay at Table OR Pay Now | Required: Razorpay | Required: Razorpay |
| Delivery Charge | N/A | N/A | ₹40 (free > ₹500) |
| Customer Notifications | None (physically present) | WhatsApp on status change | WhatsApp on status change |
| Status Pipeline | Received → Preparing → Ready → Served | Received → Preparing → Ready for Pickup | Received → Preparing → Out for Delivery → Delivered |
| Cart After Order | Preserves table context | Fully cleared | Fully cleared |