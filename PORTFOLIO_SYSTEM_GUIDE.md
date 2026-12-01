# SAJNUSH — PORTFOLIO SYSTEM ARCHITECTURE GUIDE

**Project Moniker:** SAJNUSH — The Art of Becoming  
**Platform Architecture:** Laravel 13 · PHP 8.4 · Inertia.js · React 19 · TypeScript · Tailwind CSS 4 · Vite · Three.js · React Three Fiber 9 · Drei · GSAP  
**Execution Environment:** Windows 11 · Laravel Herd  
**Production Domain Grounding:** [sajnushhossain.info](https://sajnushhossain.info/)

---

## 1. Architectural Philosophy & Strategy

The portfolio transforms the typical personal website into an **architectural exhibition in unlit space**. Built upon the core ethos _"Where Logic Meets The Shutter"_, it bridges disciplined full-stack software architecture with visceral documentary photography.

### Technology Stack Reconciliation

- **Backend:** Laravel 13 with PHP 8.4 running under Laravel Herd.
- **Controller Layer:** `HomeController.php` delivers Inertia page components with structured metadata.
- **Frontend:** Inertia.js (React 19 adapter) with full TypeScript coverage.
- **3D Spatial Engine:** Three.js and React Three Fiber 9 with Drei helpers.
- **Animation & Choreography:** GSAP ScrollTrigger managing a single continuous scroll timeline from $0.0$ to $6.0$.
- **Styling & Pacing:** Tailwind CSS v4 configured with high-contrast architectural tokens (`#050505` abyssal void, basalt, obsidian, brushed titanium, silver specular).

---

## 2. Directory & Component Structure

```
resources/
├── css/
│   └── app.css                         # Tailwind CSS 4, dark scrollbars, reduced-motion rules
├── views/
│   └── app.blade.php                   # Root Blade template with @viteReactRefresh & dark shell
└── js/
    ├── app.tsx                         # React 19 Inertia client entrypoint
    ├── hooks/
    │   └── useReducedMotion.ts         # Reactive accessibility hook for motion preference
    ├── data/
    │   ├── profile.ts                  # Authentic biography, philosophy quotes, and manifesto
    │   ├── projects.ts                 # Verified case studies (E-Commerce, Admin, CMS, Dossier)
    │   ├── skills.ts                   # 5 technical capability matrices (Frontend, 3D, Backend, Tooling, Optics)
    │   ├── photography.ts              # Authentic collections (Jashore, Harbin, Portraits, Monoliths)
    │   └── contact.ts                  # Verified channels (Email, WhatsApp +8801949387422, Location)
    ├── animations/
    │   ├── gsap.ts                     # GSAP and ScrollTrigger initialization
    │   ├── masterTimeline.ts           # Master timeline controller (progress 0.0 to 6.0)
    │   ├── fragmentAnimation.ts        # Deterministic 84-fragment mathematical coordinates
    │   └── sceneTransitions.ts         # Camera positions, targets, and FOV interpolation
    ├── components/
    │   ├── cinematic/
    │   │   ├── CinematicCanvas.tsx     # Lazy-loaded R3F Canvas with adaptive mobile DPR
    │   │   ├── FragmentSystem.tsx      # 84 basalt & obsidian shards with smooth lerping
    │   │   ├── CameraController.tsx    # Smooth camera interpolation and desktop mouse parallax
    │   │   ├── LightingRig.tsx         # Gallery quartz spotlight, rim lighting, and threshold glow
    │   │   ├── SceneIndicator.tsx      # Vertical Roman numeral chapter ruler (I to VI)
    │   │   └── SceneManager.tsx        # Sequential scene coordinator and modal triggers
    │   ├── interface/
    │   │   ├── Navigation.tsx          # Accessible header with skip link and mobile drawer
    │   │   ├── LoadingScreen.tsx       # Preloader curtain
    │   │   ├── ProjectViewer.tsx       # Deep-dive architecture modal with focus trapping
    │   │   └── PhotographyViewer.tsx   # Full-screen RAW photography lightbox with EXIF data
    │   └── scenes/
    │       ├── Awakening.tsx           # Scene I: Monogram & title reveal
    │       ├── Identity.tsx            # Scene II: Stone frame & authentic portrait
    │       ├── Creation.tsx            # Scene III: Three architectural project plinths
    │       ├── Structure.tsx           # Scene IV: Technical skills lattice
    │       ├── Perspective.tsx         # Scene V: Photographic gallery exhibition
    │       └── Connection.tsx          # Scene VI: Monumental portal & contact channels
    └── pages/
        └── Home.tsx                    # Master Inertia page connecting canvas and DOM
```

---

## 3. The Continuous 3D Fragment System

The 84 procedural stone shards follow a deterministic geometric algorithm generated once via `Mulberry32` (Seed: `20261120`). No random values are generated during rendering, ensuring full reversibility:

| Scene                  | Target 3D Formation               | Camera Position / FOV          | Visual Intent                                  |
| :--------------------- | :-------------------------------- | :----------------------------- | :--------------------------------------------- |
| **0. The Void**        | Dispersed wide ($r \in [8, 20]$)  | $[0, 1.8, 12.0]$ · $48^\circ$  | Shards suspended in primordial darkness        |
| **1. The Awakening**   | Vertical helical monolith         | $[0, 0, 8.5]$ · $42^\circ$     | Form emerges, "SAJNUSH" revealed               |
| **2. The Identity**    | Rectangular aperture frame        | $[0, 0, 6.8]$ · $40^\circ$     | Framing authentic portrait aperture            |
| **3. The Creation**    | 3 horizontal project plinths      | $[0, 0.2, 9.4]$ · $45^\circ$   | Wide view of engineering case studies          |
| **4. The Structure**   | Interlocking 3D geometric lattice | $[2.5, 1.8, 7.8]$ · $42^\circ$ | Isometric view of skill nodes and cross-braces |
| **5. The Perspective** | Dual angled gallery panels        | $[0, -0.1, 7.6]$ · $40^\circ$  | Perspective exhibition of documentary works    |
| **6. The Connection**  | Monumental architectural doorway  | $[0, -0.4, 8.2]$ · $44^\circ$  | Portal to contact and collaboration channels   |

---

## 4. Performance & Optimization Architecture

1. **Lazy Loading 3D Canvas:**
    - `CinematicCanvas.tsx` is loaded asynchronously via `React.lazy()` in `Home.tsx`.
    - Splits Three.js, React Three Fiber, and Drei into a separate chunk (`CinematicCanvas-*.js`), reducing initial DOM bundle weight to ~530 kB.
2. **Adaptive DPR Capping:**
    - Desktop viewports run at `dpr={[1, 1.75]}`.
    - Mobile viewports automatically cap to `dpr={[1, 1.25]}` to prevent GPU thermal throttling.
3. **PBR Material Sharing:**
    - All 84 shards share 4 immutable PBR stone materials (`basaltMaterial`, `obsidianMaterial`, `brushedTitaniumMaterial`, `chiseledSlateMaterial`), minimizing WebGL state changes and draw calls.
4. **Cubic Interpolation Easing:**
    - Shard transforms use cubic hermite smoothing ($3t^2 - 2t^3$) for weighted mechanical movement without jitter.

---

## 5. Accessibility (a11y) & Reduced-Motion Engine

1. **Reduced Motion (`prefers-reduced-motion`):**
    - Automatically disables camera mouse parallax in `CameraController.tsx`.
    - Tones down rotational fragment tumble in `FragmentSystem.tsx`, substituting stable linear interpolation.
    - Disables CSS title scaling in `Awakening.tsx`.
    - Replaces smooth auto-scrolling with instant jumps.
2. **Keyboard Navigation:**
    - `PageDown` / `Alt + ArrowDown`: Advance to next chapter.
    - `PageUp` / `Alt + ArrowUp`: Return to previous chapter.
    - `Home`: Scroll back to the primordial void.
    - `End`: Jump directly to the monumental connection portal.
    - `Escape`: Closes active project or photography modal and restores page scroll.
    - `ArrowLeft` / `ArrowRight`: Navigate previous/next photograph inside the lightbox.
3. **Accessible Markup:**
    - `<a href="#main-content">Skip to Content</a>` link.
    - Semantic ARIA landmarks (`banner`, `main`, `dialog`, `aria-modal`, `aria-label`, `aria-expanded`).
    - Explicit high-contrast focus rings (`focus-visible:ring-1 focus-visible:ring-[#f3f4f6]`).

---

## 6. Maintenance & Verification Commands

All local operations are fully compatible with Windows 11 and Laravel Herd:

- **Start Hot-Module Reloading (Vite):**
    ```powershell
    npm run dev
    ```
- **Build Production Assets:**
    ```powershell
    npm run build
    ```
- **Run TypeScript Typecheck:**
    ```powershell
    npx tsc --noEmit
    ```
- **Run PHP Tests (Pest):**
    ```powershell
    php artisan test
    ```
- **Run Code Style Formatting (Pint):**
    ```powershell
    vendor/bin/pint
    ```

---

## 7. Deployment Readiness Note

Per your directive, **no files have been deployed or published**. The entire application runs locally on your machine via Laravel Herd at your local `.test` domain.
