import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui";

export interface CountdownOverlayProps {
  secondsLeft: number;
  onCancel: () => void;
  reducedMotion?: boolean;
}

export function CountdownOverlay({
  secondsLeft,
  onCancel,
  reducedMotion = false,
}: CountdownOverlayProps) {
  const { t } = useTranslation("photobooth");

  return (
    <div
      role="timer"
      aria-live="assertive"
      aria-atomic="true"
      aria-label={t("a11y.countdownTick", { seconds: secondsLeft })}
      className="pointer-events-none absolute inset-0 z-20 flex flex-col items-center justify-center gap-4 bg-stage/55"
    >
      <span
        className={`font-mono text-7xl font-semibold tabular-nums text-cream-50 drop-shadow-lg md:text-8xl ${
          reducedMotion ? "" : "animate-pulse"
        }`}
      >
        {secondsLeft}
      </span>
      <Button variant="tertiary" className="pointer-events-auto" onClick={onCancel}>
        {t("controls.cancelCountdown")}
      </Button>
    </div>
  );
}
