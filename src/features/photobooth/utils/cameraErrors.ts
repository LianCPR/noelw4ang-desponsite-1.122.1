import type { CameraErrorCode, CameraErrorInfo } from "../domain/camera.types";

const ERROR_MAP: Record<CameraErrorCode, CameraErrorInfo> = {
  NOT_ALLOWED: {
    code: "NOT_ALLOWED",
    messageKey: "errors:camera.notAllowed",
    recoveryAction: "upload_fallback",
  },
  NOT_FOUND: {
    code: "NOT_FOUND",
    messageKey: "errors:camera.notFound",
    recoveryAction: "upload_fallback",
  },
  NOT_READABLE: {
    code: "NOT_READABLE",
    messageKey: "errors:camera.notReadable",
    recoveryAction: "retry",
  },
  OVERCONSTRAINED: {
    code: "OVERCONSTRAINED",
    messageKey: "errors:camera.overconstrained",
    recoveryAction: "switch_camera",
  },
  ABORTED: {
    code: "ABORTED",
    messageKey: "errors:camera.aborted",
    recoveryAction: "retry",
  },
  SECURITY_ERROR: {
    code: "SECURITY_ERROR",
    messageKey: "errors:camera.securityError",
    recoveryAction: "upload_fallback",
  },
  UNSUPPORTED: {
    code: "UNSUPPORTED",
    messageKey: "errors:camera.unsupported",
    recoveryAction: "upload_fallback",
  },
  DISCONNECTED: {
    code: "DISCONNECTED",
    messageKey: "errors:camera.disconnected",
    recoveryAction: "retry",
  },
  PLAYBACK_FAILED: {
    code: "PLAYBACK_FAILED",
    messageKey: "errors:camera.playbackFailed",
    recoveryAction: "retry",
  },
  CAPTURE_FAILED: {
    code: "CAPTURE_FAILED",
    messageKey: "errors:camera.captureFailed",
    recoveryAction: "retry",
  },
  RENDER_FAILED: {
    code: "RENDER_FAILED",
    messageKey: "errors:camera.renderFailed",
    recoveryAction: "retry",
  },
  QUOTA_EXCEEDED: {
    code: "QUOTA_EXCEEDED",
    messageKey: "errors:storage.quotaExceeded",
    recoveryAction: "manage_storage",
  },
  STORAGE_FAILED: {
    code: "STORAGE_FAILED",
    messageKey: "errors:storage.unavailable",
    recoveryAction: "retry",
  },
  UNKNOWN: {
    code: "UNKNOWN",
    messageKey: "errors:camera.unknown",
    recoveryAction: "retry",
  },
};

export function mapDomErrorToCameraError(error: unknown): CameraErrorInfo {
  if (error instanceof DOMException) {
    switch (error.name) {
      case "NotAllowedError":
      case "PermissionDeniedError":
        return ERROR_MAP.NOT_ALLOWED;
      case "NotFoundError":
      case "DevicesNotFoundError":
        return ERROR_MAP.NOT_FOUND;
      case "NotReadableError":
      case "TrackStartError":
        return ERROR_MAP.NOT_READABLE;
      case "OverconstrainedError":
      case "ConstraintNotSatisfiedError":
        return ERROR_MAP.OVERCONSTRAINED;
      case "AbortError":
        return ERROR_MAP.ABORTED;
      case "SecurityError":
        return ERROR_MAP.SECURITY_ERROR;
      case "NotSupportedError":
        return ERROR_MAP.UNSUPPORTED;
      default:
        return ERROR_MAP.UNKNOWN;
    }
  }

  if (error instanceof Error && error.message in ERROR_MAP) {
    return ERROR_MAP[error.message as CameraErrorCode];
  }

  return ERROR_MAP.UNKNOWN;
}

export function getCameraErrorInfo(code: CameraErrorCode): CameraErrorInfo {
  return ERROR_MAP[code];
}
