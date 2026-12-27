import { Suspense, type ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { ErrorBoundary } from "@/components/shared/ErrorBoundary";
import { PageTransition } from "@/components/shared/MotionPrimitives";
import { LoadingIndicator } from "@/components/ui";

export function RouteSuspense({ children }: { children: ReactNode }) {
  const { t } = useTranslation("common");
  return (
    <ErrorBoundary>
      <Suspense fallback={<LoadingIndicator label={t("status.loading")} />}>
        <PageTransition>{children}</PageTransition>
      </Suspense>
    </ErrorBoundary>
  );
}
