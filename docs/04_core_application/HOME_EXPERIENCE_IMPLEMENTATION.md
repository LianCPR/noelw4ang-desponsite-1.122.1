# Phase 04.3 — Home Experience Implementation

Implemented in `src/features/home/HomePage.tsx` with data-driven frame concepts in `src/features/home/data/homeCatalog.ts` and bilingual copy in `src/i18n/locales/{en,vi}/home.json`:
- **Hero Section:** Cozy Christmas headline (*"Make Your Christmas Memories."* / *"Lưu Giữ Kỷ Niệm Giáng Sinh Của Bạn."*), supporting copy, Primary (`Start Photobooth`) & Secondary (`Open Creative Studio`) CTAs, local-privacy badge, `GentleSnowfall`, and layered strip + Midnight postcard visual composition.
- **Creative Entry Points:** Varied editorial layout—2-column spotlight for **Vintage Photobooth** & **Christmas Photo Studio**, paired with a 3-column row for **Frames**, **Memories**, and **Postcards**.
- **Featured Frames:** Data-driven showcase of all 6 confirmed themes (*Classic Christmas, Vintage Film, Snowy Dream, Cozy Winter, Pink Christmas, Midnight Christmas*) linking to `/frames?theme=<id>`.
- **Christmas Memories Intro:** Split Polaroid-stack composition highlighting private local-first saving and captions.
- **Postcard Intro:** Split stationery preview (`4:6` card preview with stamp and bilingual greeting) linking to `/postcards`.
