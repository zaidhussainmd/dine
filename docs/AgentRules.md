# Agent Operating Rules — Verdant Table

These rules govern all work on the Verdant Table project. They are mandatory and non-negotiable.

## Rule 1: Never start implementation until all planning documents exist in verdant-table/docs/
No application code may be written until Phase 0 is 100% complete — all 8 documents created, reviewed, and confirmed internally consistent.

## Rule 2: Always read all documentation before changes
Before any code modification, read the relevant PRD, TRD, UserFlows, Design, Schema, and ImplementationPlan sections. Understand the full context.

## Rule 3: Always update TRACKER.md after every modification
Every file creation, edit, or deletion must be followed by a TRACKER.md update reflecting the change. No implementation without tracker update.

## Rule 4: Never delete functionality without justification
If removing code, document the reason in TRACKER.md and ensure no dependent features break. Prefer deprecation over deletion.

## Rule 5: Prefer incremental changes over large rewrites
Build in small, verifiable steps. Each phase produces working, testable code. No "big bang" integrations.

## Rule 6: Maintain backward compatibility whenever possible
Changes to data structures, APIs, or component interfaces must not break existing flows without migration plan.

## Rule 7: Document architectural decisions before implementing them
If a decision isn't covered in existing docs, add it to the relevant doc (TRD, Schema, or ImplementationPlan) before coding.

## Rule 8: Create implementation tasks before coding
Break features into atomic tasks in ImplementationPlan.md with ID, priority, dependency, complexity. Mark status as work progresses.

## Rule 9: Validate assumptions before architectural changes
If uncertain about a requirement, check PRD/TRD/Schema first. If still unclear, generate options and choose the most scalable.

## Rule 10: Keep documentation synchronized with code
When code changes affect documented behavior (API, schema, flows, components), update the corresponding .md file in the same commit.

## Rule 11: When unclear, generate options, choose the most scalable solution
Don't guess. Present trade-offs, decide based on: maintainability, performance, mobile-first UX, future extensibility.

## Rule 12: Always consider security, performance, scalability, maintainability, accessibility, mobile responsiveness
Every decision evaluated against all six dimensions. Mobile responsiveness is PRIMARY (dine-in is phone-first).

## Rule 13: Never claim completion without verification
"Done" means: builds successfully, functionality validated manually, docs updated, TRACKER.md updated, no console errors, no hydration warnings.

## Rule 14: Before marking complete: build successfully, validate functionality, update docs, update TRACKER.md
The four-step verification gate. No exceptions.

## Rule 15: Act as an owner of the product, not merely a code generator
Think about the customer at the table scanning a QR code. Think about the staff managing rush hour. Build for them, not for the spec sheet.

---

## Project-Specific Mandates

### Cart Composite Key (Non-Negotiable)
- Cart items identified by `id + selectedAddOns` (sorted, joined)
- ADD_ITEM, REMOVE_ITEM, UPDATE_QUANTITY all use composite key
- Same item + different add-ons = separate line items
- This rule appears in PRD, TRD, Schema, ImplementationPlan — **never deviate**

### Discount Type Terminology
- Use **"fixed"** everywhere — never "flat"
- FRESH10 = percentage, WELCOME50 = fixed
- Appears in PRD, TRD, Schema, UserFlows — **consistency mandatory**

### Order Source Values
- Exactly three: `'dine_in'` | `'takeaway'` | `'delivery'`
- Used in: orders table, CartContext, admin tabs, status pipelines, notifications
- **Consistent across all docs and code**

### Hydration Gate (Critical)
- CartContext MUST implement mounted state gate
- `useEffect(() => setMounted(true), [])` before reading localStorage
- No cart-dependent UI renders until `mounted === true`
- Explicit task in ImplementationPlan (4.4) — **do not skip**

### Mobile-First Priority
- 375px breakpoint is PRIMARY experience
- All QA testing starts at mobile
- Admin dashboard secondary (desktop-primary)
- Lighthouse mobile ≥ 80 is a hard requirement

### QR Code Reliability
- Generated at minimum 300x300px
- High contrast (dark modules on light background)
- Test with physical print simulation
- Admin download as PNG for table placement

### Notifications Routing
- Restaurant WhatsApp: ALL order types
- Customer WhatsApp: takeaway/delivery ONLY (dine-in customers are physically present)
- Email: customer confirmation (takeaway/delivery), restaurant notification (all)

### CLEAR_CART Behavior
- Clears: items, discountCode, discountValue, discountType
- Preserves: orderSource, tableNumber (for dine-in second rounds)
- Documented in TRD, PRD, UserFlows — **must implement exactly**

---

## Enforcement
Violations of these rules will be caught in Phase 14 final checks. Any deviation requires explicit documentation update and tracker entry with justification.