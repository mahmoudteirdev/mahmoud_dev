# Task Breakdown & Status

## Phase 1: Project Structure & Configuration
- [x] **TASK-101**: Configure App Router structure, Tailwind v4 `@theme` tokens, and custom brutalist utilities in `app/globals.css`.
- [x] **TASK-102**: Configure `JetBrains_Mono` via `next/font/google` and metadata in `app/layout.tsx`.

## Phase 2: Core Components & Public Routes
- [x] **TASK-201**: Build Brutalist UI primitives (`Button`, `SectionHeader`, `Modal`, `CommandPalette`, `BrutalistToast`, `BrutalistConfirm`).
- [x] **TASK-202**: Implement Homepage sections (`Hero`, `Stack`, `Experience`, `Projects`, `Bio`, `Contact`, `Navbar`, `Footer`).
- [x] **TASK-203**: Implement `/projects` archive page, `/project/[id]` detail page, and `@modal/(.)project/[id]` intercepting modal.
- [x] **TASK-204**: Add `app/not-found.tsx`, `app/error.tsx`, `app/sitemap.ts`, and `app/robots.ts`.

## Phase 3: Backend, Database & Admin CMS
- [x] **TASK-301**: Configure Prisma 7 + Neon serverless adapter (`lib/db.ts`), `prisma/schema.prisma`, and `prisma/seed.ts`.
- [x] **TASK-302**: Implement Better Auth (`emailAndPassword` + `magicLink`), disable public sign-ups, fix top-level `databaseHooks`, and enforce RBAC (`lib/auth-helpers.ts`).
- [x] **TASK-303**: Build Admin CMS pages (`/admin/dashboard`, `/admin/projects`, `/admin/skills`, `/admin/experience`, `/admin/settings`, `/admin/profile`, `/admin/logs`) with `updateTag` cache invalidation.
- [x] **TASK-304**: Integrate UploadThing (`cvUploader`, `imageUploader`, `projectImageUploader`), Resend (`submitContactForm`), and Upstash Redis rate limiting.

## Phase 4: Security Hardening, QA & Documentation
- [x] **TASK-401**: Eliminate SSRF in `/api/download-cv`, authenticate `/api/sse`, escape HTML in email templates, add security headers in `next.config.ts`, and add Zod validations.
- [x] **TASK-402**: Fix ESLint flat-config errors (`npm run lint`), separate Vitest from Playwright E2E (`npm test`), and add unit tests (`tests/security-and-validations.test.ts`).
- [x] **TASK-403**: Generate animated README header (`docs/readme/header.svg`), update `README.md`, and synchronize all `docs/*.md` documentation.
