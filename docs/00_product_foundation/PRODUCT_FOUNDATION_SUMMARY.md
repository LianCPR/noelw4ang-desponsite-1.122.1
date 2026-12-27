# NOELW4ANG — Product Foundation Summary

## 1. Executive Overview

**NOELW4ANG** (*"Make Your Christmas Memories."*) is a premium, responsive Christmas interactive photobooth and creative experience platform built for **everyone**—individuals, friends, couples, families, groups, and casual visitors—across Desktop, Laptop, Tablet, and Mobile.

Rather than functioning as a utilitarian photo editor or a throwaway holiday landing page, NOELW4ANG integrates seven cohesive modules into one **Cozy Christmas** world, backed by **zero-account entry**, **privacy-first local-by-default storage**, and **full bilingual parity in English (`en`) and Vietnamese (`vi`)** from day one.

---

## 2. Foundation at a Glance

| Dimension | Confirmed Direction |
| :--- | :--- |
| **Product Name** | `NOELW4ANG` (never translated or altered) |
| **Vision** | *"Make Your Christmas Memories."* |
| **Five Pillars** | **Capture**, **Create**, **Customize**, **Preserve**, **Share** |
| **Core Modules** | Home, Photobooth (1/2/3/4/6 strips + retake + cam switch), Creative Studio, Frames Gallery (6 themes), Christmas Memories, Postcard Studio, Export & Share (PNG/JPEG + download + native share) |
| **Aesthetic Direction** | Cozy Christmas (blending Cozy, Vintage, Modern, and Playful) using Warm Cream, Burgundy Red, Forest Green, Champagne Gold, and Warm Brown |
| **Platform** | Fully responsive web application with equal craft on Mobile and Desktop |
| **Internationalization** | English (`en`, default) and Vietnamese (`vi`), accessible switcher, persistent preference, natural native copy |
| **Privacy & Access** | No forced account; explicit camera permission + immediate stream cleanup; local-only photo processing & storage by default |

---

## 3. Deliverable Index (`docs/00_product_foundation/`)

1. [PRODUCT_VISION.md](file:///h:/noelw4ang/docs/00_product_foundation/PRODUCT_VISION.md) — Vision, identity, five pillars, and Cozy Christmas direction.
2. [PRODUCT_SCOPE.md](file:///h:/noelw4ang/docs/00_product_foundation/PRODUCT_SCOPE.md) — Complete scope of all 7 modules, cross-module flows, confirmed vs. recommended items, and unresolved decisions.
3. [PRODUCT_REQUIREMENTS.md](file:///h:/noelw4ang/docs/00_product_foundation/PRODUCT_REQUIREMENTS.md) — Structured functional, i18n, privacy, and UX requirements (`P0`–`P2`).
4. [USER_PERSONAS.md](file:///h:/noelw4ang/docs/00_product_foundation/USER_PERSONAS.md) — Six core personas spanning individuals, friends, couples, families, groups, and casual visitors in `en` and `vi`.
5. [USER_JOURNEYS.md](file:///h:/noelw4ang/docs/00_product_foundation/USER_JOURNEYS.md) — Five end-to-end journeys including camera capture, permission-denied upload fallback, frame discovery, postcards, and memories.
6. [FEATURE_PRIORITY_MATRIX.md](file:///h:/noelw4ang/docs/00_product_foundation/FEATURE_PRIORITY_MATRIX.md) — Purpose, user value, dependencies, and `P0` / `P1` / `P2` prioritization.
7. [EXPERIENCE_PRINCIPLES.md](file:///h:/noelw4ang/docs/00_product_foundation/EXPERIENCE_PRINCIPLES.md) — Ten core UX principles and bilingual layout/experience guardrails.
8. [PRIVACY_AND_DATA_PRINCIPLES.md](file:///h:/noelw4ang/docs/00_product_foundation/PRIVACY_AND_DATA_PRINCIPLES.md) — Camera permission, stream cleanup, local-only defaults, and storage transparency.
9. [SUCCESS_METRICS.md](file:///h:/noelw4ang/docs/00_product_foundation/SUCCESS_METRICS.md) — Measurable benchmarks for time-to-photo, capture/export success, mobile parity, performance, and bilingual quality.
10. [I18N_STRATEGY.md](file:///h:/noelw4ang/docs/00_product_foundation/I18N_STRATEGY.md) — Bilingual architecture, switching behavior, tone, and layout resilience for `en` and `vi`.
11. [LANGUAGE_CONTENT_REQUIREMENTS.md](file:///h:/noelw4ang/docs/00_product_foundation/LANGUAGE_CONTENT_REQUIREMENTS.md) — Full translation scope, standardized terminology table, and content quality checklist.
12. [PRODUCT_FOUNDATION_SUMMARY.md](file:///h:/noelw4ang/docs/00_product_foundation/PRODUCT_FOUNDATION_SUMMARY.md) — Executive synthesis and readiness checklist.

---

## 4. Open Decisions to Resolve Before Phase 01

1. **First-Visit Browser Locale Detection:** Confirm whether first-time visitors with a `vi` browser locale auto-start in Vietnamese or if all first-time visitors start in English (`en`) until switching.
2. **Local Storage Threshold UX:** Define the exact capacity warning threshold and user prompt when browser-local storage nears full.
3. **Postcard Aspect Ratios:** Confirm exact supported card orientations for `P0` vs. `P1`.
4. **Print-Ready Export Presets:** Confirm whether print-specific sizing/bleed guidance belongs in `P1` or `P2`.
5. **Optional Audio Cues:** Confirm whether toggleable countdown/shutter sound effects (muted by default) are included in `P1`.

---

## 5. Phase 00 Sign-Off

- **Application Code Generated:** None (strictly Phase 00 product foundation).
- **Dependencies Installed:** None.
- **Readiness:** Ready to proceed to **Phase 01 (UI/UX Design & Information Architecture)** once stakeholder alignment on the five open decisions above is confirmed.
