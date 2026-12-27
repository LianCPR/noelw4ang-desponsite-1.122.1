import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  ArrowDown,
  ArrowUp,
  Download,
  ImagePlus,
  Sparkles,
  Trash2,
  X,
} from "lucide-react";
import { useTranslation } from "react-i18next";
import {
  Button,
  Container,
  EmptyState,
  ErrorState,
  LoadingIndicator,
  Typography,
} from "@/components/ui";
import { useStorageRepository } from "@/app/storageContext";
import type { DecorationKind, ScrapbookRecord } from "@/domain/models/creative";
import type { DecodedImage } from "@/features/shared/canvas/canvasKit";
import { useAutosave } from "@/features/shared/hooks/useAutosave";
import { usePhotoThumbnails } from "@/features/shared/photoLibrary/usePhotoThumbnails";
import { BlobImage } from "@/features/shared/ui/BlobImage";
import { ConfirmDialog } from "@/features/shared/ui/ConfirmDialog";
import { fieldClass, labelClass } from "@/features/shared/ui/fieldStyles";
import { PhotoPickerDialog } from "@/features/shared/ui/PhotoPickerDialog";
import { describeLibraryError } from "@/features/shared/ui/storageErrors";
import { useUiStore } from "@/stores/uiStore";
import {
  SCRAPBOOK_BACKGROUNDS,
  SCRAPBOOK_BACKGROUND_ORDER,
  SCRAPBOOK_CAPTION_MAX,
  SCRAPBOOK_DECORATION_KINDS,
  SCRAPBOOK_LAYOUTS,
  SCRAPBOOK_LAYOUT_ORDER,
  SCRAPBOOK_PAGE_SIZE,
} from "./domain/scrapbook.layouts";
import {
  decodeScrapbookImages,
  drawScrapbook,
  prepareScrapbookFonts,
  renderScrapbookBlob,
} from "./services/ScrapbookRenderer";
import {
  SCRAPBOOK_TITLE_MAX,
  ScrapbookValidationError,
  activePhotoIds,
  addDecoration,
  applyScrapbookEdit,
  deleteScrapbook,
  loadScrapbook,
  removeDecoration,
  saveScrapbook,
  setSlotCaption,
  setSlotPhoto,
  swapSlots,
  type ScrapbookEdit,
} from "./services/scrapbookService";

const PREVIEW_PIXELS = 1000;

function describeScrapbookError(error: unknown, t: ReturnType<typeof useTranslation>["t"]): string {
  if (error instanceof ScrapbookValidationError) {
    if (error.code === "title_too_long")
      return t("scrapbook:errors.titleTooLong", { max: SCRAPBOOK_TITLE_MAX });
    if (error.code === "caption_too_long")
      return t("scrapbook:errors.captionTooLong", { max: SCRAPBOOK_CAPTION_MAX });
    if (error.code === "no_free_anchor") return t("scrapbook:errors.noFreeAnchor");
  }
  return describeLibraryError(error, t);
}

