<p align="center">
  <img src="docs/readme/header.svg" alt="MAHMOUD.DEV: Brutalist full-stack portfolio OS and CMS" width="100%" />
</p>

<p align="center">
  <a href="https://github.com/mahmoudteirdev/mahmoud_dev">
    <img src="https://img.shields.io/badge/GitHub-mahmoudteirdev%2Fmahmoud__dev-000000?style=for-the-badge&logo=github&logoColor=ADFF2F" alt="GitHub Repository" />
  </a>
  <a href="#getting-started">
    <img src="https://img.shields.io/badge/Next.js-16-000000?style=for-the-badge&logo=nextdotjs&logoColor=white" alt="Next.js 16" />
  </a>
  <a href="#tools--tech-stack">
    <img src="https://img.shields.io/badge/React-19-000000?style=for-the-badge&logo=react&logoColor=61DAFB" alt="React 19" />
  </a>
  <a href="#interactive-3d--webgl-">
    <img src="https://img.shields.io/badge/Three.js-WebGL-ADFF2F?style=for-the-badge&logo=threedotjs&logoColor=000000" alt="Three.js WebGL" />
  </a>
  <a href="#security--architecture">
    <img src="https://img.shields.io/badge/RBAC_%26_SSRF-Hardened-ADFF2F?style=for-the-badge&logo=shield&logoColor=000000" alt="Security Hardened" />
  </a>
</p>

<p align="center">
  <a href="#about-the-project">About</a> •
  <a href="#visual-preview-">Preview</a> •
  <a href="#interactive-3d--webgl-">3D / WebGL</a> •
  <a href="#system-architecture-">Architecture</a> •
  <a href="#tools--tech-stack">Tech Stack</a> •
  <a href="#routes--features">Routes</a> •
  <a href="#security--architecture">Security</a> •
  <a href="#getting-started">Getting Started</a>
</p>

---

## About The Project 👨‍💻

```yaml
project:
  name: MAHMOUD.DEV // PORTFOLIO_OS
  author: Mahmoud Teir (B.Sc. Software Development, Islamic University of Gaza '23)
  focus: Full-Stack Engineering, Data Analytics & Applied AI
  live_demo: https://mahmoud-teir.vercel.app
  linkedin: https://www.linkedin.com/in/mahmoudteir
  github: https://github.com/mahmoudteirdev/mahmoud_dev
  purpose: >
    A production full-stack portfolio platform and content management system
    backed by PostgreSQL, React 19 Server Actions, and RBAC-protected admin workflows.

architecture:
  framework: Next.js 16 (App Router, Turbopack, Intercepting & Parallel Routes)
  graphics_3d: Three.js WebGL (dynamic ssr: false, reduced-motion & disposal guards)
  database: Neon Serverless PostgreSQL + Prisma 7 (WebSocket Driver Adapter)
  caching: unstable_cache + tag-based updateTag() invalidation
  auth: Better Auth (Email/Password + Magic Link, public sign-up disabled, RBAC)
  storage_and_mail: UploadThing v7 + Resend + React Email + Upstash Redis Rate Limiting

key_capabilities:
  - Interactive 3D Hero Neural Core & 3D Tech Stack Matrix toggle powered by Three.js
  - Dynamic CMS for Projects, Skills, Career Experience, Bio, CV & Site Settings
  - Parallel & Intercepting project detail modal (`@modal/(.)project/[id]`) + `/projects` archive
  - Command Palette (`CMD+K` / `CTRL+K`) global search across projects, skills, and timeline
  - Authenticated SSE live security audit feed (`/api/sse`) in Admin Dashboard
```

---

## Visual Preview 📸

| Desktop Hero (3D Core) | 3D Stack Matrix (`3D_MATRIX`) |
| :---: | :---: |
| <img src="docs/screenshots/home-hero.png" alt="Desktop Hero Section with 3D Core" width="100%" /> | <img src="docs/screenshots/stack-3d-matrix.png" alt="Interactive 3D Tech Stack Matrix" width="100%" /> |

| Projects Archive (`/projects`) | Admin Login (`/admin/login`) |
| :---: | :---: |
| <img src="docs/screenshots/projects-archive.png" alt="Projects Archive Grid" width="100%" /> | <img src="docs/screenshots/admin-login.png" alt="Admin Login Page" width="100%" /> |

<p align="center">
  <strong>Mobile Responsive (<code>390×844</code>)</strong><br /><br />
  <img src="docs/screenshots/mobile-home.png" alt="Mobile Responsive View" width="280" />
</p>

---

## Interactive 3D / WebGL 🧊

<p align="center">
  <img src="docs/screenshots/threejs-demo.gif" alt="Three.js Interactive 3D Hero Core and Skill Matrix Demo" width="100%" />
</p>

Built directly on **`three` (`@types/three`)** in Neo-Brutalist `#000000` / `#ADFF2F` styling without blocking SSR or initial paint:

