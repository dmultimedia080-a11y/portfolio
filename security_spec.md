# Security Specification — Blender 3D Portfolio Firestore

## 1. Data Invariants
- Every `blenderProjects/{projectId}` document belongs to an authenticated, email-verified admin (`nabajitkalita805@gmail.com` or `/admins/{uid}`).
- Public portfolio visitors may only `get` or `list` documents in `blenderProjects` where `published == true`. Drafts (`published == false`) are strictly restricted to admins.
- `siteSettings/{settingId}` (including `mediaHosting`) contains admin-only cloud media upload configuration and is unreadable and unwritable by non-admin users.
- `admins/{userId}` is read-only to the matching user or an admin; client writes are completely forbidden to prevent privilege escalation.
- All document IDs are hardened (`^[a-zA-Z0-9_-]+$`, `<= 128` chars), all string fields enforce explicit `.size()` boundaries, `ownerId` and `createdAt` are immutable after creation, and `createdAt` / `updatedAt` must equal `request.time`.

## 2. Adversarial "Dirty Dozen" Payloads (Expected: PERMISSION_DENIED)
1. **Unauthenticated Create**: Anonymous user attempts `create` on `blenderProjects/test1`.
2. **Non-Admin Authenticated Create**: Signed-in non-admin user attempts `create` on `blenderProjects/test2`.
3. **Unverified Admin Email Spoof**: Signed-in user with `email: 'nabajitkalita805@gmail.com'` and `email_verified: false` attempts `create`.
4. **Shadow / Ghost Field Injection**: Admin sends `{ ..., isFeaturedAdminBypass: true }` on `create`.
5. **Update-Gap / Extra Key Mutation**: Admin attempts `update` modifying `ownerId` or `createdAt`.
6. **Identity Spoofing**: Admin attempts `create` with `ownerId: 'some-other-uid'`.
7. **Timestamp Forgery**: Admin sends client `Date` for `createdAt` or `updatedAt` instead of `request.time`.
8. **Invalid MIME Type**: Admin sends `mimeType: 'application/x-msdownload'` instead of `video/mp4` or `video/webm`.
9. **Resource Poisoning (Oversized Title/URL)**: Admin sends `title` > 120 chars or `videoUrl` > 2048 chars.
10. **ID Poisoning**: Admin attempts `create` on `blenderProjects/bad$id..slash` or > 128 chars.
11. **Draft Scraping (`list` bypass)**: Unauthenticated visitor queries `blenderProjects` without `where('published', '==', true)` or queries `where('published', '==', false)`.
12. **Admin Escalation**: Any user attempts `create` on `admins/{theirUid}` with `{ role: 'admin' }`, or non-admin reads `siteSettings/mediaHosting`.
