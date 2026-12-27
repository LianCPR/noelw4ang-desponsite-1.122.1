import { Search, X } from "lucide-react";
import { useTranslation } from "react-i18next";
import type { NormalizedAlbum } from "@/domain/models/normalize";
import { fieldClass } from "@/features/shared/ui/fieldStyles";
import { hasActiveFilters, type MemoryFilters as Filters } from "../services/memoryQuery";

export interface MemoryFiltersProps {
  filters: Filters;
  albums: readonly NormalizedAlbum[];
  resultCount: number;
  onChange: (next: Filters) => void;
  onClear: () => void;
}

export function MemoryFilters({
  filters,
  albums,
  resultCount,
  onChange,
  onClear,
}: MemoryFiltersProps) {
  const { t } = useTranslation("memories");
  const active = hasActiveFilters(filters);
  const set = (patch: Partial<Filters>) => onChange({ ...filters, ...patch });

  return (
    <form
      role="search"
      aria-label={t("filters.label")}
      onSubmit={(event) => event.preventDefault()}
      className="grid gap-3 rounded-md border border-brown-300/60 bg-cream-50 p-4 md:grid-cols-[minmax(0,2fr)_repeat(3,minmax(0,1fr))]"
    >
      <div className="relative md:col-span-1">
        <label htmlFor="memory-search" className="sr-only">
          {t("filters.search")}
        </label>
        <Search
          className="pointer-events-none absolute left-3 top-3.5 h-4 w-4 text-brown-600"
          aria-hidden="true"
        />
        <input
          id="memory-search"
          type="search"
          value={filters.query}
          onChange={(event) => set({ query: event.target.value })}
          placeholder={t("filters.searchPlaceholder")}
          className={`${fieldClass} pl-9`}
        />
      </div>

      <div>
        <label htmlFor="memory-album-filter" className="sr-only">
          {t("filters.album")}
        </label>
        <select
          id="memory-album-filter"
          value={filters.albumId}
          onChange={(event) => set({ albumId: event.target.value })}
          className={fieldClass}
        >
          <option value="all">{t("filters.allAlbums")}</option>
          <option value="none">{t("filters.noAlbum")}</option>
          {albums.map((album) => (
            <option key={album.id} value={album.id}>
              {album.name}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label htmlFor="memory-kind-filter" className="sr-only">
          {t("filters.type")}
        </label>
        <select
          id="memory-kind-filter"
          value={filters.kind}
          onChange={(event) => set({ kind: event.target.value as Filters["kind"] })}
          className={fieldClass}
        >
          <option value="all">{t("filters.allTypes")}</option>
          <option value="strip">{t("kind.strip")}</option>
          <option value="postcard">{t("kind.postcard")}</option>
          <option value="single">{t("kind.single")}</option>
        </select>
      </div>

      <div>
        <label htmlFor="memory-sort" className="sr-only">
          {t("filters.sort")}
        </label>
        <select
          id="memory-sort"
          value={filters.sort}
          onChange={(event) => set({ sort: event.target.value as Filters["sort"] })}
          className={fieldClass}
        >
          <option value="newest">{t("filters.newest")}</option>
          <option value="oldest">{t("filters.oldest")}</option>
        </select>
      </div>

      <div className="flex flex-wrap items-center gap-3 md:col-span-4">
        <button
          type="button"
          aria-pressed={filters.favoritesOnly}
          onClick={() => set({ favoritesOnly: !filters.favoritesOnly })}
          className={`min-h-[40px] rounded-full border px-4 font-sans text-sm font-semibold transition-colors ${
            filters.favoritesOnly
              ? "border-burgundy-600 bg-gold-100 text-burgundy-700"
              : "border-brown-300 text-brown-900 hover:bg-cream-200"
          }`}
        >
          {t("filters.favoritesOnly")}
        </button>
        <p role="status" className="font-sans text-sm text-brown-600">
          {t("filters.resultCount", { count: resultCount })}
        </p>
        {active && (
          <button
            type="button"
            onClick={onClear}
            className="ml-auto inline-flex min-h-[40px] items-center gap-1.5 rounded-md px-3 font-sans text-sm font-semibold text-burgundy-600 hover:bg-cream-200"
          >
            <X className="h-4 w-4" aria-hidden="true" />
            {t("actions.clearFilters")}
          </button>
        )}
      </div>
    </form>
  );
}
