# NOELW4ANG — Experience Principles

## 1. Purpose

These principles govern every design, copywriting, and interaction decision in **NOELW4ANG**. When trade-offs arise between visual flair, feature density, and usability, these principles provide the tie-breaking standard.

---

## 2. Core UX Principles

### 1. Easy to Understand
- Every screen answers *"What can I do here?"* within three seconds.
- Controls use plain, natural language in both **English** and **Vietnamese**—avoiding technical jargon (e.g., "aspect ratio", "render", "canvas buffer") in user-facing labels.
- Progressive disclosure: show primary actions upfront (Capture, Customize, Export) and reveal fine-grained adjustments only when needed.

### 2. Fast to Use
- Minimize time from landing on NOELW4ANG to capturing the first photo or starting a creation.
- Avoid multi-page onboarding wizards or mandatory tutorials; embed lightweight, dismissible guidance directly in context.
- Provide instant visual feedback for every action (countdown ticks, filter previews, frame swaps, save confirmations).

### 3. Visually Delightful
- Evoke a **Cozy Christmas** atmosphere—warmth, nostalgia, and tactile craft—without sacrificing clarity or legibility.
- Use deliberate whitespace (Warm Cream breathing room) so user photos remain the hero of every screen.
- Avoid visual clutter, excessive snow/sparkle animations, or harsh neon red/green contrasts.

### 4. Mobile-First Interaction Considerations
- Mobile is a first-class experience, never a scaled-down afterthought.
- Primary controls (shutter button, toolbars, format selectors, export actions) must sit comfortably within thumb reach on handheld screens.
- Touch targets must be generous and well-spaced; gestures (pinch/drag to position photos or stickers) must have accessible button/slider alternatives.

### 5. Minimal Unnecessary Steps
- Users should never have to repeat work when moving between modules (e.g., a Photobooth strip flows directly into Creative Studio or Postcard Studio).
- Smart defaults (pre-selected popular frame, balanced countdown timing, ready-to-use export format) let users succeed in one tap while still allowing full customization.

### 6. Consistent Navigation
- Users always know where they are in NOELW4ANG and how to return Home or switch modules.
- Navigation labels, icons, and the **`en` / `vi` language switcher** remain predictable and consistently placed across Desktop, Tablet, and Mobile.
- Switching languages updates the interface immediately without losing the user's active creation or unsaved progress.

### 7. Accessible Controls
- All interactive elements support keyboard navigation, visible focus states, and screen-reader-friendly labels (`aria-label` / accessibility text) in **both English and Vietnamese**.
- Maintain strong color contrast across Warm Cream, Burgundy Red, Forest Green, Champagne Gold, and Warm Brown pairings.
- Respect reduced-motion preferences by toning down decorative animations when requested by the user's system.

### 8. Clear Permission Handling
- Never trigger a browser camera permission prompt unexpectedly on page load.
- Explain *why* camera access is needed in friendly, reassuring bilingual copy before requesting permission.
- If permission is denied or no camera is detected, offer a clear, helpful recovery path (instructions to re-enable, plus an immediate option to upload existing photos into Creative Studio or Postcard Studio).

### 9. Friendly Error and Empty States
- Errors and empty states never blame the user or expose raw technical codes.
- Every empty state (e.g., an empty Christmas Memories album) feels warm, inviting, and offers a direct call-to-action to create the first memory.
- Every error state (e.g., storage full, export interrupted, camera disconnected) explains what happened in plain language (`en` / `vi`) and provides a concrete next step.

### 10. No Forced Account Registration
- Core experiences—Photobooth, Creative Studio, Frames Gallery, Postcard Studio, Christmas Memories, and Export & Share—work completely without sign-up, login, or email collection.
- Users own their moments from the very first click.

---

## 3. Bilingual Experience Guardrails (`en` & `vi`)

- **Equal Craft:** Vietnamese experiences must feel just as warm, poetic, and natural as English—never like translated software.
- **Layout Resilience:** UI containers, buttons, and navigation bars must accommodate Vietnamese text (which can be slightly longer or include diacritics) without truncation, awkward wrapping, or clipped accents.
- **Brand Integrity:** **NOELW4ANG** always appears as `NOELW4ANG` in both languages.
