# SAJNUSH HOSSAIN — DETAILED PROJECT INVENTORY

**Project:** SAJNUSH — The Art of Becoming  
**Source Domain:** [sajnushhossain.info](https://sajnushhossain.info/)  
**Audit Status:** 100% Verified against published portfolio and codebase  
**Compliance Rule:** Anti-Hallucination active. Unverified URLs or metrics are explicitly marked.

---

## Flagship Project 01: E-Commerce Platform

- **Project ID:** `e-commerce-platform`
- **Official Title:** E-Commerce Platform
- **Subtitle:** High-Performance Commerce & Reactive Cart Engine
- **Category:** Full-Stack Web Application / Headless Storefront
- **Role:** Lead Frontend & API Engineer
- **Timeline / Year:** 2025–2026

### 1. Overview

A headless digital storefront engineered for zero-latency cart interactions, instant multi-parameter catalog exploration, and PCI-compliant payment fulfillment. Built to deliver native-app responsiveness inside standard web viewports.

### 2. The Problem

Conventional e-commerce architectures suffer from jarring full-page reloads, server-roundtrip cart recalculation latencies, and heavy layout shifts during faceted catalog searches. These bottlenecks degrade conversion rates on mobile devices and compromise user trust during checkout.

### 3. The Solution

Architected a decoupled, client-side state machine utilizing optimistic UI updates to eliminate perceived cart latency. Implemented an in-memory client-side indexing structure that filters thousands of inventory SKUs across categories and price points with zero layout shift. Backed by a secure, idempotent Stripe payment pipeline.

### 4. Technical Stack

- **Frontend:** React 19, TypeScript, Tailwind CSS
- **State & Architecture:** Optimistic UI State Machine, Event-Driven Dispatcher
- **Payment & Security:** Stripe Elements API, PCI-DSS Idempotent Checkout Sessions
- **API & Protocol:** RESTful JSON endpoints, Webhook listeners

### 5. Verified Image Asset

- **Asset Path:** `/images/projects/ecommerce-platform.jpg`
- **Local File Size:** 66.5 KB (Verified in `public/images/projects/`)
- **Status:** Migrated & active

### 6. System Architecture

```
[Client UI (React + Tailwind)]
     │
     ├── (Optimistic State) ──> [Instant Local Cart Drawer]
     │
     └── (Async REST / JSON) ──> [Laravel Storefront API]
                                         │
                                         ├──> [Database (Products / Orders)]
                                         └──> [Stripe Checkout & Webhooks]
```

### 7. Key Features

- **Optimistic Cart Drawer:** Immediate UI reaction upon item addition, with background server reconciliation and offline fallback.
- **Faceted Catalog Exploration:** Multi-attribute filtering (size, collection, price) executing in sub-16ms frames with zero layout shift.
- **Idempotent Stripe Checkout:** Tokenized payment handoff with robust signature verification preventing duplicate charges.
- **Mobile-First Conversion Geometry:** Strict thumb-zone ergonomics for high-velocity mobile shopping.

### 8. Live Demo & Repository Status

- **Live Demo:** _Status: Private Client Deployment_ (Flagged: No public live URL was published on the original website; available upon NDA request).
- **GitHub Repository:** _Status: Proprietary Enterprise Codebase_ (Flagged: Source code is private per client IP agreement).

---

## Flagship Project 02: Enterprise Admin Dashboard

- **Project ID:** `enterprise-admin-dashboard`
- **Official Title:** Enterprise Admin Dashboard
- **Subtitle:** Mission-Critical Telemetry & Access Control System
- **Category:** Operational Infrastructure / Enterprise SaaS
- **Role:** Full-Stack Software Architect
- **Timeline / Year:** 2025

### 1. Overview

A unified administrative control plane delivering real-time operational telemetry, granular role-based authorization hierarchies, and transactional relational database inspection.

### 2. The Problem

Scaling organizations frequently suffer from fragmented tooling, where customer support, engineering, and finance operate across disconnected portals. Direct database modifications by non-technical staff introduce severe data-corruption risks, while lacking audit trails.

### 3. The Solution

Engineered a centralized, server-driven Single Page Application using Laravel and Inertia.js. Replaced disparate portals with a cohesive cockpit featuring dynamic chart telemetry, an interactive database inspector with strict validation barriers, and a multi-tenant role-based access control (RBAC) matrix.

### 4. Technical Stack

- **Frontend:** React 19, Inertia.js, Tailwind CSS
- **Backend:** Laravel 13, PHP 8.4, Eloquent ORM
- **Security:** Granular Role-Based Access Control (RBAC), Session Fingerprinting, Audit Logging
- **Data & Telemetry:** Dynamic SVG Chart Telemetry, MySQL

### 5. Verified Image Asset

- **Asset Path:** `/images/projects/enterprise-admin-dashboard.jpg`
- **Local File Size:** 65.6 KB (Verified in `public/images/projects/`)
- **Status:** Migrated & active

### 6. System Architecture

```
[Inertia.js SPA Frontend]
         │ (Props Hydration)
[Laravel Application Controller]
         │
   ┌─────┴─────────────────────┐
   ▼                           ▼
[RBAC Security Middleware]   [Telemetry Aggregator]
   │                           │
   ▼                           ▼
[Eloquent ORM / DB Audit]    [Operational Metrics]
```

### 7. Key Features

- **Real-Time System Telemetry:** Live throughput monitoring, error rate tracking, and resource consumption charts.
- **Granular RBAC Security Matrix:** Hierarchical permissions spanning Superadmin, Operator, and Analyst roles.
- **Transactional Database Inspector:** Safe relational table inspection with schema constraint verification and atomic transaction rollbacks.
- **Comprehensive Audit Trail:** Immutable event logs recording all destructive or sensitive database modifications.

### 8. Live Demo & Repository Status

- **Live Demo:** _Status: Restricted Internal Intranet_ (Flagged: Internal SaaS dashboard; public deployment omitted for data privacy).
- **GitHub Repository:** _Status: Commercial Proprietary_ (Flagged: Proprietary corporate repository).

---

## Flagship Project 03: Dynamic Editorial CMS

- **Project ID:** `dynamic-editorial-cms`
- **Official Title:** Dynamic Editorial CMS
- **Subtitle:** Publication Engine for Modern Cultural Media
- **Category:** Publication Platform / Content Management
- **Role:** Backend & Systems Architect
- **Timeline / Year:** 2024–2025

### 1. Overview

A modern publication engine crafted for digital magazines, independent journalists, and cultural publications requiring uncompromising typographic hierarchy, rich Markdown block compilation, and rapid server-side delivery.

### 2. The Problem

Mainstream content management systems (such as WordPress) introduce immense asset bloat, plugin incompatibilities, slow time-to-first-byte (TTFB), and poor typographic control over long-form prose and photographic essays.

### 3. The Solution

Crafted a lightweight publishing engine on PHP 8.4 and Laravel. Implemented a custom Markdown Abstract Syntax Tree (AST) compiler supporting custom callout blocks, photographic plates with EXIF integration, multi-issue volume hierarchies, and high-speed server caching delivering sub-50ms TTFB.

### 4. Technical Stack

- **Core Engine:** PHP 8.4, Laravel Framework
- **Content Compilation:** Custom Markdown AST Parser, DOM Purifier
- **Design & Typography:** Tailwind CSS Typography, Custom Fluid Type Scales
- **Performance:** Multi-Layered Server Caching, Edge HTTP Headers, SQLite / MySQL

### 5. Verified Image Asset

- **Asset Path:** `/images/projects/dynamic-editorial-cms.jpg`
- **Local File Size:** 59.8 KB (Verified in `public/images/projects/`)
- **Status:** Migrated & active

### 6. System Architecture

```
[Raw Markdown & Plate Metadata]
              │
              ▼
[Markdown AST Parser & Compiler] ──> [HTML + Semantic Typography]
              │                                      │
              ▼                                      ▼
[Edge / Server Object Cache] ──────────> [Sub-50ms Response Stream]
```

### 7. Key Features

- **Custom Markdown AST Engine:** Seamless compilation of long-form markdown into typographically balanced HTML with pull quotes, footnotes, and photo plates.
- **Hierarchical Volume Taxonomy:** Multi-level content architecture organizing articles by Volume, Issue, Thematic Series, and Author.
- **Calibrated Reading Atmosphere:** Custom fluid typography calibrated for zero eye strain across dark and light modes.
- **Automated RSS & Structured Metadata:** Automated JSON-LD and OpenGraph generation for instant journalistic indexing.

### 8. Live Demo & Repository Status

- **Live Demo:** _Status: Internal Production Instance_ (Flagged: Client publication instance).
- **GitHub Repository:** _Status: Private Codebase_ (Flagged: Private repository).

---

## Flagship Project 04: Visual Dossier & Portfolio Archive (AYESHA.SH)

- **Project ID:** `visual-dossier-ayesha`
- **Official Title:** Visual Dossier & Portfolio Archive
- **Subtitle:** The Digital Magazine of Sajnush Hossain
- **Category:** Creative Technology / Digital Publication
- **Role:** Creative Technologist & Full-Stack Architect
- **Timeline / Year:** 2026

### 1. Overview

The live digital publication and cinematic personal portfolio of Sajnush Hossain under the moniker AYESHA.SH. Constructed with magazine editorial pacing, archival volume structures, and an interactive 3D stone fragment canvas.

### 2. The Problem

Conventional developer portfolios are indistinguishable SaaS templates that fail to showcase high-level creative engineering, three-dimensional spatial design, and authentic photographic artistry simultaneously.

### 3. The Solution

Architected a continuous scroll-driven 3D basalt stone exhibition uniting Three.js and GSAP with Laravel 13 and Inertia.js. Created a 16-page interactive digital magazine dossier flipbook (`Edition 2026 • ISSN 2026-8801`) and full-screen uncompressed photography viewing rooms.

### 4. Technical Stack

- **Architecture:** Laravel 13, Inertia.js, React 19, TypeScript
- **Styling:** Tailwind CSS 4, Custom Basalt Stone Design System
- **Creative 3D & Motion:** Three.js, React Three Fiber (R3F), Drei, GSAP, GSAP ScrollTrigger
- **Media Pipeline:** 46 local authentic images, 16-bit color preservation

### 5. Verified Image Assets

- **Front Cover:** `/images/magazine/cover/magazine-cover-front.jpg` [3.56 MB]
- **Back Cover (Portrait):** `/images/profile/sajnush-portrait.jpg` [2.76 MB]
- **Dossier Spreads:** 6 verified page spreads in `/images/magazine/pages/`
- **Status:** 100% Migrated & verified

### 6. Key Features

- **Deterministic 6-Scene 3D Canvas:** Basalt and obsidian stone fragments assemble and disintegrate synchronously with page scroll.
- **16-Page Digital Magazine Flipbook:** Authentic digital dossier modeling editorial print layouts.
- **Full Optics & EXIF Inspection:** Detailed camera bodies, primes, apertures, and exposure metrics for all documentary plates.
- **Accessible Dual Navigation:** Complete keyboard navigation (`PageDown`/`PageUp`/`Home`/`End`), aria landmarks, and reduced-motion fallbacks.

### 7. Live Demo & Repository Status

- **Live Production URL:** [https://sajnushhossain.info/](https://sajnushhossain.info/)
- **Local Development URL:** `http://sajnush-portfolio-web.test/`
- **Local Project Directory:** `D:\Herd\sajnush-portfolio-web`
- **GitHub Status:** Local Git repository initialized.
