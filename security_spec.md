# SAKHI 2.0 Firestore Security Specification (Phase 0 TDD)

## 1. Data Invariants
1. **Default Deny**: Every unmatched path (including `/test/connection`) denies all reads and writes.
2. **Verified Identity**: All client reads/writes on user data require `request.auth != null` and `request.auth.token.email_verified == true`.
3. **Master Gate Parent Integrity**: Subcollection documents under `/users/{userId}/voicePreferences/{prefId}` and `/users/{userId}/sosCheckins/{checkinId}` can only be created or updated when the parent `/users/{userId}` document exists and its `ownerId == request.auth.uid`.
4. **Zero PII Exposure**: `/users/{userId}` stores only non-PII metadata (`ownerId`, `displayName`, `createdAt`, `updatedAt`). No emails, phone numbers, OTPs, passwords, or base64 audio blobs are stored in Firestore.
5. **Immutable Ownership & Timestamps**: `ownerId` and `createdAt` cannot change after creation. `createdAt == request.time` on create; `updatedAt == request.time` on create and update.
6. **Admin Protection**: `/admins/{adminId}` is never writable by client SDKs. Admin checks verify either an existing `/admins/{uid}` document or the verified bootstrapped admin email (`request.auth.token.email == 'anujjaiswal2520@gmail.com' && request.auth.token.email_verified == true`).
7. **Terminal State Locking**: In `sosCheckins`, once `status == 'resolved'`, non-admin updates are denied.
8. **Strict Key Allowlisting & Size Bounds**: Every `create` verifies `keys().hasAll(...) && keys().hasOnly(...)`; every `update` runs inside `isValid[Entity](incoming())` and uses `diff(existing()).affectedKeys().hasOnly(...)`.

## 2. The "Dirty Dozen" Attack Payloads
1. **Unauthenticated read/write** on `/users/userA/voicePreferences/default` -> `PERMISSION_DENIED`.
2. **Unverified email spoof as admin**: `auth = { uid: 'evil', token: { email: 'anujjaiswal2520@gmail.com', email_verified: false } }` reading `/users/userA` -> `PERMISSION_DENIED`.
3. **Cross-user PII/profile read**: `userB` attempting `get /users/userA` -> `PERMISSION_DENIED`.
4. **Cross-user list scraping**: `userB` attempting `list /users/userA/sosCheckins` -> `PERMISSION_DENIED`.
5. **Identity spoofing on create**: `userA` creating `/users/userA/voicePreferences/default` with `{ ownerId: 'userB', ... }` -> `PERMISSION_DENIED`.
6. **Shadow/Ghost field injection on create**: `userA` creating `/users/userA` with `{ ownerId: 'userA', displayName: 'A', role: 'admin', createdAt: serverTime, updatedAt: serverTime }` -> `PERMISSION_DENIED`.
7. **Shadow field on update**: `userA` updating `/users/userA/voicePreferences/default` adding `{ isVerified: true }` -> `PERMISSION_DENIED`.
8. **Value poisoning (type/size)**: `userA` updating `customMessageEn` to a 5,000-character string or a boolean -> `PERMISSION_DENIED`.
9. **ID poisoning**: `userA` writing to `/users/userA/sosCheckins/${'x'.repeat(200)}` or `/users/userA/sosCheckins/bad$id` -> `PERMISSION_DENIED`.
10. **Forged client timestamp**: `userA` creating a `sosCheckins` doc with `createdAt: new Date('2020-01-01')` instead of `request.time` -> `PERMISSION_DENIED`.
11. **Terminal state bypass**: `userA` updating a `sosCheckins` doc whose `status` is `'resolved'` back to `'active'` -> `PERMISSION_DENIED`.
12. **Self-assigned admin escalation**: `userA` attempting to create `/admins/userA` with `{ role: 'super_admin', createdAt: request.time }` -> `PERMISSION_DENIED`.

## 3. Verification Runner
See `/firestore.rules.test.ts` for executable test cases covering all 12 payloads against the Firestore rules emulator.
