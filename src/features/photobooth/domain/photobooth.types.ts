import type { StripLayout } from "@/domain/models/creative";

export type PhotoboothLayoutId = Exclude<StripLayout, "free">;

export type CountdownOption = 0 | 3 | 5 | 10;

export type SessionStatus =
  | "idle"
  | "preparing"
  | "countdown"
  | "capturing"
  | "reviewing"
  | "completed"
  | "cancelled"
  | "error";

export interface CapturedPhoto {
  id: string;
  blob: Blob;
  thumbnail: Blob;
  width: number;
  height: number;
  mimeType: string;
  fileSize: number;
  createdAt: number;
  sessionId: string;
}

export interface PhotoboothSession {
  sessionId: string;
  selectedLayout: PhotoboothLayoutId;
  capturedPhotos: (CapturedPhoto | null)[];
  currentCaptureIndex: number;
  createdAt: number;
  status: SessionStatus;
}
