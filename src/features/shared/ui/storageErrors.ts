import type { TFunction } from "i18next";
import { QuotaExceededStorageError } from "@/infrastructure/repositories/indexedDbStorageRepository";
import { ALBUM_LIMITS, AlbumValidationError } from "@/features/memories/services/albumService";
import { MEMORY_LIMITS, MemoryValidationError } from "@/features/memories/services/memoryService";
import { PhotoImportError } from "@/features/shared/photoLibrary/importPhoto";

/**
 * Maps any storage/validation error to a localized, user-friendly message from the
 * `memories` namespace. Raw browser or IndexedDB errors are never shown to the user.
 */
export function describeLibraryError(error: unknown, t: TFunction): string {
  if (error instanceof QuotaExceededStorageError) return t("memories:errors.quota");
  if (error instanceof PhotoImportError) {
    const keys = {
      unsupported_type: "importUnsupported",
      too_large: "importTooLarge",
      decode_failed: "importDecode",
      encode_failed: "importEncode",
    } as const;
    return t(`memories:errors.${keys[error.code]}`);
  }
  if (error instanceof MemoryValidationError) {
    switch (error.code) {
      case "title_required":
        return t("memories:errors.titleRequired");
      case "title_too_long":
        return t("memories:errors.titleTooLong", { max: MEMORY_LIMITS.titleMax });
      case "caption_too_long":
        return t("memories:errors.captionTooLong", { max: MEMORY_LIMITS.captionMax });
      case "no_photos":
        return t("memories:errors.noPhotos");
      case "photo_missing":
        return t("memories:errors.photoMissing");
      case "memory_missing":
        return t("memories:errors.notFound");
    }
  }
  if (error instanceof AlbumValidationError) {
    switch (error.code) {
      case "name_required":
        return t("memories:errors.nameRequired");
      case "name_too_long":
        return t("memories:errors.nameTooLong", { max: ALBUM_LIMITS.nameMax });
      case "description_too_long":
        return t("memories:errors.descriptionTooLong", { max: ALBUM_LIMITS.descriptionMax });
      case "photo_missing":
        return t("memories:errors.photoMissing");
      case "album_missing":
      case "index_out_of_range":
        return t("memories:errors.notFound");
    }
  }
  return t("memories:errors.generic");
}
