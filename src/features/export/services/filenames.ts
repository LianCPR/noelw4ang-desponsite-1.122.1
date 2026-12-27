import { EXPORT_FORMAT_SPECS, type ExportFormat, type ExportItem } from "../domain/export.types";

const MAX_STEM = 60;

/** Lower-case ASCII slug. Vietnamese diacritics (including đ) are folded, not dropped. */
export function slugify(value: string): string {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d")
    .replace(/Đ/g, "d")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, MAX_STEM)
    .replace(/-+$/g, "");
}

function pad(index: number): string {
  return String(index).padStart(3, "0");
}

/** `christmas-<prefix>[-<hint>]-<NNN>.<ext>`: ASCII only, safe on every file system. */
export function buildFilename(
  item: Pick<ExportItem, "namePrefix" | "nameHint">,
  index: number,
  format: ExportFormat,
): string {
  const parts = [
    "christmas",
    slugify(item.namePrefix),
    item.nameHint ? slugify(item.nameHint) : "",
  ].filter(Boolean);
  return `${parts.join("-")}-${pad(index)}.${EXPORT_FORMAT_SPECS[format].extension}`;
}

/**
 * Assigns a file name to every item of a batch. Counters run per name group so a batch
 * of 3 photobooth photos is `…-001`, `…-002`, `…-003`; a final pass guarantees uniqueness
 * even when two groups would otherwise collide.
 */
export function assignFilenames(
  items: readonly Pick<ExportItem, "namePrefix" | "nameHint">[],
  format: ExportFormat,
  existing: ReadonlySet<string> = new Set(),
): string[] {
  const counters = new Map<string, number>();
  const used = new Set(existing);
  return items.map((item) => {
    const group = `${item.namePrefix}|${item.nameHint ?? ""}`;
    let index = (counters.get(group) ?? 0) + 1;
    let name = buildFilename(item, index, format);
    while (used.has(name)) {
      index += 1;
      name = buildFilename(item, index, format);
    }
    counters.set(group, index);
    used.add(name);
    return name;
  });
}

export function archiveFilename(label: string): string {
  return `christmas-${slugify(label) || "export"}.zip`;
}
