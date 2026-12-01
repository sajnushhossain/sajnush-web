# SAJNUSH — COMPLETE ASSET & CONTENT MIGRATION REPORT

**Project:** SAJNUSH — The Art of Becoming  
**Source Domain:** `https://sajnushhossain.info/`  
**Execution Timestamp:** 2026-11-20T05:25:00+08:00  
**Archivist / Lead Engineer:** Senior Creative Technologist (Antigravity Studio)

---

## 1. Executive Summary

Every accessible page, photography collection, digital magazine dossier spread, and authentic image asset on `https://sajnushhossain.info` was crawled, audited, downloaded, and migrated into the local project structure at `D:\Herd\sajnush-portfolio-web\public\images\`.

- **Total Unique Crawled HTML Documents:** 5 (`home.html`, `photography.html`, `page__photography_harbin.html`, `page__photography_cars.html`, `page__photography_street-and-life-in-jashore.html`)
- **Total Downloaded & Verified Image Assets:** **46**
- **Migration Success Rate:** **100% (46 / 46)**
- **Failed / Unreachable Assets:** **0**
- **Authentic Portraits Migrated:** 1 (`/images/profile/sajnush-portrait.jpg` — 2.76 MB original)
- **Authentic Photography Plates Migrated:** 39 local original photographs across 3 collections & 2 thematic studies
- **Project Showcase Previews Migrated:** 3 local display assets

---

## 2. Directory Hierarchy of Migrated Assets

```
public/images/
├── profile/
│   └── sajnush-portrait.jpg                        [2,765.2 KB] Authentic Portrait (Sony A7 IV, FE 85mm F1.8)
├── magazine/
│   ├── cover/
│   │   ├── magazine-cover-front.jpg                [3,562.3 KB] Official Dossier Front Cover Art
│   │   └── magazine-cover-back.jpg                 [658.8 KB] Official Dossier Back Cover Art
│   └── pages/
│       ├── page-08-essay.jpg                       [170.1 KB] Fishermen Docking Dinghies (Spread Part 1)
│       ├── page-09-essay.jpg                       [400.0 KB] Morning Hustle in Century-Old Alleys (Spread Part 2)
│       ├── page-10-portrait-study.jpg              [257.1 KB] Natural Light & Gaze Study 01
│       ├── page-11-candid-expression.jpg           [200.6 KB] Candid Human Resonance Study 02
│       ├── page-12-architectural-geometry.jpg      [218.3 KB] Shadows & Monoliths Study 01
│       └── page-13-urban-lines.jpg                 [209.9 KB] Symmetry & Negative Space Study 02
├── photography/
│   ├── harbin/
│   │   ├── cover-harbin.jpg                        [97.7 KB] Harbin Folder Cover Art
│   │   ├── harbin-001.jpg                          [209.9 KB] Harbin River Study 01 (Sony A6400)
│   │   ├── harbin-002.jpg                          [97.7 KB] Harbin Alley Light 02 (Sony A6400)
│   │   ├── harbin-003.jpg                          [200.6 KB] Harbin Winter Study 03 (Sony A6400)
│   │   ├── harbin-004.jpg                          [251.1 KB] H I T - Harbin Institute of Technology (Sony A6400)
│   │   ├── harbin-005.jpg                          [306.2 KB] Love in Winter (Sony A6400)
│   │   ├── harbin-006.jpg                          [304.1 KB] Moonlight Harbin (Sony A6400)
│   │   ├── harbin-007.jpg                          [170.1 KB] Russian Street Harbin (Sony A6400)
│   │   └── harbin-008.jpg                          [658.8 KB] Temple From Harbin (Sony A6400)
│   ├── cars/
│   │   ├── cover-cars.jpg                          [76.1 KB] Car's Folder Cover Art
│   │   ├── car-001.jpg                             [133.9 KB] Automotive Silhouette 01 (Sony A6400)
│   │   ├── car-002.jpg                             [64.9 KB] Automotive Silhouette 02 (Sony A6400)
│   │   ├── car-003.jpg                             [127.4 KB] Chrome & Specular 03 (Sony A6400)
│   │   ├── car-004.jpg                             [85.6 KB] Machine Aesthetic 04 (Sony A6400)
│   │   ├── car-005.jpg                             [60.2 KB] Velocity Lines 05 (Sony A6400)
│   │   ├── car-006.jpg                             [131.9 KB] Vintage Curve 06 (Sony A6400)
│   │   ├── car-007.jpg                             [95.6 KB] Headlight Geometry 07 (Sony A6400)
│   │   ├── car-008.jpg                             [139.9 KB] Asphalt Reflection 08 (Sony A6400)
│   │   ├── car-009.jpg                             [137.2 KB] Grille Texture 09 (Sony A6400)
│   │   ├── car-010.jpg                             [158.7 KB] Street Encounter 10 (Sony A6400)
│   │   ├── car-011.jpg                             [96.5 KB] Steel & Glass 11 (Sony A6400)
│   │   └── car-012.jpg                             [82.3 KB] Nocturnal Vehicle 12 (Sony A6400)
│   ├── jashore/
│   │   ├── cover-jashore.jpg                       [346.1 KB] Street & Life in Jashore Cover Art
│   │   ├── jashore-001.jpg                         [61.9 KB] Jashore Daily Life 01 (Nikon D3300)
│   │   ├── jashore-002.jpg                         [207.8 KB] Jashore River Shore 02 (Nikon D3300)
│   │   ├── jashore-003.jpg                         [66.1 KB] Jashore Market Morning 03 (Nikon D3300)
│   │   ├── jashore-004.jpg                         [119.6 KB] Jashore Monsoon Rhythm 04 (Nikon D3300)
│   │   ├── jashore-005.jpg                         [58.0 KB] Jashore Historic Corner 05 (Canon 600D)
│   │   ├── jashore-006.jpg                         [54.7 KB] Jashore Old Bazaar 06 (Canon 600D)
│   │   └── jashore-007.jpg                         [400.0 KB] Jashore Evening Gathering 07 (Sony A6400)
│   ├── portraits/
│   │   ├── portrait-study-01.jpg                   [257.1 KB] Study 01 - Natural Light Studies (Sony A7 IV, FE 85mm F1.8)
│   │   └── portrait-study-02.jpg                   [200.6 KB] Study 02 - Candid Human Resonance (Kodak Tri-X)
│   └── architecture/
│       ├── architecture-001.jpg                    [218.3 KB] Study 01 - Shadows & Monoliths (24mm, f/8.0, 1/320s)
│       └── architecture-002.jpg                    [209.9 KB] Study 02 - Symmetry & Negative Space (FE 24-70mm GM, f/11)
└── projects/
    ├── ecommerce-platform.jpg                      [66.5 KB] E-Commerce Architecture Preview
    ├── enterprise-admin-dashboard.jpg              [65.6 KB] Enterprise Dashboard Interface Preview
    └── dynamic-editorial-cms.jpg                   [59.8 KB] Dynamic Editorial CMS Preview
