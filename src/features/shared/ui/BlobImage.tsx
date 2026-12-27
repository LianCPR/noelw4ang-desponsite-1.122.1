import { useObjectUrl } from "@/hooks/useObjectUrl";

export interface BlobImageProps {
  blob: Blob | null | undefined;
  alt: string;
  className?: string;
  /** Rendered while the object URL is being created. */
  fallbackClassName?: string;
}

/** `<img>` for a locally stored Blob. The object URL is revoked automatically. */
export function BlobImage({ blob, alt, className = "", fallbackClassName = "" }: BlobImageProps) {
  const url = useObjectUrl(blob);
  if (!url) {
    return <div aria-hidden="true" className={`bg-cream-200 ${className} ${fallbackClassName}`} />;
  }
  return <img src={url} alt={alt} className={className} draggable={false} />;
}
