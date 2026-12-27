# Shared UI Foundation

Implemented in `src/components/ui/` and `src/components/shared/`:
- **Primitives:** `Button` (primary, secondary, tertiary, destructive, `isLoading`, `44px+` touch target), `IconButton` (enforces `aria-label`), `Container`, `Card`, `Surface`, `Typography`, `LoadingIndicator`, `Skeleton`, `EmptyState`, `ErrorState`, `Modal` (`Esc` to close, `role="dialog"`, `aria-modal="true"`).
- **Shared Shell:** `AppShell` (Desktop header, Mobile bottom nav `< 1024px`, More drawer, Skip link, Footer), `LanguageSwitcher`, `ErrorBoundary`, and `ToastRegion` (`aria-live="polite"`).
