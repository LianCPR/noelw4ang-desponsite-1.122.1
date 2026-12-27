import { useContext, type ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { LoadingIndicator } from "@/components/ui/LoadingIndicator";
import { StorageReadyContext } from "@/app/storageContext";
import { RouteSuspense } from "./RouteSuspense";

/** A lazy page that reads or writes saved data: it mounts once storage is ready. */
export function StorageGate({ children }: { children: ReactNode }) {
  const ready = useContext(StorageReadyContext);
  const { t } = useTranslation("common");
  if (!ready) return <LoadingIndicator label={t("status.loading")} />;
  return <RouteSuspense>{children}</RouteSuspense>;
}
