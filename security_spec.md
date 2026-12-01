# DJ Eddy Rady Platform — Firestore Security Specification

## 1. Data Invariants

1. **Member-Only Community Isolation**: Every forum thread (`/forum_posts`), reply (`/forum_posts/{postId}/replies`), upvote (`/forum_posts/{postId}/upvotes`), and community notification (`/notifications`) requires an authenticated, email-verified Firebase user (`request.auth != null && request.auth.token.email_verified == true`) and enforces explicit `resource.data` scope predicates on `list` queries.
2. **Relational Parent Integrity**: A reply or upvote cannot be created unless its parent forum post exists (`/forum_posts/{postId}`) and its `postId` field matches the path parameter verbatim.
3. **Atomic Upvote Synchronization**: Creating or deleting an upvote document at `/forum_posts/{postId}/upvotes/{voterId}` must occur in the same atomic batch that increments or decrements the parent post's `upvotesCount` by exactly `1`.
4. **Strict PII Isolation**:
   - Event promoter inquiries (`/booking_inquiries`) contain private contact emails and budget tiers; they are strictly write-only for promoters and readable/manageable exclusively by verified admins (`Rixx.rady@gmail.com` with `email_verified == true` or `/admins/{uid}`).
   - Merchandise orders (`/merch_orders`) contain recipient names, emails, and shipping addresses; reads and lists are strictly isolated to the authenticated order owner (`resource.data.userId == request.auth.uid`) or verified admins.
5. **Immutable Audit & Terminal State Locking**: `createdAt`, `authorId`, `userId`, and `postId` are immutable after creation. Confirmed merchandise orders (`status == 'confirmed'`) cannot be mutated by non-admin clients.
6. **Temporal Integrity & Bounded Payloads**: All timestamps must equal `request.time`. Every string field has strict `minLength`/`maxLength` guards matching `firebase-blueprint.json`, and every document ID matches `^[a-zA-Z0-9_\-]+$` with length `<= 128`.

## 2. The "Dirty Dozen" Adversarial Payloads (Must Return PERMISSION_DENIED)

1. **Unauthenticated Forum Scraping**: `list /forum_posts` with `auth: null`.
2. **Unverified Email Admin Spoof**: `list /booking_inquiries` with `auth: { uid: "attacker", token: { email: "Rixx.rady@gmail.com", email_verified: false } }`.
3. **Shadow Field Injection on Post Create**: `create /forum_posts/p1` including extra `"isPinned": true` or `"role": "admin"`.
4. **Author UID Spoofing**: `create /forum_posts/p2` as `uid: "userA"` with `authorId: "userB"`.
5. **Client Timestamp Forgery**: `create /forum_posts/p3` with backdated `createdAt: Timestamp(2020-01-01)` instead of `request.time`.
6. **Orphaned Reply Creation**: `create /forum_posts/nonexistent_post/replies/r1` where parent post does not exist.
7. **Non-Atomic Upvote Inflation**: `update /forum_posts/p1` setting `upvotesCount: existing + 10` without creating `/upvotes/{uid}` in the same batch.
8. **Cross-User Post Tampering**: `update /forum_posts/p1` changing `title` or `body` as a non-author, non-admin member.
9. **Path ID Poisoning**: `create /forum_posts/a..200chars..z` or ID containing spaces/symbols (`../admin`).
10. **Cross-User PII Order Read**: `get /merch_orders/ord1` (owned by `userA`) requested by `userB`.
11. **Order Price / Terminal State Tampering**: `update /merch_orders/ord1` by owner attempting to change `totalCents: 1` or `status: 'fulfilled'`.
12. **Unauthorized Artist Broadcast Spoofing**: `create /notifications/n1` with `type: 'artist_drop'` by a non-admin member.
