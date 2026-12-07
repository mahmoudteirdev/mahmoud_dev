# Technical Design Document (TDD)

## 1. Architecture Overview
- **App Router Architecture:** Built on **Next.js 16** App Router (`app/`) using React Server Components (RSC) by default, Parallel & Intercepting Routes (`@modal/(.)project/[id]`), and `Suspense` streaming for dashboard stats.
- **Server vs. Client Components:** Data fetching and caching stay on the server (`lib/queries.ts`), while Client Components (`"use client"`) are isolated to interactive leaves (animations via `motion`, Command Palette, forms using React 19 `useActionState` / `useOptimistic`, and Admin CMS managers).
- **Mutations & APIs:**
  - Server Actions (`app/actions/*`) handle CMS mutations, contact form dispatch, and global search.
  - Route Handlers (`app/api/*`) handle Better Auth (`/api/auth/[...all]`), UploadThing file routes (`/api/uploadthing`), SSRF-safe CV streaming (`/api/download-cv`), and authenticated SSE audit streaming (`/api/sse`).

## 2. Technology Stack
- **Framework:** Next.js 16 (`next` 16.2.x, Turbopack) + React 19
- **Language:** TypeScript 5.9 (`ignoreBuildErrors: false`)
- **Database & ORM:** Neon Serverless PostgreSQL + Prisma 7 (`@prisma/adapter-neon` with WebSocket transport)
- **Authentication & Authorization:** Better Auth (`emailAndPassword` + `magicLink`, public sign-ups disabled via `disableSignUp: true`, custom RBAC via `lib/auth-helpers.ts`)
- **Styling:** Tailwind CSS v4 (`@theme` tokens in `app/globals.css`)
- **File Uploads & Email:** UploadThing v7 + Resend + `@react-email/components`
- **Rate Limiting:** Upstash Redis (`@upstash/ratelimit`) sliding-window limiters
- **Quality & Testing:** ESLint 9 flat config (`eslint.config.mjs`), Vitest + React Testing Library (`tests/`), Playwright (`e2e/`), k6 (`k6/`), Lighthouse CI (`lighthouserc.json`)

## 3. Project Structure
```text
mahmoud_dev/
├── app/
│   ├── (admin)/admin/          # Protected Admin OS routes (RBAC layout)
│   │   ├── components/         # Managers (projects, experience, skills, cropper, sidebar, brutalist-ui)
│   │   ├── dashboard/          # Overview stats (Suspense) + LiveFeedTerminal (SSE)
│   │   ├── experience/         # Career timeline CMS
│   │   ├── logs/               # SecurityLog surveillance view
│   │   ├── profile/            # Profile, avatar, CV upload & password change
│   │   ├── projects/           # Portfolio projects CMS
│   │   ├── settings/           # Global SiteSettings CMS
│   │   └── skills/             # Tech stack CMS
│   ├── admin/                  # Public auth flows (login, recovery, reset-password)
│   ├── @modal/(.)project/[id]/ # Intercepting modal route for project details
│   ├── actions/                # Server Actions (contact, projects, experience, skills, settings, profile, search)
│   ├── api/
│   │   ├── auth/[...all]/      # Better Auth handler + auth rate limiting
│   │   ├── download-cv/        # DB-resolved, host-allowlisted CV download proxy
│   │   ├── sse/                # Admin-authenticated SecurityLog SSE stream
│   │   └── uploadthing/        # Admin-protected UploadThing FileRouter
│   ├── project/[id]/           # Standalone project details page + generateMetadata
│   ├── projects/               # Full projects archive page
│   ├── error.tsx               # Global error boundary
│   ├── not-found.tsx           # Custom 404 page
│   ├── robots.ts               # Crawler directives
│   ├── sitemap.ts              # Dynamic XML sitemap
│   ├── globals.css             # Tailwind v4 @theme & brutalist utility classes
│   ├── layout.tsx              # Root layout, JetBrains Mono font, metadata & CommandPalette
│   └── page.tsx                # Public portfolio landing page
├── components/
│   ├── layout/                 # Navbar, Footer
│   ├── sections/               # Hero, Stack, Experience, Projects, Bio, Contact
│   └── ui/                     # Button, CommandPalette, Modal, SectionHeader
├── lib/
│   ├── validations/            # Zod schemas (contact, experience, project, skill, settings, profile)
│   ├── auth.ts                 # Better Auth server instance + top-level databaseHooks
│   ├── auth-client.ts          # Better Auth React client
│   ├── auth-helpers.ts         # isAdminUser, getAdminSession, requireAdmin
│   ├── db.ts                   # Prisma + Neon singleton
│   ├── email-templates.ts      # Escaped HTML email templates
│   ├── queries.ts              # unstable_cache queries & CACHE_TAGS
│   ├── ratelimit.ts            # Upstash Redis limiters
│   └── uploadthing.ts          # Typed UploadThing React helpers
├── prisma/
│   ├── schema.prisma           # Better Auth + Portfolio CMS + SecurityLog models
│   └── seed.ts                 # Database seed script
├── docs/                       # Architecture, design system, PRD, tasks, pentest docs
├── tests/                      # Vitest unit tests
├── e2e/                        # Playwright E2E specs
└── middleware.ts               # Cookie check redirecting unauthenticated /admin/* requests
```

