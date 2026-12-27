import { useCallback, useEffect, useRef, useState } from "react";
import { useStorageRepository } from "@/app/storageContext";
import {
  canvasToBlob,
  decodeImage,
  fitLongEdge,
  type Ctx2D,
  type DecodedImage,
} from "@/features/shared/canvas/canvasKit";
import { useAutosave } from "@/features/shared/hooks/useAutosave";
import type { WorkRecord, WorkStore } from "./workService";

const PREVIEW_LONG_EDGE = 1100;
const THUMB_LONG_EDGE = 520;

export interface WorkRendering<T> {
  size: (record: T) => { width: number; height: number };
  /** Draws the record and returns the names of text areas that do not fit. */
  draw: (
    ctx: Ctx2D,
    record: T,
    image: DecodedImage | null,
    width: number,
    height: number,
  ) => string[];
  fonts: (record: T) => Promise<boolean>;
}

/**
 * Shared editor state for a saved artwork: loading, autosave, photo decoding and the live
 * preview. The preview, the stored thumbnail and the export all use the same `draw`.
 */
export function useWorkEditor<T extends WorkRecord>(
  store: WorkStore<T>,
  id: string,
  rendering: WorkRendering<T>,
) {
  const repo = useStorageRepository();
  const [record, setRecord] = useState<T | null>(null);
  const [loadState, setLoadState] = useState<"loading" | "ready" | "missing" | "error">("loading");
  const [overflow, setOverflow] = useState<string[]>([]);
  const [fontsReady, setFontsReady] = useState(true);
  const [imageState, setImageState] = useState<{ photoId: string | null; missing: boolean }>({
    photoId: null,
    missing: false,
  });
  const recordRef = useRef<T | null>(null);
  const imageRef = useRef<{ id: string; image: DecodedImage } | null>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const storeRef = useRef(store);
  const renderingRef = useRef(rendering);
  storeRef.current = store;
  renderingRef.current = rendering;

  const imageFor = useCallback(
    async (photoId: string | null): Promise<DecodedImage | null> => {
      if (!photoId) return null;
      if (imageRef.current?.id === photoId) return imageRef.current.image;
      const photo = await repo.getPhoto(photoId);
      if (!photo) return null;
      const image = await decodeImage(photo.originalBlob);
      imageRef.current?.image.close();
      imageRef.current = { id: photoId, image };
      return image;
    },
    [repo],
  );

  const save = useCallback(async () => {
    const current = recordRef.current;
    if (!current) return;
    let preview = current.renderedPreviewBlob;
    try {
      const image = await imageFor(current.photoId);
      const design = renderingRef.current.size(current);
      const size = fitLongEdge(design.width, design.height, THUMB_LONG_EDGE);
      const canvas = document.createElement("canvas");
      canvas.width = size.width;
      canvas.height = size.height;
      const ctx = canvas.getContext("2d");
      if (ctx) {
        renderingRef.current.draw(ctx, current, image, size.width, size.height);
        preview = await canvasToBlob(canvas, { type: "image/jpeg", quality: 0.88 });
      }
    } catch {
      // Keep the previous thumbnail; the document is still saved below.
    }
    // Deleted while the thumbnail was being drawn: do not bring it back.
    if (!recordRef.current) return;
    await storeRef.current.put({ ...current, renderedPreviewBlob: preview, updatedAt: Date.now() });
  }, [imageFor]);

  const { status, markDirty, flush } = useAutosave(save);

  useEffect(() => {
    let cancelled = false;
    setLoadState("loading");
    storeRef.current
      .get(id)
      .then((loaded) => {
        if (cancelled) return;
        if (!loaded) return setLoadState("missing");
        recordRef.current = loaded;
        setRecord(loaded);
        setLoadState("ready");
        // Newly created documents have no thumbnail yet.
        if (!loaded.renderedPreviewBlob) markDirty();
      })
      .catch(() => !cancelled && setLoadState("error"));
    return () => {
      cancelled = true;
    };
  }, [id, markDirty]);

  useEffect(() => {
    if (!record) return;
    let cancelled = false;
    void (async () => {
      let image: DecodedImage | null = null;
      try {
        image = await imageFor(record.photoId);
      } catch {
        image = null;
      }
      if (cancelled) return;
      setImageState({ photoId: record.photoId, missing: Boolean(record.photoId) && !image });
      const paint = () => {
        const canvas = canvasRef.current;
        const ctx = canvas?.getContext("2d");
        if (!canvas || !ctx) return;
        const design = renderingRef.current.size(record);
        const size = fitLongEdge(design.width, design.height, PREVIEW_LONG_EDGE);
        if (canvas.width !== size.width || canvas.height !== size.height) {
          canvas.width = size.width;
          canvas.height = size.height;
        }
        ctx.clearRect(0, 0, size.width, size.height);
        setOverflow(renderingRef.current.draw(ctx, record, image, size.width, size.height));
      };
      paint();
      const ready = await renderingRef.current.fonts(record);
      if (cancelled) return;
      setFontsReady(ready);
      if (ready) paint();
    })();
    return () => {
      cancelled = true;
    };
  }, [record, imageFor]);

  useEffect(
    () => () => {
      void flush().finally(() => {
        imageRef.current?.image.close();
        imageRef.current = null;
      });
    },
    [flush],
  );

  const edit = useCallback(
    (patch: Partial<T>) => {
      const current = recordRef.current;
      if (!current) return;
      const next = { ...current, ...patch };
      recordRef.current = next;
      setRecord(next);
      markDirty();
    },
    [markDirty],
  );

  /** Call before deleting so a pending autosave cannot recreate the document. */
  const forget = useCallback(() => {
    recordRef.current = null;
  }, []);

  return {
    record,
    loadState,
    edit,
    forget,
    status,
    flush,
    canvasRef,
    overflow,
    fontsReady,
    imageState,
  };
}
