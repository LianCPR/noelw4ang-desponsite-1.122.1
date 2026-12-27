import { useCallback, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { Copy, Download, Pencil, Trash2 } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { LoadingIndicator } from "@/components/ui/LoadingIndicator";
import { BlobImage } from "@/features/shared/ui/BlobImage";
import { ConfirmDialog } from "@/features/shared/ui/ConfirmDialog";
import { fieldClass, labelClass } from "@/features/shared/ui/fieldStyles";
import { useUiStore } from "@/stores/uiStore";
import {
  WORK_TITLE_MAX,
  duplicateWork,
  renameWork,
  type WorkRecord,
  type WorkStore,
} from "./workService";

export interface SavedWorksProps<T extends WorkRecord> {
  store: WorkStore<T>;
  heading: string;
  emptyText: string;
  /** e.g. `/postcards` */
  basePath: string;
  exportKind: "postcard" | "frame";
}

export function SavedWorks<T extends WorkRecord>({
  store,
  heading,
  emptyText,
  basePath,
  exportKind,
}: SavedWorksProps<T>) {
  const { t, i18n } = useTranslation("artwork");
  const pushToast = useUiStore((state) => state.pushToast);
  const [works, setWorks] = useState<T[] | null>(null);
  const [failed, setFailed] = useState(false);
  const [renaming, setRenaming] = useState<T | null>(null);
  const [deleting, setDeleting] = useState<T | null>(null);
  const [name, setName] = useState("");
  const formatter = useMemo(
    () => new Intl.DateTimeFormat(i18n.language, { dateStyle: "medium" }),
    [i18n.language],
  );

  const reload = useCallback(async () => {
    try {
      setWorks(await store.list());
    } catch {
      setFailed(true);
    }
  }, [store]);

  useEffect(() => {
    void reload();
  }, [reload]);

  const run = async (action: () => Promise<unknown>, done: string) => {
    try {
      await action();
      pushToast({ type: "success", message: done });
      await reload();
    } catch {
      setFailed(true);
    }
  };

  const titleOf = (work: T) => work.title.trim() || t("works.untitled");

  return (
    <section aria-labelledby="saved-works-heading" className="space-y-4">
      <h2 id="saved-works-heading" className="font-display text-2xl font-semibold text-brown-900">
        {heading}
      </h2>
      {failed && (
        <p role="alert" className="text-sm text-semantic-error">
          {t("works.error")}
        </p>
      )}
      {works === null && !failed && <LoadingIndicator label={t("works.loading")} />}
      {works?.length === 0 && (
        <p className="rounded-md bg-cream-200 px-4 py-8 text-center text-sm text-brown-600">
          {emptyText}
        </p>
      )}
      {works && works.length > 0 && (
        <ul className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
          {works.map((work) => (
            <li
              key={work.id}
              data-testid="saved-work"
              className="min-w-0 rounded-sm bg-cream-50 p-3 shadow-polaroid"
            >
              <Link
                to={`${basePath}/${work.id}`}
                aria-label={t("works.open", { title: titleOf(work) })}
                className="block"
              >
                <span className="flex aspect-square items-center justify-center overflow-hidden bg-cream-200 p-2">
                  <BlobImage
                    blob={work.renderedPreviewBlob}
                    alt=""
                    className="h-full w-full object-contain"
                  />
                </span>
                <span className="mt-2 block truncate font-display text-base font-semibold text-brown-900">
                  {titleOf(work)}
                </span>
                <span className="block text-xs text-brown-600">
                  {formatter.format(work.updatedAt)}
                </span>
              </Link>
              <div className="mt-2 flex flex-wrap gap-1">
                {[
                  {
                    label: t("works.rename"),
                    Icon: Pencil,
                    act: () => {
                      setName(work.title);
                      setRenaming(work);
                    },
                  },
                  {
                    label: t("works.duplicate"),
                    Icon: Copy,
                    act: () =>
                      void run(
                        () =>
                          duplicateWork(
                            store,
                            work.id,
                            t("works.copyOf", { title: titleOf(work) }),
                          ),
                        t("works.duplicated"),
                      ),
                  },
                  { label: t("works.delete"), Icon: Trash2, act: () => setDeleting(work) },
                ].map(({ label, Icon, act }) => (
                  <button
                    key={label}
                    type="button"
                    onClick={act}
                    aria-label={`${label} — ${titleOf(work)}`}
                    title={label}
                    className="flex h-11 w-11 items-center justify-center rounded-md border border-brown-300 text-brown-900 hover:bg-cream-200"
                  >
                    <Icon className="h-4 w-4" aria-hidden="true" />
                  </button>
                ))}
                <Link
                  to={`/export?kind=${exportKind}&id=${encodeURIComponent(work.id)}&from=${encodeURIComponent(basePath)}`}
                  aria-label={`${t("works.export")} — ${titleOf(work)}`}
                  title={t("works.export")}
                  className="flex h-11 w-11 items-center justify-center rounded-md border border-brown-300 text-brown-900 hover:bg-cream-200"
                >
                  <Download className="h-4 w-4" aria-hidden="true" />
                </Link>
              </div>
            </li>
          ))}
        </ul>
      )}

      <Modal
        open={renaming !== null}
        onClose={() => setRenaming(null)}
        title={t("works.renameTitle")}
        closeLabel={t("works.close")}
      >
        <label className={labelClass} htmlFor="work-name">
          {t("works.name")}
        </label>
        <input
          id="work-name"
          value={name}
          maxLength={WORK_TITLE_MAX}
          onChange={(event) => setName(event.target.value)}
          className={fieldClass}
        />
        <div className="mt-4 flex justify-end gap-3">
          <Button variant="tertiary" onClick={() => setRenaming(null)}>
            {t("works.cancel")}
          </Button>
          <Button
            onClick={() => {
              const target = renaming!;
              setRenaming(null);
              void run(() => renameWork(store, target.id, name), t("works.renamed"));
            }}
          >
            {t("works.save")}
          </Button>
        </div>
      </Modal>
      <ConfirmDialog
        open={deleting !== null}
        title={t("works.deleteTitle")}
        message={t("works.deleteBody", { title: deleting ? titleOf(deleting) : "" })}
        confirmLabel={t("works.delete")}
        cancelLabel={t("works.cancel")}
        onCancel={() => setDeleting(null)}
        onConfirm={() => {
          const target = deleting!;
          setDeleting(null);
          void run(() => store.remove(target.id), t("works.deleted"));
        }}
      />
    </section>
  );
}
