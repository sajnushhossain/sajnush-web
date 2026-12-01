# SAJNUSH — DESIGN DIRECTION

**Aesthetic Theme:** Dark Architectural — Black Stone & Floating Fragments  
**Concept:** The Art of Becoming  
**Domain:** [sajnushhossain.info](https://sajnushhossain.info/)  
**Role:** Senior Full-Stack Software Engineer & Creative Technologist

---

## 1. Visual Philosophy & Atmosphere

The experience is structured as a **monumental architectural exhibition in the dark**—a continuous, scroll-driven cinematic spatial journey. Rather than a flat SaaS website or a tech resume, the digital environment embodies tactile physical materiality: monolithic basalt, obsidian facets, dark hand-brushed titanium, and chiseled slate fragments hovering in a silent void.

### Negative Constraints (Strictly Prohibited Aesthetics)

- **No Neon / Cyberpunk:** No electric blues, laser purples, or cyber grids.
- **No Generic Glassmorphism:** No frosted plastic blur or candy-tinted glow.
- **No SaaS Dashboard Clutter:** No floating badge chips, cartoon vectors, or bouncy pop-in widgets.
- **No Random Jitter:** No unpredictable chaotic physics loops on every scroll turn.

---

## 2. Color Palette & Materiality

| Surface / Element               | Value                               | Description & Tactility                                            |
| :------------------------------ | :---------------------------------- | :----------------------------------------------------------------- |
| **Abyssal Void (Background)**   | `#050505` / `#000000`               | Pure unlit spatial black, absorbing ambient light                  |
| **Basalt / Obsidian**           | `#0f1012` to `#16181b`              | Rough chiseled black volcanic stone with micro-roughness           |
| **Brushed Dark Titanium**       | `#222428` to `#2d3036`              | Anodized brushed metal reflecting directional light                |
| **Silver Highlight & Specular** | `#c8cbcf` / `rgba(255,255,255,0.7)` | Subtle knife-edge specular glints across stone bevels              |
| **Warm-White Key Light**        | `#fff8ee` (3200K - 4000K)           | Directional gallery spotlight creating long, dramatic cast shadows |
| **Editorial Primary Text**      | `#f3f4f6` (95% brightness)          | Crisp, restrained bone white for titles and primary copy           |
| **Editorial Muted Text**        | `#8e929a` / `#5a5e67`               | Quiet slate grey for technical metadata, coordinates, and labels   |

---

## 3. Typography & Editorial Layout

The typographic system echoes luxury architectural monographs (such as _El Croquis_, _Detail_, or high-end archival art books):

- **Display & Monogram:**
    - High-contrast, stately serifs or clean, razor-sharp architectural sans-serifs with generous tracking (`letter-spacing: 0.15em` to `0.3em`).
    - Font Stack: `Cinzel`, `Instrument Sans`, `Playfair Display`, or system editorial serif fallback with geometric precision.
- **Technical Metadata & Coordinates:**
    - Crisp, condensed monospace (`JetBrains Mono`, `Space Mono`, or system `monospace`) for camera optics, EXIF data, lat/long coordinates, and dates.
- **Body & Prose:**
    - Restrained, legible neutral grotesque (`Instrument Sans` / `Inter` / system sans) at 15–17px with ample line-height (`1.6` to `1.8`) to preserve breathing space.
- **Compositional Grid:**
    - Asymmetric museum gallery pacing: expansive negative space, deliberate horizontal rhythm, anchored corner metadata, and strict alignment lines.

---

## 4. The 3D Fragment System & Physical Materials

### Fragment Material Parameters (Three.js PBR / MeshStandardMaterial)

- **Base Color:** Deep obsidian charcoal (`#0c0d0f`)
- **Roughness:** `0.78` (tactile stone body with fine microporosity)
- **Metalness:** `0.15` (non-metallic mineral base)
- **Roughness Map / Normal Map Simulation:** Procedural bump/noise calculating fine mineral veins and chipped facet edges.
- **Edge Specular Sheen:** Subtle fresnel rim reflection picking up directional warm-white spotlights (`#fffaed`, intensity `1.8`).

### Deterministic Fragment Coordinates

Every stone shard possesses a deterministic origin $[x_0, y_0, z_0, rx_0, ry_0, rz_0]$ and target coordinates for each of the six scenes. No `Math.random()` during runtime rendering:

- Scroll downward $\rightarrow$ fragments gravitate with mechanical elegance into ordered forms.
- Scroll upward $\rightarrow$ fragments reverse precisely back to their prior state without drift.

---

## 5. Lighting & Studio Environment

- **Key Light (Directional):**
    - Position: $[8, 12, 10]$
    - Color: `#fffaf0` (warm gallery quartz light)
    - Casts long, crisp directional shadows on stone facets.
- **Fill Light (Directional / Hemisphere):**
    - Position: $[-6, -4, -5]$
    - Color: `#10141c` (deep muted slate cool bounce)
    - Prevents total black clipping in deep crevices while preserving dramatic contrast.
- **Rim / Specular Highlight:**
    - Position: $[0, 5, -8]$
    - Color: `#e2e8f0` (subtle silver rim separating fragments from the pure black void).

---

## 6. Narrative Scene Sequence

1. **Scene 01: The Awakening**  
   _Sculpture:_ Raw dispersed obsidian fragments converge into a centered, heroic architectural monolith.  
   _Text:_ "SAJNUSH" monogram emerges from the shadows. Subtitle: "THE ART OF BECOMING".
2. **Scene 02: The Identity**  
   _Sculpture:_ The stone fragments split and re-align into a precise architectural rectangular frame.  
   _Visual:_ Within the stone frame, Sajnush's authentic portrait is illuminated with soft gallery lighting.  
   _Text:_ Full name, title (Frontend Architect & Documentary Photographer), philosophy quote.
3. **Scene 03: The Creation**  
   _Sculpture:_ Fragments divide into three horizontal spatial plinths supporting architectural project slabs.  
   _Interaction:_ E-Commerce Platform, Enterprise Admin Dashboard, Dynamic Editorial CMS.
4. **Scene 04: The Structure**  
   _Sculpture:_ Fragments lock into an intricate, interlocking geometric lattice (representing engineering systems, compilers, and database nodes).  
   _Content:_ Technical skills matrix, strict typing, cloud infrastructure, and architectural principles.
5. **Scene 05: The Perspective**  
   _Sculpture:_ Fragments pivot into dual gallery exhibition frames suspended in perspective.  
   _Visual:_ Verified documentary photographs ("Street & Life in Jashore", "Harbin Series", "Portraits").
6. **Scene 06: The Connection**  
   _Sculpture:_ All floating fragments converge to construct a monumental architectural portal / doorway.  
   _Content:_ Contact portal, email (`sajnushhossain.cse@gmail.com`), WhatsApp direct line, location, and copyright.
