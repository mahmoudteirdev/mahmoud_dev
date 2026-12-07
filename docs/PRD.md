# Product Requirements Document (PRD)

## 1. Project Overview
A brutalist-inspired full-stack personal portfolio and CMS (`MAHMOUD.DEV // PORTFOLIO_OS`) for a Full-Stack Engineer. Built with **Next.js 16**, **React 19**, **Tailwind CSS v4**, **Prisma + Neon PostgreSQL**, and **Better Auth**, it pairs a high-contrast public showcase with a role-protected admin dashboard.

## 2. Core Objectives
- Create a striking, memorable first impression for recruiters and potential clients.
- Dynamically manage projects, skills, career timeline, bio, CV, and site copy from a secure admin dashboard.
- Demonstrate modern full-stack engineering standards: security hardening, edge-ready caching, accessibility, and automated testing.

## 3. User Stories
- As a recruiter, I want to inspect the developer's tech stack, timeline, and download their CV cleanly via `/api/download-cv`.
- As a potential client, I want to browse featured projects on `/` or the full archive at `/projects`, inspect case studies via modal or `/project/[id]`, and search quickly with `CMD+K`.
- As an interested visitor, I want to send a message via a rate-limited, validated contact form backed by Resend.
- As the portfolio owner, I want an RBAC-protected `/admin` CMS with live audit logs (`/api/sse`), image cropping, and instant cache invalidation.

## 4. Implemented Features
- **Public Showcase (`/`):** Hero + Marquee, Tech Stack grid, Experience timeline, Featured Projects, Bio + feature badges, Contact form, Footer.
- **Projects Archive (`/projects`) & Detail Views (`/project/[id]` & `@modal/(.)project/[id]`):** Intercepting modal on navigation and standalone SEO-indexed pages on direct visits.
- **Global Search (`CommandPalette`):** `CMD+K` / `CTRL+K` search across projects (including tags), skills, and experience.
- **Admin Dashboard (`/admin/*`):** CRUD for Projects (with 16:9 image cropper), Skills, Experience, Site Settings, Profile/Avatar/CV uploads via UploadThing, and live `SecurityLog` surveillance stream.
- **SEO & Resilience:** Dynamic `sitemap.xml`, `robots.txt`, OpenGraph metadata, custom `not-found.tsx` and `error.tsx`.

## 5. Future Roadmap (Post-MVP)
- Technical blog/articles module backed by the existing CMS and Prisma schema.
- Automated Playwright E2E CI pipeline with seeded test database.
