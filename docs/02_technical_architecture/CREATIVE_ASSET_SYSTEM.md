# Creative Asset System

## 1. Asset Categories

All creative assets are curated, bundled as lightweight static SVGs/WebP/JSON definitions, and registered in `AssetRegistry`:
1. **Frames (`FrameAsset`):** Organized under the 6 confirmed themes (*Classic Christmas, Vintage Film, Snowy Dream, Cozy Winter, Pink Christmas, Midnight Christmas*), with variants per layout (`single`, `strip-2`, `strip-3`, `strip-4`, `strip-6`, `postcard`).
2. **Filters (`FilterAsset`):** Parametric presets (`FilterConfig`) with `en`/`vi` names and thumbnail preview configs.
3. **Stickers (`StickerAsset`):** Crisp vector SVG holiday elements (holly, stars, ribbons, cocoa, postage stamps, wax seals) that scale cleanly to any export resolution.
4. **Backgrounds (`BackgroundAsset`):** Palette-harmonized colors and subtle paper/linen/starlight patterns (`P1`).
5. **Text Decorations & Fonts (`FontAsset`):** Pre-vetted Vietnamese-safe font choices + optional decorative caption styles.
6. **Postcard Templates (`PostcardTemplateAsset`):** Structured layouts defining photo slot bounds, `To / Message / From` text zones, and default decorative stamps.

---

## 2. Asset Metadata Model

```typescript
interface BaseAssetMeta {
  id: string;
  category: "frame" | "filter" | "sticker" | "background" | "template";
  theme?: "classic" | "vintage" | "snowy" | "cozy" | "pink" | "midnight";
  nameKey: string;        // i18n key (en & vi)
  descriptionKey?: string;
  tier: "P0" | "P1";
  tags: string[];
}
```

- **Lazy Loading:** Lightweight metadata loads upfront; full-resolution frame overlays and sticker SVGs load on demand when a theme/category is opened, keeping initial bundle size small.
- **Extensibility:** Adding new seasonal frames or stickers requires only adding the asset file and one registry entry—zero changes to rendering or UI code.
