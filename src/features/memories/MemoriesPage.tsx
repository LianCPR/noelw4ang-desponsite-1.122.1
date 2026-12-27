import { useCallback, useMemo, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { BookHeart, Camera, FolderPlus, Heart, Images, Plus, ShieldCheck } from "lucide-react";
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
import {
  getMemoryDisplayBlob,
  showsComposition,
  type NormalizedMemory,
} from "@/domain/models/normalize";
import { BlobImage } from "@/features/shared/ui/BlobImage";
import { describeLibraryError } from "@/features/shared/ui/storageErrors";
import { createScrapbook } from "@/features/scrapbook/services/scrapbookService";
import { useUiStore } from "@/stores/uiStore";
import { AlbumCard } from "./components/AlbumCard";
import { AlbumFormDialog } from "./components/AlbumFormDialog";
import { CreateMemoryDialog } from "./components/CreateMemoryDialog";
import { MemoryCard } from "./components/MemoryCard";
import { MemoryDetailDialog } from "./components/MemoryDetailDialog";
import { MemoryFilters } from "./components/MemoryFilters";
import { ScrapbookCard } from "./components/ScrapbookCard";
import { useLibrary } from "./hooks/useLibrary";
import { createAlbum } from "./services/albumService";
import { setMemoryFavorite } from "./services/memoryService";
import {
  DEFAULT_MEMORY_FILTERS,
  filterMemories,
  hasActiveFilters,
  type MemoryFilters as Filters,
} from "./services/memoryQuery";

export default function MemoriesPage() {
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();
  const repo = useStorageRepository();
  const pushToast = useUiStore((state) => state.pushToast);
  const library = useLibrary();
  const allSectionRef = useRef<HTMLElement>(null);

  const [filters, setFilters] = useState<Filters>(DEFAULT_MEMORY_FILTERS);
  const [openMemoryId, setOpenMemoryId] = useState<string | null>(null);
  const [creatingMemory, setCreatingMemory] = useState(false);
  const [creatingAlbum, setCreatingAlbum] = useState(false);
  const [creatingScrapbook, setCreatingScrapbook] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);

  const formatter = useMemo(
    () => new Intl.DateTimeFormat(i18n.language, { dateStyle: "medium" }),
    [i18n.language],
  );
  const filtering = hasActiveFilters(filters);
  const results = useMemo(
    () => filterMemories(library.memories, filters),
    [library.memories, filters],
  );

  const openMemory = library.memories.find((memory) => memory.id === openMemoryId) ?? null;
  const newest = [...library.memories].sort((a, b) => b.createdAt - a.createdAt);
  const favorites = newest.filter((memory) => memory.favorite);
  const featured = favorites[0] ?? newest[0];
  const counts = {
    strip: library.memories.filter((m) => m.projectSnapshot?.kind === "strip").length,
    postcard: library.memories.filter((m) => m.projectSnapshot?.kind === "postcard").length,
    single: library.memories.filter((m) => m.projectSnapshot?.kind === "single").length,
  };

  const toggleFavorite = useCallback(
    async (memory: NormalizedMemory) => {
      try {
        await setMemoryFavorite(repo, memory.id, !memory.favorite);
        pushToast({
          type: "success",
          message: t(
            memory.favorite ? "memories:toast.favoriteRemoved" : "memories:toast.favoriteAdded",
          ),
        });
        await library.reload();
      } catch (error) {
        setActionError(describeLibraryError(error, t));
      }
    },
    [repo, pushToast, t, library],
  );

  const applyCollection = (patch: Partial<Filters>) => {
    setFilters({ ...DEFAULT_MEMORY_FILTERS, ...patch });
    allSectionRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const handleNewScrapbook = async () => {
    setCreatingScrapbook(true);
    try {
      const scrapbook = await createScrapbook(repo);
      navigate(`/memories/scrapbooks/${scrapbook.id}`);
    } catch (error) {
      setActionError(describeLibraryError(error, t));
    } finally {
      setCreatingScrapbook(false);
    }
  };

  const renderGrid = (items: readonly NormalizedMemory[], label: string) => (
    <ul
      aria-label={label}
      className="grid grid-cols-2 gap-4 sm:gap-6 md:grid-cols-3 lg:grid-cols-4"
    >
      {items.map((memory) => (
        <li key={memory.id}>
          <MemoryCard
            memory={memory}
            dateLabel={formatter.format(memory.createdAt)}
            onOpen={(selected) => setOpenMemoryId(selected.id)}
            onToggleFavorite={(selected) => void toggleFavorite(selected)}
          />
        </li>
      ))}
    </ul>
  );

  const isEmpty =
    library.status === "ready" &&
    library.memories.length === 0 &&
    library.albums.length === 0 &&
    library.scrapbooks.length === 0;

  return (
    <Container className="py-10 md:py-14">
      <header className="mb-8 space-y-3">
        <Typography variant="micro" className="text-burgundy-600">
          {t("memories:eyebrow")}
        </Typography>
        <Typography variant="h1" as="h1">
          {t("memories:title")}
        </Typography>
        <Typography variant="bodyLg" className="max-w-2xl">
          {t("memories:subtitle")}
        </Typography>
        <p className="inline-flex items-center gap-2 rounded-full border border-forest-700/30 bg-cream-50 px-3 py-1.5 font-sans text-xs font-semibold text-forest-700">
          <ShieldCheck className="h-4 w-4" aria-hidden="true" />
          <span title={t("memories:storage.note")}>{t("memories:storage.pill")}</span>
        </p>
      </header>

      <div className="mb-10 flex flex-wrap gap-3">
        <Button
          leftIcon={<Plus className="h-4 w-4" aria-hidden="true" />}
          onClick={() => setCreatingMemory(true)}
        >
          {t("memories:actions.newMemory")}
        </Button>
        <Button
          variant="tertiary"
          leftIcon={<FolderPlus className="h-4 w-4" aria-hidden="true" />}
          onClick={() => setCreatingAlbum(true)}
        >
          {t("memories:actions.newAlbum")}
        </Button>
        <Button
          variant="tertiary"
          leftIcon={<BookHeart className="h-4 w-4" aria-hidden="true" />}
          isLoading={creatingScrapbook}
          onClick={() => void handleNewScrapbook()}
        >
          {t("memories:actions.newScrapbook")}
        </Button>
      </div>

      {actionError && (
        <p
          role="alert"
          className="mb-6 rounded-md border border-semantic-error px-3 py-2 text-sm text-semantic-error"
        >
          {actionError}
        </p>
      )}

      {library.status === "loading" && <LoadingIndicator label={t("common:status.loading")} />}
      {library.status === "error" && (
        <ErrorState
          title={t("memories:errors.loadFailed")}
          description={t("memories:errors.generic")}
          action={
            <Button onClick={() => void library.reload()}>{t("memories:actions.retry")}</Button>
          }
        />
      )}

      {isEmpty && (
        <EmptyState
          icon={<Images className="h-6 w-6" />}
          title={t("memories:empty.memoriesTitle")}
          description={t("memories:empty.memoriesBody")}
          action={
            <Link to="/photobooth">
              <Button leftIcon={<Camera className="h-4 w-4" aria-hidden="true" />}>
                {t("memories:actions.takePhotos")}
              </Button>
            </Link>
          }
        />
      )}

      {library.status === "ready" && !isEmpty && (
        <div className="space-y-14">
          {!filtering && featured && (
            <section
              aria-labelledby="featured-heading"
              className="grid items-center gap-8 md:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]"
            >
              <div className="mx-auto w-full max-w-sm rounded-sm bg-cream-50 p-4 pb-6 shadow-polaroid">
                <div className="flex aspect-[4/5] items-center justify-center overflow-hidden bg-cream-200">
                  <BlobImage
                    blob={getMemoryDisplayBlob(featured)}
                    alt=""
                    className={`h-full w-full ${showsComposition(featured) ? "object-contain p-2" : "object-cover"}`}
                  />
                </div>
              </div>
              <div className="space-y-4">
                <Typography variant="micro" className="text-burgundy-600">
                  {featured.favorite
                    ? t("memories:featured.favorite")
                    : t("memories:featured.latest")}
                </Typography>
                <h2
                  id="featured-heading"
                  className="font-display text-3xl font-semibold text-brown-900"
                >
                  {featured.title ||
                    t(`memories:kind.${featured.projectSnapshot?.kind ?? "single"}`)}
                </h2>
                {featured.caption && (
                  <p className="font-sans text-base text-brown-600">{featured.caption}</p>
                )}
                <p className="font-sans text-sm text-brown-600">
                  {formatter.format(featured.createdAt)}
                </p>
                <Button variant="tertiary" onClick={() => setOpenMemoryId(featured.id)}>
                  {t("memories:actions.open")}
                </Button>
                <div className="pt-4">
                  <h3 className="mb-3 font-display text-lg font-semibold text-brown-900">
                    {t("memories:sections.collections")}
                  </h3>
                  <ul className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                    {(
                      [
                        { key: "strips", count: counts.strip, patch: { kind: "strip" as const } },
                        {
                          key: "postcards",
                          count: counts.postcard,
                          patch: { kind: "postcard" as const },
                        },
                        { key: "photos", count: counts.single, patch: { kind: "single" as const } },
                        {
                          key: "favorites",
                          count: favorites.length,
                          patch: { favoritesOnly: true },
                        },
                      ] as const
                    ).map((collection) => (
                      <li key={collection.key}>
                        <button
                          type="button"
                          onClick={() => applyCollection(collection.patch)}
                          className="w-full rounded-md border border-brown-300/60 bg-cream-50 px-3 py-3 text-left transition-colors hover:border-burgundy-600 hover:bg-gold-100"
                        >
                          <span className="block font-sans text-sm font-semibold text-brown-900">
                            {t(`memories:collections.${collection.key}`)}
                          </span>
                          <span className="block font-sans text-xs text-brown-600">
                            {t("memories:collections.count", { count: collection.count })}
                          </span>
                        </button>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </section>
          )}

          {!filtering && newest.length > 0 && (
            <section aria-labelledby="recent-heading">
              <h2
                id="recent-heading"
                className="mb-4 font-display text-2xl font-semibold text-brown-900"
              >
                {t("memories:sections.recent")}
              </h2>
              {renderGrid(newest.slice(0, 4), t("memories:sections.recent"))}
            </section>
          )}

          {!filtering && (
            <section aria-labelledby="favorites-heading">
              <h2
                id="favorites-heading"
                className="mb-4 font-display text-2xl font-semibold text-brown-900"
              >
                {t("memories:sections.favorites")}
              </h2>
              {favorites.length > 0 ? (
                renderGrid(favorites.slice(0, 4), t("memories:sections.favorites"))
              ) : (
                <p className="rounded-md bg-cream-200 px-4 py-6 font-sans text-sm text-brown-600">
                  <Heart className="mr-2 inline h-4 w-4" aria-hidden="true" />
                  {t("memories:empty.favoritesBody")}
                </p>
              )}
            </section>
          )}

          {!filtering && (
            <section aria-labelledby="albums-heading">
              <div className="mb-4 flex items-center justify-between gap-3">
                <h2
                  id="albums-heading"
                  className="font-display text-2xl font-semibold text-brown-900"
                >
                  {t("memories:sections.albums")}
                </h2>
                <Button variant="tertiary" onClick={() => setCreatingAlbum(true)}>
                  {t("memories:actions.newAlbum")}
                </Button>
              </div>
              {library.albums.length === 0 ? (
                <p className="rounded-md bg-cream-200 px-4 py-6 font-sans text-sm text-brown-600">
                  {t("memories:empty.albumsBody")}
                </p>
              ) : (
                <ul
                  aria-label={t("memories:a11y.albumList")}
                  className="grid grid-cols-2 gap-4 sm:gap-6 md:grid-cols-3 lg:grid-cols-4"
                >
                  {library.albums.map((album) => (
                    <li key={album.id}>
                      <AlbumCard album={album} />
                    </li>
                  ))}
                </ul>
              )}
            </section>
          )}

          {!filtering && (
            <section aria-labelledby="scrapbooks-heading">
              <h2
                id="scrapbooks-heading"
                className="mb-4 font-display text-2xl font-semibold text-brown-900"
              >
                {t("memories:sections.scrapbooks")}
              </h2>
              {library.scrapbooks.length === 0 ? (
                <p className="rounded-md bg-cream-200 px-4 py-6 font-sans text-sm text-brown-600">
                  {t("memories:empty.scrapbooksBody")}
                </p>
              ) : (
                <ul
                  aria-label={t("memories:a11y.scrapbookList")}
                  className="grid grid-cols-2 gap-4 sm:gap-6 md:grid-cols-3 lg:grid-cols-4"
                >
                  {library.scrapbooks.map((scrapbook) => (
                    <li key={scrapbook.id}>
                      <ScrapbookCard
                        scrapbook={scrapbook}
                        dateLabel={formatter.format(scrapbook.updatedAt)}
                      />
                    </li>
                  ))}
                </ul>
              )}
            </section>
          )}

          <section
            ref={allSectionRef}
            aria-labelledby="all-heading"
            className="scroll-mt-24 space-y-5"
          >
            <h2 id="all-heading" className="font-display text-2xl font-semibold text-brown-900">
              {t("memories:sections.all")}
            </h2>
            <MemoryFilters
              filters={filters}
              albums={library.albums}
              resultCount={results.length}
              onChange={setFilters}
              onClear={() => setFilters(DEFAULT_MEMORY_FILTERS)}
            />
            {results.length > 0 ? (
              renderGrid(results, t("memories:a11y.memoryList"))
            ) : library.memories.length === 0 ? (
              <p className="rounded-md bg-cream-200 px-4 py-6 font-sans text-sm text-brown-600">
                {t("memories:empty.memoriesBody")}
              </p>
            ) : (
              <EmptyState
                icon={<Images className="h-6 w-6" />}
                title={t("memories:empty.resultsTitle")}
                description={t("memories:empty.resultsBody")}
                action={
                  <Button variant="tertiary" onClick={() => setFilters(DEFAULT_MEMORY_FILTERS)}>
                    {t("memories:actions.clearFilters")}
                  </Button>
                }
              />
            )}
          </section>
        </div>
      )}

      <MemoryDetailDialog
        memory={openMemory}
        albums={library.albums}
        onClose={() => setOpenMemoryId(null)}
        onChanged={library.reload}
      />
      <CreateMemoryDialog
        open={creatingMemory}
        albums={library.albums}
        onClose={() => setCreatingMemory(false)}
        onCreated={library.reload}
      />
      <AlbumFormDialog
        open={creatingAlbum}
        mode="create"
        onClose={() => setCreatingAlbum(false)}
        onSubmit={async (values) => {
          const album = await createAlbum(repo, values);
          pushToast({ type: "success", message: t("memories:toast.albumCreated") });
          await library.reload();
          navigate(`/memories/albums/${album.id}`);
        }}
      />
    </Container>
  );
}