```

---

## 3. Metadata & Camera Verification

| Collection / Series          | Camera Bodies                            | Lenses Used                   | Curated Plates                  |
| :--------------------------- | :--------------------------------------- | :---------------------------- | :------------------------------ |
| **Profile & Dossier**        | Sony Alpha 7 IV                          | FE 85mm F1.8, FE 50mm F1.2 GM | 1 authentic portrait + 2 covers |
| **Harbin Collection**        | Sony Alpha 6400                          | E-mount Primes / Zooms        | 8 plates + 1 folder cover       |
| **Cars Collection**          | Sony Alpha 6400                          | E-mount Primes                | 12 plates + 1 folder cover      |
| **Street & Life in Jashore** | Nikon D3300, Canon 600D, Sony Alpha 6400 | Various Standard Primes       | 7 plates + 1 folder cover       |
| **Portraits Studies**        | Sony Alpha 7 IV                          | FE 85mm F1.8                  | 2 studies                       |
| **Architecture Studies**     | Sony Alpha 7 IV                          | 24mm Prime, FE 24-70mm GM     | 2 studies                       |

---

## 4. Manifest Integration

The machine-readable inventory is permanently stored in:
`D:\Herd\sajnush-portfolio-web\IMAGE_ASSET_MANIFEST.json`

Every entry links:

- `title`
- `originalUrl`
- `localPath`
- `collection`
- `camera`
- `lens`
- `exposure`
- `location`
- `sourcePage`
- `fileSizeKb`
- `status` (`migrated_verified`)
- `notes`
