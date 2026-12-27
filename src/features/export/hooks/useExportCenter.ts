import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { useStorageRepository } from "@/app/storageContext";
import { useExportHistoryStore } from "@/stores/exportHistoryStore";
import { usePreferencesStore } from "@/stores/preferencesStore";
import {
  DEFAULT_EXPORT_SETTINGS,
  EXPORT_FORMAT_SPECS,
  ExportError,
  getExportCap,
  isMobileViewport,
  resolveTargetLongEdge,
  type ExportFormat,
  type ExportItem,
  type ExportSettings,
} from "../domain/export.types";
import { archiveFilename } from "../services/filenames";
import { exportItem, runExportBatch, type BatchEntry } from "../services/ExportService";
import {
  expandGroup,
  listExportCompositions,
  listExportFrames,
  listExportPostcards,
  listExportGroups,
  listExportPhotos,
  listExportScrapbooks,
  type ExportGroup,
} from "../services/exportSources";
import { detectFormatSupport, type FormatSupport } from "../services/formats";
import {
  downloadBlob,
  getShareSupport,
  shareFiles,
  type ShareOutcome,
} from "../services/ShareService";
import { ZipTooLargeError, createZip } from "../services/zip";

export type SourceTab =
  "photos" | "compositions" | "postcards" | "frames" | "scrapbooks" | "albums" | "memories";
export const SOURCE_TABS: readonly SourceTab[] = [
  "photos",
  "compositions",
  "postcards",
  "frames",
  "scrapbooks",
  "albums",
  "memories",
];

/** One selectable card in the picker: a single item or a whole album/memory. */
export interface Selectable {
  key: string;
  title: string;
  subtitle?: string;
  createdAt: number;
  thumbnailBlob?: Blob;
  item?: ExportItem;
  group?: ExportGroup;
}

export type RunPhase = "idle" | "running" | "cancelling" | "finished";

const PHOTO_PAGE = 36;
const PREVIEW_LONG_EDGE = 720;

const DEEP_LINK_TAB: Record<string, SourceTab> = {
  photo: "photos",
  composition: "compositions",
  scrapbook: "scrapbooks",
  postcard: "postcards",
  frame: "frames",
  album: "albums",
  memory: "memories",
};

/** Only same-app paths are accepted as a "back" target. */
function safeBackPath(value: string | null): string | null {
  return value && value.startsWith("/") && !value.startsWith("//") ? value : null;
}