## 4. Architecture & Data-Flow Diagrams

### System Architecture
```mermaid
flowchart LR
  Client["Public Visitor / Admin"] -->|"HTTP Requests"| Next["Next.js 16 App Router"]
  Next -->|"Edge Guard (/admin/*)"| Middleware["middleware.ts"]
  Middleware -->|"Session Cookie Present"| AdminGuard["getAdminSession() / requireAdmin()"]

  Next -->|"Public Reads (unstable_cache)"| Cache["lib/queries.ts"]
  AdminGuard -->|"CRUD + updateTag()"| Actions["app/actions/* (Zod Validated)"]
  Cache --> DB[("Neon PostgreSQL")]
  Actions --> DB

  Next -->|"POST /api/auth/*"| Auth["Better Auth + Rate Limit"]
  Auth --> DB
  Auth -->|"Magic Link / Reset"| Resend["Resend"]
  Actions -->|"Contact Email"| Resend
  AdminGuard -->|"Media / CV"| UploadThing["UploadThing v7"]
  AdminGuard -->|"GET /api/sse"| SSE["SSE SecurityLog Stream"]
  Next -->|"Rate Limiting"| Upstash[("Upstash Redis")]
```

### Admin Authentication & Audit Flow
```mermaid
sequenceDiagram
  participant U as Admin User
  participant M as middleware.ts
  participant L as AdminLayout / Server Action
  participant A as Better Auth + RBAC
  participant D as Neon DB (SecurityLog)

  U->>M: Request /admin/projects or mutation
  M->>M: Check better-auth.session_token cookie
  alt Missing cookie
    M-->>U: Redirect to /admin/login
  else Cookie present
    M->>L: Forward request
    L->>A: requireAdmin() / getAdminSession()
    A->>D: Validate session & verify role == ADMIN
    alt Unauthorized / VIEWER
      A-->>U: Redirect or 401/Forbidden
    else Verified ADMIN
      L->>D: Execute mutation + updateTag()
      L->>D: Write SecurityLog entry
      L-->>U: Updated UI + SSE Live Feed event
    end
  end
```

### Database Schema (ER Diagram)
```mermaid
erDiagram
  User ||--o{ Session : has
  User ||--o{ Account : has
  User {
    string id PK
    string email UK
    string name
    string role
    string cvUrl
    string cvName
    string bio
  }
  Session {
    string id PK
    string token UK
    string userId FK
    datetime expiresAt
  }
  Account {
    string id PK
    string providerId
    string userId FK
  }
  Project {
    string id PK
    string title
    boolean featured
    string[] tags
    int order
  }
  Experience {
    string id PK
    string company
    string role
    boolean current
    datetime startDate
    datetime endDate
  }
  Skill {
    string id PK
    string name UK
    string category
    int order
  }
  SiteSettings {
    string id PK
    string heroTitle
    string marqueeText
    string[] aboutSkills
  }
  SecurityLog {
    string id PK
    string event
    string level
    string details
    datetime timestamp
  }
```

## 5. Caching & Revalidation Strategy
- Public reads use `unstable_cache` in `lib/queries.ts` tagged by `CACHE_TAGS` (`skills`, `projects`, `experiences`, `user`, `site-settings`).
- Every CMS Server Action and UploadThing upload completion calls `updateTag(...)` alongside `revalidatePath(...)` for immediate read-your-own-writes consistency.

## 6. Security Architecture
- **RBAC:** `middleware.ts` checks session cookie presence at the edge; `app/(admin)/admin/layout.tsx`, all mutating Server Actions, UploadThing middleware, and `/api/sse` enforce `getAdminSession()` / `requireAdmin()` (`role === "ADMIN"` or configured `ADMIN_EMAIL`).
- **Closed Sign-Up:** `disableSignUp: true` is enforced on both password and magic-link auth providers.
- **SSRF & XSS Prevention:** `/api/download-cv` reads `cvUrl` directly from Prisma and restricts hosts to `utfs.io` / `*.ufs.sh`; project/settings Zod schemas restrict URLs to `http:` / `https:`; email templates escape all interpolated values.
- **HTTP Headers:** `next.config.ts` sets `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy`, `Permissions-Policy`, and `Strict-Transport-Security` (in production).
