# Penetration Testing & Security Audit Checklist
*Last Updated: 2026-12-07*

This document tracks security controls verified in `mahmoud_dev` and ongoing pre-release checks.

---

## 🔒 1. Authentication & Authorization
- [x] **Public Sign-Up Disabled:** `disableSignUp: true` enabled on both `emailAndPassword` and `magicLink` in `lib/auth.ts`.
- [x] **Role-Based Access Control (RBAC):** `requireAdmin()` and `getAdminSession()` (`lib/auth-helpers.ts`) enforce `role === "ADMIN"` (with `ADMIN_EMAIL` support) across `/admin/*` layout, all mutating Server Actions, UploadThing middleware, and `/api/sse`.
- [x] **SSE Stream Authentication:** `/api/sse` rejects unauthenticated/non-admin callers with `401`.
- [x] **Auth Rate Limiting:** `POST /api/auth/*` sign-in, magic-link, and password-reset routes apply `authRateLimit` (10 req/min/IP) when Upstash Redis is configured.
- [ ] **Production Verification:** Ensure `UPSTASH_REDIS_REST_URL` and `UPSTASH_REDIS_REST_TOKEN` are set in production environment variables so rate limiting does not fall back to local mock mode.

---

## 💉 2. Input Validation (Injection, SSRF & XSS)
- [x] **SSRF Prevention (`/api/download-cv`):** Arbitrary `?url=` fetching removed; CV URL is read directly from the database and validated against HTTPS UploadThing hosts (`utfs.io`, `*.ufs.sh`).
- [x] **URL Protocol Validation:** `projectSchema` and `siteSettingsSchema` restrict URLs to `http:` / `https:` (rejecting `javascript:` payloads).
- [x] **Email Template Escaping:** `lib/email-templates.ts` applies `escapeHtml()` and `safeHref()` to all interpolated values, and `submitContactForm` renders via React Email.
- [x] **SQL Injection:** All database queries use parameterized Prisma ORM (`app/actions/search.ts`, etc.).

---

## 🚪 3. API Security & Error Handling
- [x] **Action Validation & Error Propagation:** All CMS Server Actions (`projects`, `experience`, `skills`, `settings`, `profile`) validate via Zod schemas and return explicit `{ success: false, error }` responses handled by admin UI managers.
- [x] **Audit Logging:** Login/logout (`databaseHooks`) and CMS mutations (`CREATE_*`, `UPDATE_*`, `DELETE_*`) record events in `SecurityLog`.
- [x] **Contact Form Rate Limiting & Error Check:** `submitContactForm` checks Upstash `contactRateLimit` (5 req/10m/IP) and inspects Resend's returned `{ error }`.

---

## 🛠️ 4. Server & HTTP Security Headers
- [x] **Headers Configured in `next.config.ts`:**
  - `X-Content-Type-Options: nosniff`
  - `X-Frame-Options: DENY`
  - `Referrer-Policy: strict-origin-when-cross-origin`
  - `Permissions-Policy: camera=(), microphone=(), geolocation=()`
  - `Strict-Transport-Security: max-age=31536000; includeSubDomains; preload` (production)
- [x] **Automated Validation:** Unit tests in `tests/security-and-validations.test.ts` cover Zod URL rejection and HTML escaping.
- [ ] **Ongoing Checks:** Run `npm audit --audit-level=high` and enable `.github/workflows/security.yml` on GitHub Actions when ready.
