# NOELW4ANG — Sitemap & Routing

## 1. Sitemap

```text
NOELW4ANG
├── /                     Home (Landing & Quick-Access Hub)
├── /photobooth           Photobooth (Permission, Preview, Capture, Review)
├── /studio               Creative Studio (Canvas, Frames, Filters, Stickers, Text, Layout)
├── /frames               Frames Gallery (6 Curated Themes & Previews)
├── /memories             Christmas Memories (Local Album, Scrapbook, Captions, Storage Info)
├── /postcards            Postcard Studio (Templates, Photo Placement, Greeting Editor)
└── /export               Export & Share (Dedicated fallback route; primary UX is Export Modal)
```

---

## 2. Route Naming & Behavior Conventions

| Route | Module | Primary Role | Query / Context Support (Optional) |
| :--- | :--- | :--- | :--- |
| `/` | **Home** | Brand story, featured templates, module entry | `?lang=en\|vi` (optional shareable locale hint) |
| `/photobooth` | **Photobooth** | Live camera capture & strip review | `?frame=<theme-id>&layout=1\|2\|3\|4\|6` |
| `/studio` | **Creative Studio** | Photo editing, frames, filters, stickers, text | `?frame=<theme-id>&source=booth\|upload\|memory` |
| `/frames` | **Frames Gallery** | Browse 6 seasonal frame collections | `?theme=classic\|vintage\|snowy\|cozy\|pink\|midnight` |
| `/memories` | **Christmas Memories** | Local saved creations & scrapbook views | `?view=grid\|scrapbook` |
| `/postcards` | **Postcard Studio** | Greeting card templates & editor | `?template=<id>&source=studio\|memory` |
| `/export` | **Export & Share** | Export modal overlay anywhere; `/export` as direct route if needed | `?format=png\|jpeg` |

---

## 3. Navigation Rules

1. **No Dead-End Routes:** Every module displays the persistent header (Desktop) or bottom bar + top bar (Mobile) so users can always return Home or switch modules.
2. **Export & Share as Contextual Overlay:** While `/export` exists in the sitemap for completeness, the primary UX opens **Export & Share** as a focused modal/drawer directly over Photobooth Review, Creative Studio, Postcard Studio, or Christmas Memories so users stay anchored to their creation.
3. **Language Persistence:** Language selection (`en` or `vi`) is persisted locally; URLs remain clean and identical across both languages rather than duplicating every route path.
