import { useCallback, useEffect, useRef, useState } from "react";
import type { PostcardRecord, ScrapbookRecord } from "@/domain/models/creative";
import type { NormalizedAlbum, NormalizedMemory } from "@/domain/models/normalize";
import { useStorageRepository } from "@/app/storageContext";
import { listNormalizedAlbums } from "../services/albumService";
import { listNormalizedMemories } from "../services/memoryService";

export interface LibraryState {
  status: "loading" | "ready" | "error";
  memories: NormalizedMemory[];
  albums: NormalizedAlbum[];
  scrapbooks: ScrapbookRecord[];
  postcards: PostcardRecord[];
}

const INITIAL: LibraryState = {
  status: "loading",
  memories: [],
  albums: [],
  scrapbooks: [],
  postcards: [],
};

/** Loads everything the Memories dashboard shows from local storage. */
export function useLibrary() {
  const repo = useStorageRepository();
  const [state, setState] = useState<LibraryState>(INITIAL);
  const requestId = useRef(0);

  const reload = useCallback(async () => {
    const current = ++requestId.current;
    try {
      const [memories, albums, scrapbooks, postcards] = await Promise.all([
        listNormalizedMemories(repo),
        listNormalizedAlbums(repo),
        repo.listScrapbooks(),
        repo.listPostcards(),
      ]);
      // Ignore results of a superseded request so a slow load never overwrites newer data.
      if (current !== requestId.current) return;
      setState({ status: "ready", memories, albums, scrapbooks, postcards });
    } catch {
      if (current !== requestId.current) return;
      setState((previous) => ({ ...previous, status: "error" }));
    }
  }, [repo]);

  useEffect(() => {
    void reload();
    return () => {
      requestId.current += 1;
    };
  }, [reload]);

  return { ...state, reload };
}
