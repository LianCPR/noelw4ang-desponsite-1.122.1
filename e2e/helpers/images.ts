import { deflateSync } from "node:zlib";

const CRC_TABLE = (() => {
  const table = new Uint32Array(256);
  for (let n = 0; n < 256; n += 1) {
    let c = n;
    for (let k = 0; k < 8; k += 1) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    table[n] = c >>> 0;
  }
  return table;
})();

function crc32(buffer: Buffer): number {
  let crc = 0xffffffff;
  for (const byte of buffer) crc = CRC_TABLE[(crc ^ byte) & 0xff]! ^ (crc >>> 8);
  return (crc ^ 0xffffffff) >>> 0;
}

function chunk(type: string, data: Buffer): Buffer {
  const length = Buffer.alloc(4);
  length.writeUInt32BE(data.length);
  const body = Buffer.concat([Buffer.from(type, "ascii"), data]);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(body));
  return Buffer.concat([length, body, crc]);
}

/** Encodes a deterministic RGB PNG. `paint` returns the color of each pixel. */
export function makePng(
  width: number,
  height: number,
  paint: (x: number, y: number) => readonly [number, number, number],
): Buffer {
  const header = Buffer.alloc(13);
  header.writeUInt32BE(width, 0);
  header.writeUInt32BE(height, 4);
  header[8] = 8; // bit depth
  header[9] = 2; // RGB
  const rows = Buffer.alloc((width * 3 + 1) * height);
  for (let y = 0; y < height; y += 1) {
    const rowStart = y * (width * 3 + 1);
    rows[rowStart] = 0; // no filter
    for (let x = 0; x < width; x += 1) {
      const [r, g, b] = paint(x, y);
      const offset = rowStart + 1 + x * 3;
      rows[offset] = r;
      rows[offset + 1] = g;
      rows[offset + 2] = b;
    }
  }
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk("IHDR", header),
    chunk("IDAT", deflateSync(rows)),
    chunk("IEND", Buffer.alloc(0)),
  ]);
}

const PALETTES: readonly (readonly [number, number, number])[] = [
  [122, 31, 43], // burgundy
  [31, 66, 50], // forest
  [201, 164, 97], // gold
  [74, 52, 38], // brown
  [179, 38, 47],
  [47, 122, 79],
];

/**
 * A recognisable test photo: colored gradient with a bright disc and a darker bar, so
 * cropping, zoom and placement are visible in screenshots. `seed` selects the palette.
 */
export function samplePhoto(
  seed = 0,
  width = 800,
  height = 600,
): { name: string; mimeType: string; buffer: Buffer } {
  const base = PALETTES[seed % PALETTES.length]!;
  const buffer = makePng(width, height, (x, y) => {
    const t = (x / width + y / height) / 2;
    let r = base[0] * (0.55 + 0.45 * t) + 60 * (1 - t);
    let g = base[1] * (0.55 + 0.45 * t) + 60 * (1 - t);
    let b = base[2] * (0.55 + 0.45 * t) + 60 * (1 - t);
    const dx = x - width * 0.62;
    const dy = y - height * 0.38;
    if (dx * dx + dy * dy < (height * 0.2) ** 2) [r, g, b] = [250, 240, 214];
    if (y > height * 0.82) [r, g, b] = [r * 0.45, g * 0.45, b * 0.45];
    return [
      Math.min(255, Math.round(r)),
      Math.min(255, Math.round(g)),
      Math.min(255, Math.round(b)),
    ] as const;
  });
  return { name: `photo-${seed}.png`, mimeType: "image/png", buffer };
}
