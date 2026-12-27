import { lazy } from "react";
import { createBrowserRouter } from "react-router-dom";
import { AppShell } from "@/app/layouts/AppShell";
import { RouteSuspense } from "@/app/router/RouteSuspense";
import { StorageGate } from "@/app/router/StorageGate";
import { ModuleShellPage } from "@/features/shared/ModuleShellPage";

const HomePage = lazy(() => import("@/features/home/HomePage"));
const PhotoboothPage = lazy(() => import("@/features/photobooth/PhotoboothPage"));
const MemoriesPage = lazy(() => import("@/features/memories/MemoriesPage"));
const AlbumDetailPage = lazy(() => import("@/features/memories/AlbumDetailPage"));
const ScrapbookEditorPage = lazy(() =>
  import("@/features/scrapbook/ScrapbookEditorPage").then((module) => ({
    default: module.ScrapbookEditorPage,
  })),
);
const ExportCenterPage = lazy(() => import("@/features/export/ExportCenterPage"));
const PostcardsPage = lazy(() => import("@/features/postcards/PostcardsPage"));
const PostcardEditorPage = lazy(() => import("@/features/postcards/PostcardEditorPage"));
const FramesPage = lazy(() => import("@/features/frames/FramesPage"));
const FrameEditorPage = lazy(() => import("@/features/frames/FrameEditorPage"));
const TermsPage = lazy(() => import("@/features/legal/TermsPage"));
const PrivacyPage = lazy(() => import("@/features/legal/PrivacyPage"));
const NotFoundPage = lazy(() => import("@/features/errors/NotFoundPage"));

export const router = createBrowserRouter([
  {
    path: "/",
    element: <AppShell />,
    children: [
      {
        index: true,
        element: (
          <RouteSuspense>
            <HomePage />
          </RouteSuspense>
        ),
      },
      {
        path: "photobooth",
        element: (
          <StorageGate>
            <PhotoboothPage />
          </StorageGate>
        ),
      },
      {
        path: "studio",
        element: (
          <RouteSuspense>
            <ModuleShellPage
              titleKey="home:entries.studio.title"
              descriptionKey="home:entries.studio.description"
            />
          </RouteSuspense>
        ),
      },
      {
        path: "frames",
        element: (
          <StorageGate>
            <FramesPage />
          </StorageGate>
        ),
      },
      {
        path: "frames/:frameId",
        element: (
          <StorageGate>
            <FrameEditorPage />
          </StorageGate>
        ),
      },
      {
        path: "memories",
        element: (
          <StorageGate>
            <MemoriesPage />
          </StorageGate>
        ),
      },
      {
        path: "memories/albums/:albumId",
        element: (
          <StorageGate>
            <AlbumDetailPage />
          </StorageGate>
        ),
      },
      {
        path: "memories/scrapbooks/:scrapbookId",
        element: (
          <StorageGate>
            <ScrapbookEditorPage />
          </StorageGate>
        ),
      },
      {
        path: "postcards",
        element: (
          <StorageGate>
            <PostcardsPage />
          </StorageGate>
        ),
      },
      {
        path: "postcards/:postcardId",
        element: (
          <StorageGate>
            <PostcardEditorPage />
          </StorageGate>
        ),
      },
      {
        path: "export",
        element: (
          <StorageGate>
            <ExportCenterPage />
          </StorageGate>
        ),
      },
      {
        path: "terms",
        element: (
          <RouteSuspense>
            <TermsPage />
          </RouteSuspense>
        ),
      },
      {
        path: "privacy",
        element: (
          <RouteSuspense>
            <PrivacyPage />
          </RouteSuspense>
        ),
      },
      {
        path: "*",
        element: (
          <RouteSuspense>
            <NotFoundPage />
          </RouteSuspense>
        ),
      },
    ],
  },
]);
