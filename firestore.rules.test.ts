/**
 * Dirty Dozen Security Rule Verification Specification for RestaurantOS
 * Run against Firebase Emulator Suite with @firebase/rules-unit-testing when testing locally.
 */
export const DIRTY_DOZEN_CASES = [
  { name: 'Shadow Field Injection on Order', collection: 'orders', expected: 'PERMISSION_DENIED' },
  { name: 'Negative Price Menu Item', collection: 'menuItems', expected: 'PERMISSION_DENIED' },
  { name: 'Unverified Email Admin Spoof', collection: 'staffAccounts', expected: 'PERMISSION_DENIED' },
  { name: 'Oversized Document ID', collection: 'orders', expected: 'PERMISSION_DENIED' },
  { name: 'PII Scraping on Customers CRM', collection: 'customers', expected: 'PERMISSION_DENIED' },
  { name: 'Self-Approved Public Review', collection: 'feedback', expected: 'PERMISSION_DENIED' },
  { name: 'Mutating Closed Table Session', collection: 'tableSessions', expected: 'PERMISSION_DENIED' },
  { name: 'Role Escalation in StaffAccounts', collection: 'staffAccounts', expected: 'PERMISSION_DENIED' },
  { name: 'Oversized Order Items Array', collection: 'orders', expected: 'PERMISSION_DENIED' },
  { name: 'Invalid Order Status Jump', collection: 'orders', expected: 'PERMISSION_DENIED' },
  { name: 'Menu Modification by Guest', collection: 'menuItems', expected: 'PERMISSION_DENIED' },
  { name: 'Blanket Delete on Orders', collection: 'orders', expected: 'PERMISSION_DENIED' },
] as const;
