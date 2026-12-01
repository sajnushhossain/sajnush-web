# SAJNUSH — MASTER IMPLEMENTATION PLAN

**Project:** The Art of Becoming  
**Platform:** Laravel 13 · Inertia.js · React 19 · TypeScript · Vite · Three.js · React Three Fiber · Drei · GSAP  
**Host Environment:** Windows 11 · Laravel Herd  
**Target URL (Production Reference):** [sajnushhossain.info](https://sajnushhossain.info/)

---

## 1. Architectural Strategy & Starter Reconciliation

### The Current State

- The freshly generated starter application currently has `laravel/vue-starter-kit` dependencies in `package.json`.
- The user's explicit mandate specifies:
    - **Laravel 13 + Inertia.js + React 19 + TypeScript + Tailwind CSS 4 + Vite**
    - **Three.js + React Three Fiber 9 + Drei + GSAP + GSAP ScrollTrigger**
    - **Do not reinstall React, Inertia, or Laravel** (keep the core Laravel framework and Inertia setup intact).
    - **Do not replace the existing Laravel starter architecture with a separate standalone app.**
    - **Preserve `.env` and system configurations.**

### Solution Path

1. Keep Laravel 13, Composer, and existing database/Fortify backend intact.
2. Configure Inertia and Vite to support React (`@inertiajs/react`, `@vitejs/plugin-react`, `react@19`, `react-dom@19`, `three`, `@react-three/fiber`, `@react-three/drei`, `gsap`).
3. Set up `resources/views/app.blade.php` to mount the Inertia React root cleanly while maintaining Tailwind CSS 4 and font optimizations.
4. Establish the unified TypeScript component structure in `resources/js/`.

---

## 2. Directory & Component Architecture

```
resources/js/
├── animations/
│   ├── fragmentAnimation.ts       # Deterministic fragment morphing calculations
│   ├── gsap.ts                    # GSAP core and ScrollTrigger registration
│   ├── masterTimeline.ts          # Centralized scroll timeline controller
│   └── sceneTransitions.ts        # Camera and lighting keyframe interpolation
├── components/
│   ├── cinematic/
│   │   ├── CameraController.tsx   # Smooth parallax and scroll camera rig
│   │   ├── CinematicCanvas.tsx    # R3F Canvas with WebGL context optimization
│   │   ├── FragmentMesh.tsx       # Single basalt fragment with PBR stone shader
│   │   ├── FragmentSystem.tsx     # Deterministic 120-shard spatial assembly engine
│   │   ├── LightingRig.tsx        # Architectural gallery spotlight rig
│   │   ├── SceneIndicator.tsx     # Minimalist vertical scene progress ruler
│   │   └── SceneManager.tsx       # Coordinates active scene states and overlays
│   ├── interface/
│   │   ├── LoadingScreen.tsx      # Editorial loading curtain with asset preloader
│   │   ├── Navigation.tsx         # Architectural header with discreet chapter links
│   │   ├── PhotographyViewer.tsx  # Full-screen gallery inspection modal
│   │   ├── ProjectViewer.tsx      # Deep-dive drawer for engineering masterworks
│   │   └── ScrollPrompt.tsx       # Subtle scroll cue indicator
│   └── scenes/
│       ├── Awakening.tsx          # Scene 1: Fragment emergence & monogram
│       ├── Identity.tsx           # Scene 2: Stone frame & authentic portrait
│       ├── Creation.tsx           # Scene 3: Three architectural project monoliths
│       ├── Structure.tsx          # Scene 4: Interlocking engineering skill lattice
│       ├── Perspective.tsx        # Scene 5: Suspended photographic exhibition
│       └── Connection.tsx         # Scene 6: Monumental portal & contact channels
├── data/
│   ├── contact.ts                 # Verified email, WhatsApp, and location
│   ├── photography.ts             # Jashore, Harbin, Portraits, Architecture
│   ├── profile.ts                 # Authentic bio, ethos, and experience
│   ├── projects.ts                # Real case studies (E-Commerce, Admin, CMS)
│   └── skills.ts                  # Engineering, 3D, and photographic competencies
├── pages/
│   └── Home.tsx                   # Master Inertia page binding 3D canvas and DOM
└── app.tsx                        # React 19 Inertia application entrypoint
```

---

## 3. Implementation Phases

### Phase 1: Content Research & Documentation (COMPLETED)

- [x] Crawl and inspect `sajnushhossain.info`.
- [x] Create `CONTENT_INVENTORY.md` with complete factual dossier.
- [x] Create `CONTENT_VERIFICATION.md` logging verified vs. unverified items.
- [x] Create `DESIGN_DIRECTION.md` specifying Dark Architectural Basalt aesthetics.
- [x] Create `IMPLEMENTATION_PLAN.md`.

### Phase 2: React 19, Three.js, R3F & GSAP Infrastructure

- [ ] Install required npm dependencies:
    - `react`, `react-dom`, `@types/react`, `@types/react-dom`
    - `@inertiajs/react`
    - `@vitejs/plugin-react`
    - `three`, `@types/three`
    - `@react-three/fiber`, `@react-three/drei`
    - `gsap`
- [ ] Update `vite.config.ts` to include React plugin while keeping existing Vite optimizations.
- [ ] Update `resources/views/app.blade.php` to resolve `.tsx` page components.
- [ ] Update `resources/js/app.tsx` with Inertia React root.
- [ ] Test build and dev pipeline to confirm zero compilation errors.

### Phase 3: Structured Data Layer

- [ ] Populate `resources/js/data/profile.ts` with authentic bio and quotes.
- [ ] Populate `resources/js/data/projects.ts` with verified project case studies.
- [ ] Populate `resources/js/data/skills.ts` with real technical matrix.
- [ ] Populate `resources/js/data/photography.ts` with real collections (Jashore, Harbin, Portraits, Brutalism).
- [ ] Populate `resources/js/data/contact.ts` with verified direct lines and links.

### Phase 4: The 3D Fragment System & Scene 1 (The Awakening)

- [ ] Build `FragmentSystem.tsx` with 80–120 deterministic basalt shards.
    - Compute fixed starting disperse coordinates $(x_0, y_0, z_0)$.
    - Compute target monolithic sculpture assembly coordinates $(x_1, y_1, z_1)$.
    - Implement custom PBR stone materials with basalt roughness, dark brushed reflections, and rim specular sheen.
- [ ] Build `CinematicCanvas.tsx` with R3F Canvas, ACESFilmicToneMapping, and performance DPR capping (`dpr={[1, 2]}`).
- [ ] Build `CameraController.tsx` with smooth lerp damping and subtle mouse parallax.
- [ ] Build `Awakening.tsx` scene overlay with editorial monogram and title reveals.
- [ ] Wire initial scroll behavior with GSAP ScrollTrigger and verify Scene 1 in browser.

### Phase 5: Complete Scene Assembly (Scenes 2 to 6)

- [ ] **Scene 2: The Identity**
    - Shards morph to form an architectural stone frame enclosing Sajnush's portrait.
    - Biography, ethos ("Where Logic Meets The Shutter"), and credentials reveal.
- [ ] **Scene 3: The Creation**
    - Shards separate into three architectural plinths displaying the three verified projects.
    - Interactive project detail triggers.
- [ ] **Scene 4: The Structure**
    - Shards snap into an interlocking geometric lattice representing backend, frontend, and 3D architectures.
    - Interactive skill nodes and technical metrics.
- [ ] **Scene 5: The Perspective**
    - Shards arrange into floating dual-aspect gallery panels.
    - Curated photographic works (Street & Life in Jashore, Harbin, Editorial Portraits).
- [ ] **Scene 6: The Connection**
    - Shards assemble into a monumental basalt portal.
    - Verified contact information, direct WhatsApp link, email, location, and copyright.

### Phase 6: Cinematic Interface & Interactivity

- [ ] **Navigation:** Minimalist fixed header with chapter jumps, volume indicator, and status.
- [ ] **Scene Indicator:** Architectural progress bar indicating current roman numeral scene (I to VI).
- [ ] **Project Viewer:** Modal/drawer for deep inspection of project architecture and code snippets.
- [ ] **Photography Viewer:** High-resolution full-screen lightbox for authentic visual works.
- [ ] **Keyboard & Accessibility:** Keyboard navigation (Arrow keys, Page Down/Up) mapped to scroll progress; WCAG high-contrast typography; `prefers-reduced-motion` detection.

### Phase 7: Build, Testing & Quality Assurance

- [ ] Execute `npm run build` to verify clean production compilation.
- [ ] Execute TypeScript checks (`tsc --noEmit`) to verify zero type errors.
- [ ] Check Laravel routing and view rendering via PHP tests/artisan commands.
- [ ] Verify zero console warnings, zero WebGL context leaks, and smooth 60fps scroll response.
