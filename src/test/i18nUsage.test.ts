import { readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

const SRC = join(__dirname, "..");
const LOCALES = join(SRC, "i18n", "locales");

function walk(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const full = join(dir, name);
    if (statSync(full).isDirectory())
      return name === "test" || name === "locales" ? [] : walk(full);
    return /\.(ts|tsx)$/.test(name) ? [full] : [];
  });
}

function flatten(value: unknown, prefix = ""): string[] {
  if (value && typeof value === "object") {
    return Object.entries(value).flatMap(([key, child]) =>
      flatten(child, prefix ? `${prefix}.${key}` : key),
    );
  }
  return [prefix];
}

function loadKeys(lang: string, namespace: string): Set<string> {
  return new Set(
    flatten(JSON.parse(readFileSync(join(LOCALES, lang, `${namespace}.json`), "utf8"))),
  );
}

describe("i18n key usage", () => {
  const namespaces = readdirSync(join(LOCALES, "en")).map((file) => file.replace(".json", ""));
  const used = new Map<string, Set<string>>(); // "ns:key" -> files

  for (const file of walk(SRC)) {
    const text = readFileSync(file, "utf8");
    // Static keys only: t("ns:some.key") and t(`ns:some.key`) without ${} placeholders.
    for (const match of text.matchAll(/\bt\(\s*["'`]([a-zA-Z]+:[A-Za-z0-9_.-]+)["'`]/g)) {
      const key = match[1]!;
      used.set(key, (used.get(key) ?? new Set()).add(file.replace(SRC, "src")));
    }
  }

  it("finds the namespaces and a meaningful number of static keys", () => {
    expect(namespaces).toEqual(
      expect.arrayContaining(["export", "memories", "scrapbook", "photobooth"]),
    );
    expect(used.size).toBeGreaterThan(80);
  });

  it("every statically referenced namespaced key exists in both English and Vietnamese", () => {
    const missing: string[] = [];
    for (const [fullKey, files] of used) {
      const [namespace, key] = fullKey.split(":") as [string, string];
      if (!namespaces.includes(namespace)) continue;
      for (const lang of ["en", "vi"]) {
        if (!loadKeys(lang, namespace).has(key))
          missing.push(`${lang} ${fullKey} (${[...files][0]})`);
      }
    }
    expect(missing).toEqual([]);
  });
});
