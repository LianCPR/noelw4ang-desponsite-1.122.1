export type QueueStatus = "queued" | "running" | "done" | "failed" | "cancelled";

export interface QueueTask<T> {
  key: string;
  run: (signal: AbortSignal) => Promise<T>;
}

export interface QueueEntry<T> {
  key: string;
  status: QueueStatus;
  result?: T;
  error?: unknown;
}

export interface RunQueueOptions<T> {
  /** Maximum number of tasks running at once. Keep low on phones (default 1). */
  concurrency?: number;
  signal?: AbortSignal;
  onChange?: (entry: QueueEntry<T>) => void;
}

/**
 * Runs tasks with bounded concurrency. A failing task is recorded and never stops the
 * others, so earlier successes are always kept. When the signal aborts, tasks that have
 * not started become `cancelled`; running tasks receive the signal and decide how to stop.
 */
export async function runQueue<T>(
  tasks: readonly QueueTask<T>[],
  options: RunQueueOptions<T> = {},
): Promise<QueueEntry<T>[]> {
  const { concurrency = 1, signal, onChange } = options;
  const entries: QueueEntry<T>[] = tasks.map((task) => ({ key: task.key, status: "queued" }));
  const controller = new AbortController();
  const abort = () => controller.abort();
  if (signal?.aborted) controller.abort();
  signal?.addEventListener("abort", abort, { once: true });

  const update = (index: number, patch: Partial<QueueEntry<T>>) => {
    entries[index] = { ...entries[index]!, ...patch };
    onChange?.(entries[index]!);
  };

  let next = 0;
  const worker = async () => {
    for (;;) {
      const index = next;
      next += 1;
      if (index >= tasks.length) return;
      if (controller.signal.aborted) {
        update(index, { status: "cancelled" });
        continue;
      }
      update(index, { status: "running" });
      try {
        const result = await tasks[index]!.run(controller.signal);
        update(index, { status: "done", result });
      } catch (error) {
        const cancelled =
          controller.signal.aborted ||
          (error instanceof Error &&
            (error.name === "AbortError" || error.message === "cancelled"));
        update(index, { status: cancelled ? "cancelled" : "failed", error });
      }
    }
  };

  try {
    await Promise.all(
      Array.from({ length: Math.max(1, Math.min(concurrency, tasks.length)) }, worker),
    );
  } finally {
    signal?.removeEventListener("abort", abort);
  }
  return entries;
}
