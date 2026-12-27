import { useObjectUrl } from "@/hooks/useObjectUrl";

export interface PhotoStripPreviewProps {
  blob: Blob | null;
  alt: string;
  placeholder: string;
  className?: string;
}

export function PhotoStripPreview({
  blob,
  alt,
  placeholder,
  className = "",
}: PhotoStripPreviewProps) {
  const url = useObjectUrl(blob);

  if (!url) {
    return (
      <div
        className={`flex min-h-[180px] items-center justify-center rounded-md border border-dashed border-brown-300 bg-cream-100 p-6 text-center text-sm text-brown-600 ${className}`}
      >
        {placeholder}
      </div>
    );
  }

  return (
    <div className={`flex items-center justify-center ${className}`}>
      <img
        src={url}
        alt={alt}
        className="mx-auto max-h-[70vh] w-auto max-w-full rounded-md shadow-polaroid"
      />
    </div>
  );
}
