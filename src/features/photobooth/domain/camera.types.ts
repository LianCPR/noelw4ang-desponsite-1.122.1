export type CameraStatus =
  | "idle"
  | "requesting"
  | "initializing"
  | "ready"
  | "capturing"
  | "stopping"
  | "error"
  | "unsupported";

export type CameraFacing = "user" | "environment" | "unknown";

export interface CameraDeviceInfo {
  deviceId: string;
  label: string;
  facing: CameraFacing;
}

export type CameraErrorCode =
  | "NOT_ALLOWED"
  | "NOT_FOUND"
  | "NOT_READABLE"
  | "OVERCONSTRAINED"
  | "ABORTED"
  | "SECURITY_ERROR"
  | "UNSUPPORTED"
  | "DISCONNECTED"
  | "PLAYBACK_FAILED"
  | "CAPTURE_FAILED"
  | "RENDER_FAILED"
  | "QUOTA_EXCEEDED"
  | "STORAGE_FAILED"
  | "UNKNOWN";

export interface CameraErrorInfo {
  code: CameraErrorCode;
  messageKey: string;
  recoveryAction: "retry" | "upload_fallback" | "switch_camera" | "manage_storage";
}
