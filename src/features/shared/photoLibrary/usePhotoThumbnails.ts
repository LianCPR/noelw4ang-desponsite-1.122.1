import { useEffect, useState } from "react";
import { useStorageRepository } from "@/app/storageContext";

/** Loads thumbnail blobs for photo ids. Missing photos resolve to `null`. */
export function usePhotoThumbnails(ids: readonly string[]): Record<string, Blob | null> {
  const repo = useStorageRepository();
  const [thumbs, setThumbs] = useState<Record<string, Blob | null>>({});
  const key = ids.join("|");

  useEffect(() => {
    let cancelled = false;
    const missing = ids.filter((id) => !(id in thumbs));
    if (missing.length === 0) return;
    void (async () => {
      const loaded: Record<string, Blob | null> = {};
      for (const id of missing) {
        try {
          loaded[id] = (await repo.getPhoto(id))?.thumbnailBlob ?? null;
        } catch {
          loaded[id] = null;
        }
      }
      if (!cancelled) setThumbs((current) => ({ ...current, ...loaded }));
    })();
    return () => {
      cancelled = true;
    };
    // `thumbs` is intentionally not a dependency: it only caches results.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, repo]);

  return thumbs;
}
