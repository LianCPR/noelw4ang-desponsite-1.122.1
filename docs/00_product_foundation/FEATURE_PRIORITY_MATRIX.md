# NOELW4ANG — Feature Priority Matrix

## 1. Prioritization Framework

Features are classified into three release tiers:
- **P0 — Essential:** Required for the first functional release. Without these, NOELW4ANG cannot deliver its core promise (*"Make Your Christmas Memories"*).
- **P1 — Important:** High-value enhancements to be delivered once the P0 experience is stable, deepening creative freedom, scrapbook organization, and sharing.
- **P2 — Future:** Advanced capabilities and optional expansions for later phases.

---

## 2. Master Feature Priority Matrix

| Module | Feature | Purpose | User Value | Dependencies | Priority |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Platform** | Responsive layout (Desktop, Laptop, Tablet, Mobile) | Ensure equal craft on every screen size | Seamless creation on any device | Design system & layout architecture | **P0** |
| **Platform** | Bilingual UI (`en` default, `vi` secondary) & switcher | Serve English and Vietnamese visitors naturally | Native-feeling experience from day one | Translation key architecture & copywriting | **P0** |
| **Platform** | Zero-account access | Remove registration friction | Instant entry into creating | Local-first storage model | **P0** |
| **Home** | Cozy Christmas landing & quick-access hub | Orient visitors and set the festive mood | Clear, inspiring starting point | Visual identity & i18n | **P0** |
| **Home** | Featured templates & collections | Highlight curated starting points | Faster inspiration and creation | Frames Gallery | **P0** |
| **Photobooth** | Live camera preview & explicit permission flow | Build trust and enable real-time capture | Safe, predictable camera setup | Browser camera access | **P0** |
| **Photobooth** | Countdown & capture (1, 2, 3, 4, 6-photo strips) | Deliver classic photobooth pacing & variety | Fun solo or group strip sessions | Live camera preview | **P0** |
| **Photobooth** | Retake individual shots / restart session | Let users fix blinks or poses | Higher satisfaction with results | Capture state management | **P0** |
| **Photobooth** | Camera switching (front/rear/multi-cam) | Support mobile selfies and group setups | Essential on phones and tablets | Device multi-camera support | **P0** |
| **Photobooth** | Camera stream release on exit | Protect privacy and battery | Peace of mind and device health | Photobooth lifecycle | **P0** |
| **Photobooth** | Friendly permission-denied fallback to upload | Prevent dead ends when camera is blocked | Every visitor can still create | Creative Studio upload | **P0** |
| **Photobooth** | Pre-capture frame selection & optional shutter cues | Preview the vibe while posing | More cohesive strip results | Frames Gallery | **P1** |
| **Creative Studio** | Photo input (from Photobooth or device upload) | Unify live capture and existing photos | Flexibility for all users | Photobooth / file picker | **P0** |
| **Creative Studio** | Frame application & photo positioning (pan/zoom) | Fit photos cleanly inside chosen frames | Polished, well-composed keepsakes | Frames Gallery | **P0** |
| **Creative Studio** | Curated Christmas & vintage filters | Enhance mood and lighting | Instant visual elevation | Creative Studio canvas | **P0** |
| **Creative Studio** | Sticker library & custom text/typography | Personalize creations with festive flair | Creative expression | Bilingual font support | **P0** |
| **Creative Studio** | Background customization & layout editing | Fine-tune strip/collage look and spacing | Deeper creative control | Creative Studio canvas | **P1** |
| **Creative Studio** | Undo / Redo editing history | Encourage fearless experimentation | Forgiving editing flow | Studio state history | **P1** |
| **Frames Gallery** | 6 core collections (Classic, Vintage Film, Snowy Dream, Cozy Winter, Pink, Midnight) | Provide cohesive, curated seasonal aesthetics | Distinct styles for every mood | Visual design assets & i18n copy | **P0** |
| **Frames Gallery** | Direct "Use Frame" launch into Booth/Studio | Eliminate extra navigation steps | Faster path from browsing to making | Photobooth & Creative Studio | **P0** |
| **Frames Gallery** | Theme/format filtering | Help users find matching frames quickly | Easier discovery as catalog grows | Frames metadata | **P1** |
| **Postcard Studio** | Curated Christmas postcard templates | Turn photos into holiday greetings | Meaningful digital gifts | Visual assets & i18n | **P0** |
| **Postcard Studio** | Photo placement & editable greeting text | Personalize cards with photos and wishes | Fast, heartfelt card creation | Creative Studio / Upload | **P0** |
| **Postcard Studio** | Decorative elements (stamps, seals) & bilingual wish presets | Add authentic postcard charm quickly | Effortless writing in `en` / `vi` | i18n content library | **P1** |
| **Christmas Memories** | Local saving, memory gallery & personal captions | Preserve creations on the user's device | Keep holiday moments organized | Local device storage | **P0** |
| **Christmas Memories** | Clear storage limits notice & delete controls | Maintain transparency and user control | No surprise data loss | Local storage management | **P0** |
| **Christmas Memories** | Scrapbook layouts & multi-memory collections | Arrange memories like a digital album | Richer storytelling & nostalgia | Memories data model | **P1** |
| **Christmas Memories** | Re-open saved memory in Studio/Postcard | Iterate on past creations | Extends creative lifecycle | Studio & Postcard integration | **P1** |
| **Christmas Memories** | Local backup export/import bundle | Move memories between devices privately | Long-term preservation without cloud | Serialization format | **P2** |
| **Export & Share** | High-quality PNG & JPEG export + direct download | Save crisp files for any use | Reliable ownership of creations | Rendering pipeline | **P0** |
| **Export & Share** | Native device sharing (where supported) | Share directly to messaging/social apps | One-tap sharing on mobile/desktop | OS/browser share support | **P1** |
| **Export & Share** | Social/print-ready export presets | Optimize dimensions for specific uses | Ready for printing or specific feeds | Export pipeline | **P2** |
| **Future Expansion** | Seasonal/community opt-in sharing links | Share interactive links with distant loved ones | Effortless remote gifting | Explicit opt-in & privacy policy | **P2** |
| **Future Expansion** | Multi-photo animated recap / holiday slideshow | Turn Memories into a festive video/reel | Delightful end-of-season keepsake | Memories collections | **P2** |

---

## 3. Release Sequencing Summary

- **P0 Release Goal:** A complete, cohesive, bilingual (`en`/`vi`), privacy-first Cozy Christmas experience covering Landing → Photobooth (1/2/3/4/6 strips + retake + cam switch) → Creative Studio (frames, filters, stickers, text, positioning) → Frames Gallery (all 6 themes) → Postcard Studio (templates, photo, text) → Christmas Memories (local save, captions, delete) → Export (PNG/JPEG download).
- **P1 Release Goal:** Deepen craft and retention with background/layout editing, undo/redo, scrapbook layouts, postcard decorative stamps & bilingual greeting presets, native share sheet, and memory re-editing.
- **P2 Release Goal:** Explore portable local backup bundles, print/social presets, animated memory recaps, and strictly opt-in sharing links.
