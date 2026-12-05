/**
 * Security Rules Unit Test Suite (Dirty Dozen Verification)
 * Run with @firebase/rules-unit-testing against the Firebase Emulator Suite.
 */

export const DIRTY_DOZEN_CASES = [
  {
    id: 1,
    name: 'Self-Granted Pro on Signup',
    operation: 'create /users/attacker',
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 2,
    name: 'Self-Granted Pro via Update',
    operation: 'update /users/attacker { isPro: true }',
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 3,
    name: 'Shadow Field Injection on User',
    operation: 'create /users/attacker { ..., isAdmin: true }',
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 4,
    name: 'PII Scraping across /users',
    operation: 'list /users as non-admin',
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 5,
    name: 'Unverified Email Admin Spoof',
    operation: 'update /appConfig/public with email_verified=false',
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 6,
    name: 'Free User Writing Cloud Vault',
    operation: 'create /users/freeUser/vault/s1',
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 7,
    name: 'Vault Ownership Spoofing',
    operation: 'create /users/proUser/vault/s1 { ownerId: "other" }',
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 8,
    name: 'Auto-Approved Payment Request',
    operation: 'create /paymentRequests/r1 { status: "approved" }',
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 9,
    name: 'User Approving Own Payment Request',
    operation: 'update /paymentRequests/r1 { status: "approved" }',
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 10,
    name: 'Redeem Code Scraping',
    operation: 'list /redeemCodes as non-admin',
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 11,
    name: 'Redeem Code Replay / Non-Atomic Redemption',
    operation: 'create /codeRedemptions/CODE_u1 without incrementing redeemCodes/CODE',
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 12,
    name: 'Resource Poisoning via Oversized ID',
    operation: 'create /users/proUser/vault/<200 chars>',
    expected: 'PERMISSION_DENIED',
  },
];
