import { describe, expect, it } from "vitest";
import { resources } from "@/i18n";

function flattenKeys(obj: Record<string, unknown>, prefix = ""): string[] {
  return Object.entries(obj).flatMap(([key, value]) => {
    const nextKey = prefix ? `${prefix}.${key}` : key;
    if (value !== null && typeof value === "object" && !Array.isArray(value)) {
      return flattenKeys(value as Record<string, unknown>, nextKey);
    }
    return [nextKey];
  });
}

describe("i18n translation parity (en <-> vi)", () => {
  it("has identical keys across all English and Vietnamese namespaces", () => {
    const namespaces = Object.keys(resources.en) as (keyof typeof resources.en)[];

    for (const ns of namespaces) {
      const enKeys = flattenKeys(resources.en[ns] as Record<string, unknown>).sort();
      const viKeys = flattenKeys(resources.vi[ns] as Record<string, unknown>).sort();
      expect(viKeys, `Namespace "${ns}" key mismatch`).toEqual(enKeys);
    }
  });
});
