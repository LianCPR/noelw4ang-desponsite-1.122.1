export type ShareOutcome = "shared" | "cancelled" | "unsupported" | "failed";

export interface ShareSupport {
  /** The browser exposes `navigator.share` at all. */
  share: boolean;
  /** The browser can share these specific files. */
  files: boolean;
}

/** Whether the device can hand these files to its native share sheet. */
export function getShareSupport(files: readonly File[]): ShareSupport {
  const nav = typeof navigator !== "undefined" ? navigator : undefined;
  const hasShare = typeof nav?.share === "function";
  const canFiles =
    hasShare && typeof nav?.canShare === "function" && files.length > 0
      ? safeCanShare(nav, files)
      : false;
  return { share: hasShare, files: canFiles };
}

function safeCanShare(nav: Navigator, files: readonly File[]): boolean {
  try {
    return nav.canShare({ files: [...files] });
  } catch {
    return false;
  }
}

/**
 * Opens the native share sheet with the exported files. Only ever called from a user
 * action. Nothing is uploaded by the app: the operating system decides where the files go.
 * A dismissed sheet is a normal outcome (`cancelled`), not an error.
 */
export async function shareFiles(files: readonly File[], title?: string): Promise<ShareOutcome> {
  if (!getShareSupport(files).files) return "unsupported";
  try {
    await navigator.share({ files: [...files], ...(title ? { title } : {}) });
    return "shared";
  } catch (error) {
    if (error instanceof DOMException && error.name === "AbortError") return "cancelled";
    return "failed";
  }
}

/** Browser download fallback. The object URL is revoked after the click has been handled. */
export function downloadBlob(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  anchor.rel = "noopener";
  anchor.style.display = "none";
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 30_000);
}
