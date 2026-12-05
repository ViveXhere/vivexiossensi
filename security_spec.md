# ViveX SENSI iOS — Security Specification (Phase 0)

## 1. Data Invariants
1. **User Privilege Isolation**: A user can only create their own `users/{userId}` document with `isPro == false` and `proSource == 'none'`. Non-admins can never directly flip `isPro` to `true` without an atomic, validated `codeRedemptions/{code}_{uid}` + `redeemCodes/{code}` write in the same transaction/batch.
2. **PII Isolation**: User documents (`users/{userId}`) containing `email` and `displayName` can only be read by the document owner or a verified Admin. `allow list` on `/users` is strictly restricted to Admins.
3. **Cloud Vault Master Gate**: A setup in `/users/{userId}/vault/{setupId}` can only be created or updated if the parent `/users/{userId}` document exists and has `isPro == true` (or the caller is Admin), and `ownerId == userId`.
4. **Payment Request Terminal Integrity**: Users can only submit `paymentRequests/{requestId}` with `uid == request.auth.uid` and `status == 'pending'`. Only Admins can update `status` to `'approved'` or `'rejected'`, and non-admins cannot update or delete requests.
5. **Redeem Code Secrecy & Anti-Replay**: Non-admins cannot `list` `/redeemCodes` to scrape codes. They may only `get` a specific `codeId` they supply. Redemptions create a deterministic `/codeRedemptions/{code}_{uid}` document, preventing any user from redeeming the same code twice and ensuring `usedCount < maxUses` and `active == true` atomically via `getAfter` / `existsAfter`.
6. **Verified Email Mandate**: Every write and sensitive read requires `request.auth.token.email_verified == true`.

## 2. The "Dirty Dozen" Payloads (Expected: PERMISSION_DENIED)
1. **Self-Granted Pro on Signup**: `create /users/attacker` with `{ uid: 'attacker', isPro: true, proSource: 'admin_grant', ... }`.
2. **Self-Granted Pro via Update**: `update /users/attacker` setting `{ isPro: true }` without an atomic `codeRedemptions` write.
3. **Shadow Field Injection on User**: `create /users/attacker` with extra ghost field `{ isAdmin: true }`.
4. **PII Scraping**: `list /users` or `get /users/victim` by non-admin `attacker`.
5. **Unverified Email Spoof**: Admin email in token with `email_verified: false` attempting to read `/paymentRequests` or write `/appConfig/public`.
6. **Free User Writing Cloud Vault**: User with `isPro: false` attempting `create /users/attacker/vault/setup1`.
7. **Vault Ownership Spoofing**: Pro user attempting `create /users/attacker/vault/setup1` with `ownerId: 'victim'`.
8. **Auto-Approved Payment Request**: User attempting `create /paymentRequests/req1` with `status: 'approved'`.
9. **User Approving Own Payment**: User attempting `update /paymentRequests/req1` setting `status: 'approved'`.
10. **Redeem Code Scraping**: Non-admin attempting `list /redeemCodes`.
11. **Exhausted / Inactive Redeem Code Replay**: User attempting `create /codeRedemptions/CODE1_attacker` when `redeemCodes/CODE1.usedCount >= maxUses` or without incrementing `usedCount`.
12. **Resource Poisoning via Oversized ID/String**: Attempting `create /users/attacker/vault/${'a'.repeat(300)}` or `senderName` exceeding 100 chars.
