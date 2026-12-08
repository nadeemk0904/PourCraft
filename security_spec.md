# PourCraft Firestore Security Specification

## 1. Data Invariants
1. **Owner-Only Cloud Saves (`/saves/{userId}`)**: Only the verified authenticated owner (`request.auth.uid == userId && request.auth.token.email_verified == true`) can read, create, update, or delete their save document. No list queries are permitted on `/saves`.
2. **PII-Free Public Leaderboard (`/leaderboard/{userId}`)**: Contains strictly non-PII competitive stats (`displayName`, `totalScore`, `highestLevel`, `dailyScore`, `characterSkin`, `isPublic: true`). Users may only create/update/delete their own entry. List queries strictly enforce `resource.data.isPublic == true`.
3. **Terminal-Locked Friend Challenges (`/challenges/{challengeId}`)**: Creators create challenges with `status: 'open'` and `creatorUid == request.auth.uid`. Once a challenger submits a result (`status: 'completed'`), the document reaches a terminal state and rejects all further updates. List queries strictly enforce `resource.data.creatorUid == request.auth.uid`.

## 2. Dirty Dozen Attack Payloads (Must Return PERMISSION_DENIED)
1. **Shadow Field Injection on Save**: Writing `/saves/{uid}` with an extra undocumented field `{ isAdmin: true }`.
2. **Cross-User Save Read/Write**: User A attempting to read or overwrite `/saves/{userB}`.
3. **Unverified Email Write**: Authenticated user with `email_verified: false` attempting to create `/leaderboard/{uid}`.
4. **ID Poisoning**: Creating `/challenges/{200-char-junk-id}` or IDs with invalid punctuation.
5. **Owner Spoofing**: User A creating `/challenges/DUEL1` with `creatorUid: "userB"`.
6. **Score Overflow / Type Poisoning**: Updating `/leaderboard/{uid}` with `totalScore: "99999999"` or `totalScore: -50`.
7. **Unbounded Array Bomb**: Writing `/saves/{uid}` with `unlockedBottleSkins` containing 50 items (max 12).
8. **Client Timestamp Forgery**: Creating `/saves/{uid}` with `createdAt` not equal to `request.time`.
9. **Immutable Field Mutation**: Updating `/saves/{uid}` to change `createdAt` or `ownerId`.
10. **Terminal State Replay**: Updating `/challenges/{id}` when `existing().status == 'completed'`.
11. **Challenge Target Tampering**: Challenger modifying `targetScore` or `seed` while completing a challenge.
12. **Blanket Collection Scraping**: Listing `/saves` or listing `/challenges` without `creatorUid == request.auth.uid`.
