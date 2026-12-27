import { Camera, Loader2, Square } from "lucide-react";

export interface ShutterButtonProps {
  /** Accessible name and visible caption while idle (e.g. "Capture Photo 1 of 4"). */
  label: string;
  /** Accessible name while a countdown is running (the button cancels it). */
  cancelLabel: string;
  disabled: boolean;
  isCountingDown: boolean;
  isCapturing: boolean;
  onCapture: () => void;
  onCancel: () => void;
}

/**
 * Round camera-style shutter. It is the single primary capture control: it starts
 * a capture, and cancels the countdown while one is running.
 */
export function ShutterButton({
  label,
  cancelLabel,
  disabled,
  isCountingDown,
  isCapturing,
  onCapture,
  onCancel,
}: ShutterButtonProps) {
  const accessibleName = isCountingDown ? cancelLabel : label;
  const isDisabled = isCountingDown ? false : disabled || isCapturing;

  return (
    <div className="flex flex-col items-center gap-2">
      <button
        type="button"
        data-testid="shutter-button"
        aria-label={accessibleName}
        disabled={isDisabled}
        onClick={isCountingDown ? onCancel : onCapture}
        className="group relative flex h-[84px] w-[84px] items-center justify-center rounded-full border-2 border-gold-400 bg-cream-50 p-1.5 shadow-noel-md transition-transform duration-150 hover:scale-[1.03] active:scale-95 disabled:cursor-not-allowed disabled:opacity-45 disabled:hover:scale-100 motion-reduce:transition-none motion-reduce:hover:scale-100 motion-reduce:active:scale-100"
      >
        <span
          aria-hidden="true"
          className="flex h-full w-full items-center justify-center rounded-full bg-burgundy-600 text-cream-50 shadow-[inset_0_2px_6px_rgb(0_0_0/0.28)] transition-colors group-hover:bg-burgundy-700 group-active:bg-burgundy-800"
        >
          {isCapturing ? (
            <Loader2 className="h-7 w-7 animate-spin motion-reduce:animate-none" />
          ) : isCountingDown ? (
            <Square className="h-6 w-6 fill-current" />
          ) : (
            <Camera className="h-8 w-8" />
          )}
        </span>
      </button>
      <span aria-hidden="true" className="text-sm font-semibold text-brown-900">
        {accessibleName}
      </span>
    </div>
  );
}
