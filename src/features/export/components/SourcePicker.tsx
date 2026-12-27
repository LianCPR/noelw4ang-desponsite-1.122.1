import { useRef } from "react";
import { Check } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/Button";
import { BlobImage } from "@/features/shared/ui/BlobImage";
import { SOURCE_TABS, type Selectable, type SourceTab } from "../hooks/useExportCenter";

export interface SourcePickerProps {
  tab: SourceTab;
  onTab: (tab: SourceTab) => void;
  byTab: Record<SourceTab, Selectable[]>;
  selected: ReadonlySet<string>;
  onToggle: (key: string) => void;
  onSelectAll: (tab: SourceTab) => void;
  onClear: () => void;
  hasMorePhotos: boolean;
  onLoadMore: () => void;
}

export function SourcePicker({
  tab,
  onTab,
  byTab,
  selected,
  onToggle,
  onSelectAll,
  onClear,
  hasMorePhotos,
  onLoadMore,
}: SourcePickerProps) {
  const { t, i18n } = useTranslation("export");
  const tabRefs = useRef<Partial<Record<SourceTab, HTMLButtonElement | null>>>({});
  const formatter = new Intl.DateTimeFormat(i18n.language, { dateStyle: "medium" });
  const cards = byTab[tab];

  const handleKey = (event: React.KeyboardEvent, index: number) => {
    const step = event.key === "ArrowRight" ? 1 : event.key === "ArrowLeft" ? -1 : 0;
    if (!step) return;
    event.preventDefault();
    const next = SOURCE_TABS[(index + step + SOURCE_TABS.length) % SOURCE_TABS.length]!;
    onTab(next);
    tabRefs.current[next]?.focus();
  };

  return (
    <div>
      <div role="tablist" aria-label={t("sources.tabsLabel")} className="mb-4 flex flex-wrap gap-2">
        {SOURCE_TABS.map((id, index) => (
          <button
            key={id}
            ref={(node) => {
              tabRefs.current[id] = node;
            }}
            id={`export-tab-${id}`}
            type="button"
            role="tab"
            aria-selected={tab === id}
            aria-controls={`export-panel-${id}`}
            tabIndex={tab === id ? 0 : -1}
            onClick={() => onTab(id)}
            onKeyDown={(event) => handleKey(event, index)}
            className={`min-h-[44px] rounded-full border px-4 font-sans text-sm font-semibold transition-colors ${
              tab === id
                ? "border-burgundy-600 bg-gold-100 text-burgundy-700"
                : "border-brown-300 bg-cream-50 text-brown-900 hover:bg-cream-200"
            }`}
          >
            {t(`sources.tabs.${id}`)}
            <span className="ml-1.5 font-normal text-brown-600">{byTab[id].length}</span>
          </button>
        ))}
      </div>

      <div id={`export-panel-${tab}`} role="tabpanel" aria-labelledby={`export-tab-${tab}`}>
        <p className="mb-3 font-sans text-sm text-brown-600">{t(`sources.tabHint.${tab}`)}</p>

        {cards.length === 0 ? (
          <p className="rounded-md bg-cream-200 px-4 py-8 text-center font-sans text-sm text-brown-600">
            {t(`sources.empty.${tab}`)}
          </p>
        ) : (
          <>
            <div className="mb-3 flex flex-wrap items-center gap-2">
              <Button variant="tertiary" onClick={() => onSelectAll(tab)}>
                {t("sources.selectAll")}
              </Button>
              <Button variant="tertiary" onClick={onClear} disabled={selected.size === 0}>
                {t("sources.clearSelection")}
              </Button>
            </div>
            <ul
              aria-label={t("a11y.itemList")}
              className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4"
            >
              {cards.map((card) => {
                const isSelected = selected.has(card.key);
                return (
                  <li key={card.key}>
                    <label className="relative block cursor-pointer">
                      <input
                        type="checkbox"
                        checked={isSelected}
                        onChange={() => onToggle(card.key)}
                        aria-label={t("a11y.selectItem", { title: card.title })}
                        className="peer sr-only"
                        data-testid="export-select"
                      />
                      <span
                        className={`block rounded-sm bg-cream-50 p-2 pb-3 shadow-polaroid transition-shadow peer-focus-visible:ring-2 peer-focus-visible:ring-burgundy-600 ${
                          isSelected ? "ring-2 ring-burgundy-600" : ""
                        }`}
                      >
                        <span className="relative block aspect-square overflow-hidden bg-cream-200">
                          <BlobImage
                            blob={card.thumbnailBlob}
                            alt=""
                            className="h-full w-full object-contain"
                          />
                          {isSelected && (
                            <span className="absolute right-1.5 top-1.5 flex h-6 w-6 items-center justify-center rounded-full bg-burgundy-600 text-cream-50">
                              <Check className="h-4 w-4" aria-hidden="true" />
                            </span>
                          )}
                        </span>
                        <span className="mt-2 block truncate font-sans text-sm font-semibold text-brown-900">
                          {card.title}
                        </span>
                        <span className="block truncate font-sans text-xs text-brown-600">
                          {card.subtitle ? `${card.subtitle} · ` : ""}
                          {formatter.format(card.createdAt)}
                        </span>
                      </span>
                    </label>
                  </li>
                );
              })}
            </ul>
            {tab === "photos" && hasMorePhotos && (
              <div className="mt-4 text-center">
                <Button variant="tertiary" onClick={onLoadMore}>
                  {t("sources.loadMore")}
                </Button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
