import type { ProjectKind } from "@/domain/models/creative";
import type { NormalizedMemory } from "@/domain/models/normalize";

export type MemorySort = "newest" | "oldest";
export type MemoryAlbumFilter = "all" | "none" | (string & {});

export interface MemoryFilters {
  query: string;
  albumId: MemoryAlbumFilter;
  favoritesOnly: boolean;
  kind: ProjectKind | "all";
  sort: MemorySort;
}

export const DEFAULT_MEMORY_FILTERS: MemoryFilters = {
  query: "",
  albumId: "all",
  favoritesOnly: false,
  kind: "all",
  sort: "newest",
};

/** Lower-case and strip diacritics (including Vietnamese đ) so "an" finds "Ăn". */
export function foldText(value: string): string {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d")
    .replace(/Đ/g, "d")
    .toLowerCase()
    .trim();
}

export function hasActiveFilters(filters: MemoryFilters): boolean {
  return (
    filters.query.trim().length > 0 ||
    filters.albumId !== "all" ||
    filters.favoritesOnly ||
    filters.kind !== "all"
  );
}

export function filterMemories(
  memories: readonly NormalizedMemory[],
  filters: MemoryFilters,
): NormalizedMemory[] {
  const needle = foldText(filters.query);
  const result = memories.filter((memory) => {
    if (filters.favoritesOnly && !memory.favorite) return false;
    if (filters.albumId === "none" && memory.albumId) return false;
    if (
      filters.albumId !== "all" &&
      filters.albumId !== "none" &&
      memory.albumId !== filters.albumId
    ) {
      return false;
    }
    if (filters.kind !== "all" && memory.projectSnapshot?.kind !== filters.kind) return false;
    if (needle.length > 0) {
      const haystack = `${foldText(memory.title)}\n${foldText(memory.caption)}`;
      if (!haystack.includes(needle)) return false;
    }
    return true;
  });
  return result.sort((a, b) =>
    filters.sort === "newest" ? b.createdAt - a.createdAt : a.createdAt - b.createdAt,
  );
}