export function ScrapbookEditorPage() {
  const { scrapbookId = "" } = useParams();
  const { t } = useTranslation();
  const navigate = useNavigate();
  const repo = useStorageRepository();
  const pushToast = useUiStore((state) => state.pushToast);

  const [record, setRecord] = useState<ScrapbookRecord | null>(null);
  const [loadState, setLoadState] = useState<"loading" | "ready" | "missing" | "error">("loading");
  const [fontsReady, setFontsReady] = useState(true);
  const [imageVersion, setImageVersion] = useState(0);
  const [pickerSlot, setPickerSlot] = useState<number | null>(null);
  const [confirmingDelete, setConfirmingDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  const recordRef = useRef<ScrapbookRecord | null>(null);
  const imagesRef = useRef<Map<string, DecodedImage>>(new Map());
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const loadBlob = useCallback(
    async (photoId: string) => (await repo.getPhoto(photoId))?.originalBlob,
    [repo],
  );

  const save = useCallback(async () => {
    const current = recordRef.current;
    if (!current) return;
    let preview = current.renderedPreviewBlob;
    try {
      const images = await decodeScrapbookImages(
        loadBlob,
        activePhotoIds(current),
        imagesRef.current,
      );
      imagesRef.current = images;
      preview = await renderScrapbookBlob(current, images, 900);
    } catch {
      // Keep the previous thumbnail; the data itself is still saved below.
    }
    const saved = await saveScrapbook(repo, { ...current, renderedPreviewBlob: preview });
    if (recordRef.current) {
      recordRef.current = {
        ...recordRef.current,
        renderedPreviewBlob: preview,
        updatedAt: saved.updatedAt,
      };
    }
  }, [repo, loadBlob]);

  const { status, markDirty, flush } = useAutosave(save);

  // Load the scrapbook.
  useEffect(() => {
    let cancelled = false;
    setLoadState("loading");
    void loadScrapbook(repo, scrapbookId)
      .then((loaded) => {
        if (cancelled) return;
        if (!loaded) {
          setLoadState("missing");
          return;
        }
        recordRef.current = loaded;
        setRecord(loaded);
        setLoadState("ready");
      })
      .catch(() => {
        if (!cancelled) setLoadState("error");
      });
    return () => {
      cancelled = true;
    };
  }, [repo, scrapbookId]);

  // Decode the photos the active layout shows.
  const photoKey = useMemo(() => (record ? activePhotoIds(record).join("|") : ""), [record]);
  useEffect(() => {
    if (!record) return;
    let cancelled = false;
    void decodeScrapbookImages(loadBlob, activePhotoIds(record), imagesRef.current).then(
      (images) => {
        if (cancelled) return;
        imagesRef.current = images;
        setImageVersion((version) => version + 1);
      },
    );
    return () => {
      cancelled = true;
    };
    // Only the set of photos matters here, not every caption keystroke.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [photoKey, loadBlob]);

  // Draw the live preview with the same renderer that produces the saved thumbnail.
  useEffect(() => {
    if (!record) return;
    let cancelled = false;
    const draw = () => {
      const canvas = canvasRef.current;
      const ctx = canvas?.getContext("2d");
      if (!canvas || !ctx) return;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      drawScrapbook(ctx, record, imagesRef.current, canvas.width / SCRAPBOOK_PAGE_SIZE);
    };
    draw();
    void prepareScrapbookFonts(record).then((ok) => {
      if (cancelled) return;
      setFontsReady(ok);
      if (ok) draw();
    });
    return () => {
      cancelled = true;
    };
  }, [record, imageVersion]);

  // Flush pending edits, then release decoded images when leaving the editor.
  useEffect(() => {
    const images = imagesRef;
    return () => {
      void flush().finally(() => {
        images.current.forEach((image) => image.close());
        images.current = new Map();
      });
    };
  }, [flush]);

  const edit = (change: ScrapbookEdit) => {
    const current = recordRef.current;
    if (!current) return;
    try {
      const next = applyScrapbookEdit(current, change);
      recordRef.current = next;
      setRecord(next);
      setNotice(null);
      markDirty();
    } catch (editError) {
      setNotice(describeScrapbookError(editError, t));
    }
  };

  const thumbs = usePhotoThumbnails(
    record?.slots.map((slot) => slot.photoId).filter((id): id is string => Boolean(id)) ?? [],
  );

  if (loadState === "loading") {
    return (
      <Container className="py-16">
        <LoadingIndicator label={t("common:status.loading")} />
      </Container>
    );
  }
  if (loadState === "missing" || loadState === "error" || !record) {
    return (
      <Container className="py-12">
        {loadState === "error" ? (
          <ErrorState
            title={t("scrapbook:errors.loadFailed")}
            description={t("memories:errors.generic")}
            action={
              <Link to="/memories">
                <Button variant="tertiary">{t("scrapbook:back")}</Button>
              </Link>
            }
          />
        ) : (
          <EmptyState
            title={t("scrapbook:notFound.title")}
            description={t("scrapbook:notFound.body")}
            action={
              <Link to="/memories">
                <Button
                  variant="tertiary"
                  leftIcon={<ArrowLeft className="h-4 w-4" aria-hidden="true" />}
                >
                  {t("scrapbook:back")}
                </Button>
              </Link>
            }
          />
        )}
      </Container>
    );
  }

  const layout = SCRAPBOOK_LAYOUTS[record.layoutId];
  const decorationName = (kind: DecorationKind) => t(`scrapbook:decorations.${kind}`);
  const allAnchorsUsed = record.decorations.length >= layout.anchors.length;

  const handleDelete = async () => {
    setDeleting(true);
    try {
      await deleteScrapbook(repo, record.id);
      recordRef.current = null; // nothing left to autosave
      pushToast({ type: "success", message: t("scrapbook:delete.done") });
      navigate("/memories");
    } catch (deleteError) {
      setConfirmingDelete(false);
      setNotice(describeScrapbookError(deleteError, t));
    } finally {
      setDeleting(false);
    }
  };

  return (
    <Container className="py-8 md:py-10">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <Link
          to="/memories"
          className="inline-flex min-h-[44px] items-center gap-2 font-sans text-sm font-semibold text-burgundy-600 hover:underline"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          {t("scrapbook:back")}
        </Link>
        <Link
          to={`/export?kind=scrapbook&id=${encodeURIComponent(record.id)}&from=${encodeURIComponent(`/memories/scrapbooks/${record.id}`)}`}
          onClick={() => void flush()}
          className="inline-flex min-h-[44px] items-center gap-2 rounded-md border border-brown-300 bg-cream-50 px-4 font-sans text-sm font-semibold text-brown-900 hover:bg-cream-200"
        >
          <Download className="h-4 w-4" aria-hidden="true" />
          {t("memories:actions.export")}
        </Link>
        <p
          role="status"
          data-testid="scrapbook-status"
          className="font-sans text-sm text-brown-600"
        >
          {t(`scrapbook:status.${status}`)}
          {status === "error" && (
            <button
              type="button"
              className="ml-2 font-semibold text-burgundy-600 underline"
              onClick={() => void flush()}
            >
              {t("scrapbook:status.retrySave")}
            </button>
          )}
        </p>
      </div>

      <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        <section
          aria-label={t("scrapbook:previewLabel")}
          className="lg:sticky lg:top-24 lg:self-start"
        >
          <div className="rounded-md border border-gold-400/40 bg-cream-50 p-3 shadow-noel-md">
            <canvas
              ref={canvasRef}
              role="img"
              aria-label={t("scrapbook:previewAlt")}
              data-testid="scrapbook-canvas"
              width={PREVIEW_PIXELS}
              height={PREVIEW_PIXELS}
              className="block aspect-square h-auto w-full rounded-sm"
            />
          </div>
          {!fontsReady && (
            <p className="mt-2 font-sans text-xs text-brown-600">
              {t("scrapbook:status.fontsFallback")}
            </p>
          )}
        </section>

        <div className="space-y-8">
          <div>
            <Typography variant="micro" className="text-burgundy-600">
              {t("scrapbook:eyebrow")}
            </Typography>
            <label htmlFor="scrapbook-title" className={`${labelClass} mt-2`}>
              {t("scrapbook:titleLabel")}
            </label>
            <input
              id="scrapbook-title"
              value={record.title}
              onChange={(event) => edit({ title: event.target.value })}
              placeholder={t("scrapbook:titlePlaceholder")}
              className={fieldClass}
            />
          </div>

          {notice && (
            <p
              role="alert"
              className="rounded-md border border-semantic-error px-3 py-2 text-sm text-semantic-error"
            >
              {notice}
            </p>
          )}

          <fieldset>
            <legend className="mb-2 font-display text-lg font-semibold text-brown-900">
              {t("scrapbook:layout.heading")}
            </legend>
            <div className="grid grid-cols-2 gap-2">
              {SCRAPBOOK_LAYOUT_ORDER.map((id) => (
                <button
                  key={id}
                  type="button"
                  aria-pressed={record.layoutId === id}
                  data-testid={`layout-${id}`}
                  onClick={() => edit({ layoutId: id })}
                  className={`min-h-[56px] rounded-md border px-3 py-2 text-left font-sans text-sm transition-colors ${
                    record.layoutId === id
                      ? "border-burgundy-600 bg-gold-100 text-burgundy-700"
                      : "border-brown-300 bg-cream-50 text-brown-900 hover:bg-cream-200"
                  }`}
                >
                  <span className="block font-semibold">{t(`scrapbook:layout.${id}`)}</span>
                  <span className="block text-xs text-brown-600">
                    {t("scrapbook:layout.photosCount", { count: SCRAPBOOK_LAYOUTS[id].slotCount })}
                  </span>
                </button>
              ))}
            </div>
          </fieldset>

          <fieldset>
            <legend className="mb-2 font-display text-lg font-semibold text-brown-900">
              {t("scrapbook:background.heading")}
            </legend>
            <div className="flex flex-wrap gap-3">
              {SCRAPBOOK_BACKGROUND_ORDER.map((id) => (
                <button
                  key={id}
                  type="button"
                  aria-pressed={record.backgroundId === id}
                  aria-label={t(`scrapbook:background.${id}`)}
                  title={t(`scrapbook:background.${id}`)}
                  onClick={() => edit({ backgroundId: id })}
                  style={{ backgroundColor: SCRAPBOOK_BACKGROUNDS[id].base }}
                  className={`h-11 w-11 rounded-full border-2 ${
                    record.backgroundId === id
                      ? "border-burgundy-600 ring-2 ring-gold-400"
                      : "border-brown-300"
                  }`}
                />
              ))}
            </div>
          </fieldset>

          <section aria-labelledby="slots-heading">
            <h2
              id="slots-heading"
              className="mb-1 font-display text-lg font-semibold text-brown-900"
            >
              {t("scrapbook:slots.heading")}
            </h2>
            <p className="mb-3 font-sans text-xs text-brown-600">{t("scrapbook:slots.keepNote")}</p>
            <ul className="space-y-3">
              {record.slots.slice(0, layout.slotCount).map((slot, index) => {
                const number = index + 1;
                return (
                  <li
                    key={index}
                    data-testid="scrapbook-slot"
                    className="rounded-md border border-brown-300/60 bg-cream-50 p-3"
                  >
                    <div className="flex gap-3">
                      <div className="h-20 w-20 shrink-0 overflow-hidden rounded-md bg-cream-200">
                        {slot.photoId ? (
                          <BlobImage
                            blob={thumbs[slot.photoId]}
                            alt={t("scrapbook:slots.slotLabel", { index: number })}
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          <span className="flex h-full items-center justify-center px-1 text-center font-sans text-[11px] text-brown-600">
                            {t("scrapbook:slots.empty")}
                          </span>
                        )}
                      </div>
                      <div className="min-w-0 flex-1 space-y-2">
                        <p className="font-sans text-sm font-semibold text-brown-900">
                          {t("scrapbook:slots.slotLabel", { index: number })}
                        </p>
                        <div className="flex flex-wrap gap-2">
                          <Button
                            variant="tertiary"
                            leftIcon={<ImagePlus className="h-4 w-4" aria-hidden="true" />}
                            onClick={() => setPickerSlot(index)}
                          >
                            {slot.photoId
                              ? t("scrapbook:slots.replace")
                              : t("scrapbook:slots.choose")}
                          </Button>
                          {slot.photoId && (
                            <Button
                              variant="tertiary"
                              aria-label={`${t("scrapbook:slots.remove")} — ${t("scrapbook:slots.slotLabel", { index: number })}`}
                              onClick={() =>
                                edit({ slots: setSlotPhoto(record.slots, index, null) })
                              }
                            >
                              <X className="h-4 w-4" aria-hidden="true" />
                            </Button>
                          )}
                          <Button
                            variant="tertiary"
                            disabled={index === 0}
                            aria-label={t("scrapbook:slots.moveEarlier", { index: number })}
                            onClick={() => {
                              edit({ slots: swapSlots(record.slots, index, index - 1) });
                              pushToast({
                                type: "info",
                                message: t("memories:toast.reordered", { position: index }),
                              });
                            }}
                          >
                            <ArrowUp className="h-4 w-4" aria-hidden="true" />
                          </Button>
                          <Button
                            variant="tertiary"
                            disabled={index === layout.slotCount - 1}
                            aria-label={t("scrapbook:slots.moveLater", { index: number })}
                            onClick={() => {
                              edit({ slots: swapSlots(record.slots, index, index + 1) });
                              pushToast({
                                type: "info",
                                message: t("memories:toast.reordered", { position: index + 2 }),
                              });
                            }}
                          >
                            <ArrowDown className="h-4 w-4" aria-hidden="true" />
                          </Button>
                        </div>
                      </div>
                    </div>
                    <label htmlFor={`caption-${index}`} className="sr-only">
                      {t("scrapbook:slots.caption", { index: number })}
                    </label>
                    <input
                      id={`caption-${index}`}
                      value={slot.caption}
                      maxLength={SCRAPBOOK_CAPTION_MAX}
                      placeholder={t("scrapbook:slots.captionPlaceholder")}
                      onChange={(event) =>
                        edit({ slots: setSlotCaption(record.slots, index, event.target.value) })
                      }
                      className={`${fieldClass} mt-3`}
                    />
                  </li>
                );
              })}
            </ul>
          </section>

          <section aria-labelledby="decor-heading">
            <h2
              id="decor-heading"
              className="mb-2 font-display text-lg font-semibold text-brown-900"
            >
              {t("scrapbook:decorations.heading")}
            </h2>
            <div className="flex flex-wrap gap-2">
              {SCRAPBOOK_DECORATION_KINDS.map((kind) => (
                <Button
                  key={kind}
                  variant="tertiary"
                  disabled={allAnchorsUsed}
                  leftIcon={<Sparkles className="h-4 w-4" aria-hidden="true" />}
                  aria-label={t("scrapbook:decorations.add", { name: decorationName(kind) })}
                  onClick={() =>
                    edit({ decorations: addDecoration(record.decorations, record.layoutId, kind) })
                  }
                >
                  {decorationName(kind)}
                </Button>
              ))}
            </div>
            {allAnchorsUsed && (
              <p className="mt-2 font-sans text-xs text-brown-600">
                {t("scrapbook:decorations.full")}
              </p>
            )}
            <ul
              aria-label={t("scrapbook:decorations.placed")}
              className="mt-3 flex flex-wrap gap-2"
            >
              {record.decorations.length === 0 && (
                <li className="font-sans text-sm text-brown-600">
                  {t("scrapbook:decorations.none")}
                </li>
              )}
              {record.decorations.map((decoration) => (
                <li key={decoration.id}>
                  <button
                    type="button"
                    aria-label={t("scrapbook:decorations.remove", {
                      name: decorationName(decoration.kind),
                    })}
                    onClick={() =>
                      edit({ decorations: removeDecoration(record.decorations, decoration.id) })
                    }
                    className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full border border-brown-300 bg-cream-50 px-3 font-sans text-sm text-brown-900 hover:bg-cream-200"
                  >
                    {decorationName(decoration.kind)}
                    <X className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </li>
              ))}
            </ul>
          </section>

          <div className="border-t border-brown-300/40 pt-4">
            <Button
              variant="tertiary"
              className="text-semantic-error"
              leftIcon={<Trash2 className="h-4 w-4" aria-hidden="true" />}
              onClick={() => setConfirmingDelete(true)}
            >
              {t("scrapbook:delete.button")}
            </Button>
          </div>
        </div>
      </div>

      <PhotoPickerDialog
        open={pickerSlot !== null}
        multiple={false}
        onClose={() => setPickerSlot(null)}
        onConfirm={(ids) => {
          if (pickerSlot !== null && ids[0])
            edit({ slots: setSlotPhoto(record.slots, pickerSlot, ids[0]) });
        }}
      />
      <ConfirmDialog
        open={confirmingDelete}
        title={t("scrapbook:delete.title")}
        message={t("scrapbook:delete.body", {
          title: record.title.trim() || t("scrapbook:untitled"),
        })}
        confirmLabel={t("scrapbook:delete.confirm")}
        cancelLabel={t("memories:actions.cancel")}
        busy={deleting}
        onConfirm={() => void handleDelete()}
        onCancel={() => setConfirmingDelete(false)}
      />
    </Container>
  );
}
