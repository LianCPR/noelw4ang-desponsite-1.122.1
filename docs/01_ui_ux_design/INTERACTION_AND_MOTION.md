# NOELW4ANG — Interaction & Motion Design

## 1. Motion Philosophy

Motion in **NOELW4ANG** feels **tactile, warm, and unhurried**—like handling heavy cardstock and analog film. Animations clarify spatial transitions and celebrate creative moments without ever delaying the user or straining mobile batteries.

---

## 2. Motion Specifications

| Interaction | Trigger | Duration & Easing | Behavior | Reduced-Motion Alternative |
| :--- | :--- | :--- | :--- | :--- |
| **Page / Route Transition** | Navigating between modules | `250ms` `cubic-bezier(0.22, 1, 0.36, 1)` | Subtle cross-fade (`opacity 0 → 1`) + `6px` vertical settle | Instant cross-fade (`100ms`), no vertical shift |
| **Hover Interaction** | Pointer hover on cards/links | `150ms` ease-out | Gentle `2px` card lift + shadow warm-up; button background shift | Color/border shift only, no lift |
| **Button Feedback** | Press / tap | `100ms` ease-out | Subtle `scale(0.97)` tactile press | Opacity/color feedback only |
| **Card Selection** | Selecting frame, filter, or template | `200ms` ease-out | Smooth border highlight + Champagne Gold badge pop | Instant border & badge state |
| **Modal / Drawer Transition** | Opening Export, Frame Detail, or Mobile Sheet | `280ms` ease-out | Desktop: `scale(0.96 → 1)` + fade; Mobile: slide-up from bottom | Instant fade-in (`100ms`) |
| **Camera Countdown** | Photobooth capture start | `1000ms` per tick | Numeral (`3, 2, 1`) scales `1.15 → 1.0` with soft Champagne Gold ring | Crisp numeral swap without scale bounce |
| **Capture Flash** | Each shutter trigger | `180ms` ease-out | Brief Warm Ivory (`#FFFDF9`, `0.75` opacity) overlay fade-out | Subtle border pulse (`150ms`)—no full-screen flash |
| **Snowfall Effect** | Home Hero & Export Success (optional) | Continuous slow drift | Low-density (`12–18` particles), `pointer-events: none`, GPU-friendly transform | **Completely disabled** |
| **Loading Animation** | Gallery load / Export render | `1200ms` loop | Soft Warm Linen shimmer on skeletons; smooth circular spinner on buttons | Static subtle pulse or static text indicator |
| **Export Feedback** | Successful PNG/JPEG download | `300ms` spring-like settle | Success toast slides in + gentle checkmark draw | Instant toast appearance |

---

## 3. Performance Guardrails

- Animate **only** `transform` and `opacity` to keep frame rates smooth on mid-range mobile devices.
- Never run ambient snowfall over the live Photobooth camera feed or Creative Studio canvas.
- Respect `@media (prefers-reduced-motion: reduce)` globally across all CSS and interactive states.