| Component | Role | Controls & Highlights |
|---|---|---|
| [hero-scene.tsx](components/three/hero-scene.tsx) | Hero AI & Data Neural Core (`lg+`) | `#000000` wireframe icosahedron + inner `#ADFF2F` core, flowing edge data packets, pointer drag/parallax, vertex hover raycasting |
| [stack-3d-scene.tsx](components/three/stack-3d-scene.tsx) | Interactive `3D_MATRIX` Skill Constellation | Live Neon DB skills mapped on a Fibonacci lattice, category filters, zoom/reset toolbar, clickable nodes & `NODE_INSPECTOR` |
| [webgl-utils.ts](lib/three/webgl-utils.ts) | Shared WebGL Lifecycle Helpers | `IntersectionObserver` + `visibilitychange` pausing, `prefers-reduced-motion` static frame support, `try/catch` fallback, recursive `.dispose()` |

**Performance & Stability Guarantees:**
- **Zero LCP/SSR Blocking:** Both scenes mount lazily via `next/dynamic(..., { ssr: false })`, keeping `3D_MATRIX` interactive by default while preserving `GRID_VIEW` via one click.
- **Viewport Pausing & Cleanup:** Animation loops halt automatically off-screen or in background tabs and dispose all geometries, materials, and renderers on unmount.

---

## System Architecture 🗺️

```mermaid
flowchart LR
  Visitor["Visitor / Browser"] -->|"GET /, /projects, /project/id"| NextApp["Next.js 16 App Router"]
  Admin["Admin Browser"] -->|"Cookie Check"| MW["middleware.ts"]
  MW -->|"Authorized Session"| AdminLayout["Admin Layout + requireAdmin()"]

  NextApp -->|"unstable_cache + updateTag()"| Queries["lib/queries.ts"]
  NextApp -->|"next/dynamic (ssr: false)"| ThreeJS["Three.js WebGL Scenes (Hero & Stack)"]
  Queries --> Prisma["Prisma 7 + Neon Adapter"]
  AdminLayout -->|"Server Actions"| Actions["app/actions/* (Zod + RBAC)"]
  Actions --> Prisma
  Actions -->|"Audit Trail"| SecLog["SecurityLog Table"]

  Prisma --> Neon[("Neon PostgreSQL")]
  AdminLayout -->|"EventSource /api/sse"| SecLog
  AdminLayout -->|"UploadThing"| UT["UploadThing Storage"]
  NextApp -->|"Contact & Auth Emails"| Resend["Resend + React Email"]
  NextApp -->|"Sliding Window"| Redis[("Upstash Redis")]
```

---

## Tools & Tech Stack 🧰

### Core & Frontend
<p>
  <img src="https://cdn.jsdelivr.net/gh/devicons/devicon/icons/nextjs/nextjs-original.svg" width="38" height="38" alt="Next.js" title="Next.js 16" />
  <img src="https://cdn.jsdelivr.net/gh/devicons/devicon/icons/react/react-original.svg" width="38" height="38" alt="React" title="React 19" />
  <img src="https://cdn.jsdelivr.net/gh/devicons/devicon/icons/typescript/typescript-original.svg" width="38" height="38" alt="TypeScript" title="TypeScript 5.9" />
  <img src="https://cdn.jsdelivr.net/gh/devicons/devicon/icons/tailwindcss/tailwindcss-original.svg" width="38" height="38" alt="Tailwind CSS" title="Tailwind CSS v4" />
  <img src="https://cdn.jsdelivr.net/gh/devicons/devicon/icons/threejs/threejs-original.svg" width="38" height="38" alt="Three.js" title="Three.js WebGL" />
  <img src="https://cdn.simpleicons.org/framer/0055FF" width="38" height="38" alt="Motion" title="Motion (Framer Motion)" />
</p>

### Backend, Database & QA
<p>
  <img src="https://cdn.jsdelivr.net/gh/devicons/devicon/icons/postgresql/postgresql-original.svg" width="38" height="38" alt="PostgreSQL" title="Neon PostgreSQL" />
  <img src="https://cdn.jsdelivr.net/gh/devicons/devicon/icons/prisma/prisma-original.svg" width="38" height="38" alt="Prisma" title="Prisma ORM 7" />
  <img src="https://cdn.jsdelivr.net/gh/devicons/devicon/icons/redis/redis-original.svg" width="38" height="38" alt="Upstash Redis" title="Upstash Redis Rate Limiting" />
  <img src="https://cdn.jsdelivr.net/gh/devicons/devicon/icons/vitest/vitest-original.svg" width="38" height="38" alt="Vitest" title="Vitest" />
  <img src="https://cdn.jsdelivr.net/gh/devicons/devicon/icons/playwright/playwright-original.svg" width="38" height="38" alt="Playwright" title="Playwright" />
</p>

<div>
  <img src="https://img.shields.io/badge/Better_Auth-000000?style=for-the-badge&logo=auth0&logoColor=white" alt="Better Auth" />
  <img src="https://img.shields.io/badge/UploadThing-F52020?style=for-the-badge&logo=uploadthing&logoColor=white" alt="UploadThing" />
  <img src="https://img.shields.io/badge/Resend-000000?style=for-the-badge&logo=resend&logoColor=white" alt="Resend" />
  <img src="https://img.shields.io/badge/Zod-3E67B1?style=for-the-badge&logo=zod&logoColor=white" alt="Zod" />