export function useExportCenter() {
  const repo = useStorageRepository();
  const { t, i18n } = useTranslation();
  const [params] = useSearchParams();
  const preferredFormat = usePreferencesStore((state) => state.lastExportFormat);
  const setPreferredFormat = usePreferencesStore((state) => state.setLastExportFormat);
  const addHistory = useExportHistoryStore((state) => state.addEntries);

  const [loadState, setLoadState] = useState<"loading" | "ready" | "error">("loading");
  const [photos, setPhotos] = useState<Selectable[]>([]);
  const [hasMorePhotos, setHasMorePhotos] = useState(false);
  const [compositions, setCompositions] = useState<Selectable[]>([]);
  const [scrapbooks, setScrapbooks] = useState<Selectable[]>([]);
  const [postcards, setPostcards] = useState<Selectable[]>([]);
  const [frames, setFrames] = useState<Selectable[]>([]);
  const [albums, setAlbums] = useState<Selectable[]>([]);
  const [memories, setMemories] = useState<Selectable[]>([]);

  const [tab, setTab] = useState<SourceTab>("photos");
  const [selected, setSelected] = useState<ReadonlySet<string>>(new Set());
  const [settings, setSettings] = useState<ExportSettings>({
    ...DEFAULT_EXPORT_SETTINGS,
    format: preferredFormat,
  });
  const [support, setSupport] = useState<FormatSupport | null>(null);

  const [phase, setPhase] = useState<RunPhase>("idle");
  const [entries, setEntries] = useState<BatchEntry[]>([]);
  const [message, setMessage] = useState<{ tone: "info" | "error"; text: string } | null>(null);
  const [previewBlob, setPreviewBlob] = useState<Blob | null>(null);
  const [previewState, setPreviewState] = useState<"idle" | "loading" | "ready" | "failed">("idle");

  const controller = useRef<AbortController | null>(null);
  const filenames = useRef(new Map<string, string>());
  const deepLinkApplied = useRef(false);

  const dateFormatter = useMemo(
    () => new Intl.DateTimeFormat(i18n.language, { dateStyle: "medium" }),
    [i18n.language],
  );
  const isMobile = isMobileViewport();
  const cap = getExportCap(isMobile);

  /* ----------------------------------------------------------- loading */

  useEffect(() => {
    let cancelled = false;
    void detectFormatSupport().then((result) => !cancelled && setSupport(result));
    return () => {
      cancelled = true;
    };
  }, []);

  const photoTitle = useCallback(
    (createdAt: number) =>
      t("export:sources.photoLabel", { date: dateFormatter.format(createdAt) }),
    [t, dateFormatter],
  );

  const loadPhotos = useCallback(
    async (offset: number) => {
      const items = await listExportPhotos(repo, (photo) => photoTitle(photo.createdAt), {
        limit: PHOTO_PAGE,
        offset,
      });
      const cards: Selectable[] = items.map((item) => ({
        key: item.key,
        title: item.title,
        createdAt: item.createdAt,
        thumbnailBlob: item.thumbnailBlob,
        item,
      }));
      setPhotos((current) => (offset === 0 ? cards : [...current, ...cards]));
      setHasMorePhotos(items.length === PHOTO_PAGE);
    },
    [repo, photoTitle],
  );

  useEffect(() => {
    let cancelled = false;
    setLoadState("loading");
    void (async () => {
      try {
        const [comps, books, groups, cards, framed] = await Promise.all([
          listExportCompositions(repo),
          listExportScrapbooks(repo),
          listExportGroups(repo),
          listExportPostcards(repo),
          listExportFrames(repo),
        ]);
        await loadPhotos(0);
        if (cancelled) return;
        const untitled = t("export:sources.untitled");
        const toCard = (item: ExportItem): Selectable => ({
          key: item.key,
          title: item.title.trim() || untitled,
          createdAt: item.createdAt,
          thumbnailBlob: item.thumbnailBlob,
          item,
        });
        const groupCard = (group: ExportGroup): Selectable => ({
          key: group.key,
          title: group.title.trim() || untitled,
          subtitle: t("export:sources.photosInGroup", { count: group.photoIds.length }),
          createdAt: group.createdAt,
          thumbnailBlob: group.thumbnailBlob,
          group,
        });
        setCompositions(comps.map(toCard));
        setScrapbooks(books.map(toCard));
        setPostcards(cards.map(toCard));
        setFrames(framed.map(toCard));
        setAlbums(groups.filter((g) => g.type === "album").map(groupCard));
        setMemories(groups.filter((g) => g.type === "memory").map(groupCard));
        setLoadState("ready");
      } catch {
        if (!cancelled) setLoadState("error");
      }
    })();
    return () => {
      cancelled = true;
    };
    // Reload only when the language (labels) or repository changes.
  }, [repo, t, loadPhotos]);

  /* --------------------------------------------------------- deep links */

  const backTo = safeBackPath(params.get("from"));
  useEffect(() => {
    if (loadState !== "ready" || deepLinkApplied.current) return;
    deepLinkApplied.current = true;
    const kind = params.get("kind");
    const id = params.get("id");
    if (!kind || !id || !(kind in DEEP_LINK_TAB)) return;
    setTab(DEEP_LINK_TAB[kind]!);
    setSelected(new Set([`${kind}:${id}`]));
  }, [loadState, params]);

  /* ---------------------------------------------------------- selection */

  const byTab: Record<SourceTab, Selectable[]> = {
    photos,
    compositions,
    postcards,
    frames,
    scrapbooks,
    albums,
    memories,
  };
  const everything = useMemo(
    () =>
      new Map(
        [
          ...photos,
          ...compositions,
          ...postcards,
          ...frames,
          ...scrapbooks,
          ...albums,
          ...memories,
        ].map((card) => [card.key, card]),
      ),
    [photos, compositions, postcards, frames, scrapbooks, albums, memories],
  );

  const selectedItems = useMemo<ExportItem[]>(() => {
    const items: ExportItem[] = [];
    for (const key of selected) {
      const card = everything.get(key);
      if (!card) continue;
      if (card.item) items.push(card.item);
      else if (card.group) {
        items.push(
          ...expandGroup(card.group, (index) =>
            t("export:sources.photoNumber", { index: index + 1 }),
          ),
        );
      }
    }
    return items;
  }, [selected, everything, t]);

  const toggle = (key: string) =>
    setSelected((current) => {
      const next = new Set(current);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
  const selectAll = (which: SourceTab) =>
    setSelected((current) => new Set([...current, ...byTab[which].map((card) => card.key)]));
  const clearSelection = () => setSelected(new Set());

  const updateSettings = (patch: Partial<ExportSettings>) => {
    setSettings((current) => ({ ...current, ...patch }));
    if (patch.format) setPreferredFormat(patch.format);
  };

  // If the saved preference is not supported here, fall back and say so in the UI.
  useEffect(() => {
    if (support && !support[settings.format]) {
      const fallback = (["png", "jpeg", "webp"] as const).find((format) => support[format]);
      if (fallback) setSettings((current) => ({ ...current, format: fallback }));
    }
  }, [support, settings.format]);

  /* ------------------------------------------------------------ preview */

  const previewItem = selectedItems[0];
  const previewKey = previewItem ? `${previewItem.key}|${settings.format}|${settings.quality}` : "";
  useEffect(() => {
    setPreviewBlob(null);
    if (!previewItem || !support) {
      setPreviewState("idle");
      return;
    }
    const abort = new AbortController();
    setPreviewState("loading");
    const timer = window.setTimeout(() => {
      exportItem(previewItem, settings, {
        repo,
        signal: abort.signal,
        support,
        longEdgeOverride: PREVIEW_LONG_EDGE,
      })
        .then((result) => {
          if (abort.signal.aborted) return;
          setPreviewBlob(result.blob);
          setPreviewState("ready");
        })
        .catch((error) => {
          if (abort.signal.aborted || (error instanceof ExportError && error.code === "cancelled"))
            return;
          setPreviewState("failed");
        });
    }, 250);
    return () => {
      window.clearTimeout(timer);
      abort.abort();
    };
    // `previewKey` captures every input that changes the preview.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [previewKey, support, repo]);

  /* ------------------------------------------------------------ running */

  const applyEntry = useCallback((entry: BatchEntry) => {
    setEntries((current) => {
      const index = current.findIndex((existing) => existing.item.key === entry.item.key);
      if (index < 0) return [...current, entry];
      const next = [...current];
      next[index] = entry;
      return next;
    });
  }, []);

  const record = useCallback(
    (finished: readonly BatchEntry[]) => {
      addHistory(
        finished
          .filter((entry) => entry.status === "done" || entry.status === "failed")
          .map((entry) => ({
            filename: entry.filename,
            sourceKind: entry.item.kind,
            format: settings.format,
            status: entry.status === "done" ? ("done" as const) : ("failed" as const),
            exportedAt: Date.now(),
            ...(entry.result
              ? {
                  width: entry.result.width,
                  height: entry.result.height,
                  bytes: entry.result.bytes,
                }
              : {}),
          })),
      );
    },
    [addHistory, settings.format],
  );

  const run = async (items: readonly ExportItem[], reuseNames: boolean) => {
    const abort = new AbortController();
    controller.current = abort;
    setPhase("running");
    setMessage(null);
    const finished = await runExportBatch(items, settings, {
      repo,
      signal: abort.signal,
      isMobile,
      filenames: reuseNames ? filenames.current : undefined,
      onChange: applyEntry,
    });
    for (const entry of finished) filenames.current.set(entry.item.key, entry.filename);
    record(finished);
    controller.current = null;
    setPhase("finished");
  };

  const start = async () => {
    if (selectedItems.length === 0) return;
    filenames.current = new Map();
    setEntries([]);
    await run(selectedItems, false);
  };

  const retryFailed = async () => {
    const failed = entries.filter(
      (entry) => entry.status === "failed" || entry.status === "cancelled",
    );
    if (failed.length === 0) return;
    await run(
      failed.map((entry) => entry.item),
      true,
    );
  };

  const cancel = () => {
    setPhase("cancelling");
    controller.current?.abort();
  };

  const reset = () => {
    setEntries([]);
    setPhase("idle");
    setMessage(null);
  };

  /* ---------------------------------------------------------- delivering */

  const done = entries.filter((entry) => entry.status === "done" && entry.result);

  const download = (entry: BatchEntry) => {
    if (entry.result) downloadBlob(entry.result.blob, entry.filename);
  };

  const downloadAll = async () => {
    if (done.length === 0) return;
    try {
      const zip = await createZip(
        done.map((entry) => ({ name: entry.filename, blob: entry.result!.blob })),
      );
      const name = archiveFilename(done[0]!.item.nameHint || done[0]!.item.namePrefix);
      downloadBlob(zip, name);
      addHistory([
        {
          filename: name,
          sourceKind: "archive",
          format: "zip",
          status: "done",
          exportedAt: Date.now(),
          bytes: zip.size,
        },
      ]);
    } catch (error) {
      setMessage({
        tone: "error",
        text:
          error instanceof ZipTooLargeError
            ? t("export:errors.zipTooLarge")
            : t("export:errors.generic"),
      });
    }
  };

  const toFiles = (list: readonly BatchEntry[]) =>
    list.map(
      (entry) => new File([entry.result!.blob], entry.filename, { type: entry.result!.mimeType }),
    );

  const shareSupport = useMemo(() => getShareSupport(toFiles(done)), [done]);

  const share = async (list: readonly BatchEntry[]) => {
    const outcome: ShareOutcome = await shareFiles(toFiles(list));
    const key = {
      shared: "shared",
      cancelled: "cancelled",
      unsupported: "unsupported",
      failed: "failed",
    }[outcome];
    setMessage({ tone: outcome === "failed" ? "error" : "info", text: t(`export:share.${key}`) });
  };

  useEffect(
    () => () => {
      controller.current?.abort();
    },
    [],
  );

  return {
    loadState,
    tab,
    setTab,
    byTab,
    hasMorePhotos,
    loadMorePhotos: () => loadPhotos(photos.length),
    selected,
    selectedItems,
    toggle,
    selectAll,
    clearSelection,
    settings,
    updateSettings,
    support,
    cap,
    sizeEdge: (size: ExportSettings["size"]) => resolveTargetLongEdge(size, cap),
    formatExtension: EXPORT_FORMAT_SPECS[settings.format].extension,
    phase,
    entries,
    done,
    message,
    start,
    retryFailed,
    cancel,
    reset,
    download,
    downloadAll,
    share,
    shareSupport,
    previewItem,
    previewBlob,
    previewState,
    backTo,
    formatLabel: (format: ExportFormat) => format.toUpperCase(),
  };
}
