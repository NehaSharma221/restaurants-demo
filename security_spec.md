# RestaurantOS Security Specification

## 1. Data Invariants
1. **Master Identity & RBAC**: Owner privilege is bound to verified email `nehaasharma64906@gmail.com` (`request.auth.token.email_verified == true`) or an active `staffAccounts/{uid}` document. Unauthenticated users can never read `customers` CRM or `staffAccounts`.
2. **Path & ID Hardening**: Every single-document operation validates `isValidId()` (`^[a-zA-Z0-9_-]+$`, max length 128) to block path poisoning and oversized document IDs.
3. **Strict Schema & No Shadow Fields**: Every write passes a dedicated `isValid[Entity](incoming())` helper enforcing `keys().hasAll(...)` and `keys().hasOnly(...)`, exact types, numeric ranges, and string `.size()` limits.
4. **PII Isolation**: Customer phone numbers and emails inside `/customers/{customerId}` and staff emails inside `/staffAccounts/{staffId}` are strictly restricted to verified staff/admin accounts (`isStaffOrAdmin()`).
5. **Terminal State Locking**: Closed table sessions (`status == 'Closed'`) and completed orders (`status == 'Completed'`) cannot be mutated by non-admin callers.
6. **Public Review Moderation**: Unauthenticated guests can only list `feedback` records that are either `approved == true` (published reviews) or associated with their active demo session, and cannot unilaterally set `approved: true` on submission.

## 2. Dirty Dozen Adversarial Payloads
1. **Shadow Field Injection on Order**: `{ ...validOrder, isFreeOverride: true }` -> Rejected by `hasOnly(...)`.
2. **Negative Price Menu Item**: `{ ...validMenuItem, price: -500 }` -> Rejected by `price >= 0`.
3. **Unverified Email Admin Spoof**: `auth.token.email = "nehaasharma64906@gmail.com", email_verified = false` -> Rejected by `email_verified == true`.
4. **Oversized Document ID**: `/orders/${'a'.repeat(500)}` -> Rejected by `isValidId()`.
5. **PII Scraping on Customers CRM**: Unauthenticated `list` on `/customers` -> Rejected by `isStaffOrAdmin()`.
6. **Self-Approved Public Review**: Guest submits `/feedback` with `approved: true` -> Rejected by `incoming().approved == false` on guest create.
7. **Mutating Closed Table Session**: Non-admin attempts to update `tableSessions` where `existing().status == 'Closed'` -> Rejected by terminal lock.
8. **Role Escalation in StaffAccounts**: Non-owner attempts to create `/staffAccounts/hacker` with `role: 'owner'` -> Rejected by `isAdmin()`.
9. **Oversized Order Items Array**: Order with 200+ items array -> Rejected by `items.size() <= 50`.
10. **Invalid Order Status Jump**: Setting `status: 'HackedStatus'` -> Rejected by status enum allowlist.
11. **Menu Modification by Guest**: Unauthenticated `update` on `/menuItems` -> Rejected by `isAdmin()`.
12. **Blanket Delete on Orders**: Unauthenticated `delete` on `/orders/{orderId}` -> Rejected by `isAdmin()`.