</div>

---

## Routes & Features ⚙️

| Route | Purpose | Access |
|---|---|---|
| `/` | Portfolio home: Hero, Tech Stack, Experience Timeline, Featured Projects, Bio, Contact | Public (Cached) |
| `/projects` | Full projects archive (featured + non-featured) | Public (Cached) |
| `/project/[id]` & `@modal/(.)project/[id]` | Standalone project details & intercepting modal view | Public |
| `/sitemap.xml` & `/robots.txt` | Dynamic SEO sitemap and crawler directives | Public |
| `/admin/login`, `/admin/recovery`, `/admin/reset-password` | Password + Magic Link authentication & password recovery | Public |
| `/admin/dashboard`, `/admin/projects`, `/admin/skills`, `/admin/experience`, `/admin/settings`, `/admin/profile`, `/admin/logs` | Full Portfolio CMS, image cropper, CV upload & audit log surveillance | Admin (`RBAC`) |
| `/api/download-cv` | Streams the owner's latest CV from DB with host allowlist protection | Public |
| `/api/sse` | Real-time `SecurityLog` Server-Sent Events feed | Admin (`RBAC`) |

---

## Security & Architecture 🛡️

- **Role-Based Access Control (RBAC):** `requireAdmin()` & `getAdminSession()` in [lib/auth-helpers.ts](lib/auth-helpers.ts) enforce `role === "ADMIN"` (with optional `ADMIN_EMAIL` bootstrap) across the Admin layout, all mutating Server Actions, UploadThing middleware, and `/api/sse`.
- **Closed Registration:** Public sign-up is disabled (`disableSignUp: true` on both `emailAndPassword` and `magicLink` in [lib/auth.ts](lib/auth.ts)).
- **SSRF Protection:** `/api/download-cv` resolves the CV URL from the database rather than arbitrary query strings and restricts downloads to UploadThing HTTPS hosts (`utfs.io`, `ufs.sh`).
- **Rate Limiting:** Upstash Redis sliding-window limiters protect Contact Form submissions and Auth endpoints (`POST /api/auth/*`).
- **Input & Output Hardening:** Zod schemas validate Projects, Experience, Skills, Contact, Profile, and Site Settings (`http(s)` URL checks); HTML email templates escape all interpolated fields; `next.config.ts` applies `X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`, `Permissions-Policy`, and `HSTS`.

---

## Getting Started 🚀

### 1. Clone the Repository

```bash
git clone https://github.com/mahmoudteirdev/mahmoud_dev.git
cd mahmoud_dev
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Configure Environment Variables

Copy `.env.example` to `.env` and populate the required values:

```env
DATABASE_URL="postgresql://user:password@host/db?sslmode=require"
BETTER_AUTH_SECRET="replace-with-32-char-random-secret"
BETTER_AUTH_URL="http://localhost:3000"
NEXT_PUBLIC_APP_URL="http://localhost:3000"
ADMIN_EMAIL="you@example.com"
UPLOADTHING_TOKEN="your-uploadthing-token"
RESEND_API_KEY="re_your_resend_api_key"
RESEND_FROM_EMAIL="onboarding@resend.dev"
CONTACT_FROM_EMAIL="Contact Form <hello@mahmoud.dev>"
CONTACT_TO_EMAIL="you@example.com"
UPSTASH_REDIS_REST_URL="https://your-upstash-url.upstash.io"
UPSTASH_REDIS_REST_TOKEN="your-upstash-token"
```

### 4. Initialize the Database

```bash
npx prisma generate
npx prisma db push
npm run db:seed
```

### 5. Run & Verify

```bash
npm run dev       # Start local dev server (http://localhost:3000)
npx tsc --noEmit  # TypeScript check
npm run lint      # ESLint flat-config check
npm test          # Vitest unit tests
npm run build     # Production build
```

---

## Documentation 📄

- [Technical Design Document](docs/TECHNICAL_DESIGN.md)
- [UI Design System](docs/UI_DESIGN_SYSTEM.md)
- [Product Requirements (PRD)](docs/PRD.md)
- [Task Breakdown](docs/TASKS.md)
- [Penetration Testing & Security Checklist](docs/PEN_TESTING.md)

---

## GitHub History 📈

<p align="center">
  <img src="https://github-profile-summary-cards.vercel.app/api/cards/stats?username=mahmoudteirdev&theme=github_dark" alt="Mahmoud's GitHub Stats" />
  <img src="https://github-profile-summary-cards.vercel.app/api/cards/repos-per-language?username=mahmoudteirdev&theme=github_dark" alt="Top Languages" />
</p>
<p align="center">
  <img src="https://streak-stats.demolab.com/?user=mahmoudteirdev&theme=radical" alt="Mahmoud's GitHub Streak" />
</p>

## License 📜

Distributed under the MIT License. Built with 🖤 by Mahmoud Teir.
