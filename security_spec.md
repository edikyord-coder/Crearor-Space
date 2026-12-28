# CreatorSpace Security Specification

## 1. Data Invariants
- Private user PII (`email`, `country`, `role`, `interests`) is strictly isolated in `/users/{userId}` and readable only by the owner or verified admin.
- Public creator profiles live separately in `/profiles/{userId}` with no email or private tokens.
- Users cannot grant themselves administrator privileges (`role` in `/users` is locked to `'user'`; `/admins/{userId}` cannot be written from client SDKs).
- A `/projects/{projectId}/files/{fileId}` document cannot exist or be modified unless its parent `/projects/{projectId}` exists and belongs to `request.auth.uid`.
- Coding challenge submissions created by clients cannot self-award points or mark `status: 'Accepted'`; accepted verdicts require a configured isolated execution runner.
- Timestamps (`createdAt`, `updatedAt`) are validated against `request.time`.
- Private projects, private repositories, notifications, and conversations strictly restrict `get` and `list` access via `resource.data` predicates.

## 2. Adversarial Test Payloads ("Dirty Dozen")
1. Self-escalate role: `POST /users/{uid}` with `{ "role": "admin" }`. Must be rejected.
2. Spoof owner on project: `POST /projects/{id}` with `{ "ownerId": "otherUser" }`. Must be rejected.
3. Read another user's private PII: `GET /users/{otherUid}`. Must be rejected.
4. Read another user's private project: `GET /projects/{privateId}`. Must be rejected.
5. Inject shadow field on post: `POST /posts/{id}` with `{ "isVerified": true }`. Must be rejected.
6. Self-award challenge points: `POST /submissions/{id}` with `{ "status": "Accepted", "pointsAwarded": 500 }`. Must be rejected.
7. Oversized ID poisoning: `PUT /projects/{'a'.repeat(300)}`. Must be rejected by `isValidId()`.
8. Unverified email spoof of admin email: `GET /reports` with `email == 'edikyord@gmail.com'` and `email_verified == false`. Must be rejected.
9. Write message to conversation user does not belong to. Must be rejected.
10. Update immutable `ownerId` on an existing repository. Must be rejected.
11. Mutate another user's notification `isRead`. Must be rejected.
12. Create project file without existing parent project. Must be rejected.
