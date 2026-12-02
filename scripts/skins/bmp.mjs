// Tiny BMP decoder (sharp cannot read BMP). Handles the uncompressed
// 1/4/8/24/32-bit, RLE8 and RLE4 bitmaps found in WMP 7-era skins.

/**
 * @param {Uint8Array} bytes
 * @returns {{ width: number, height: number, data: Uint8Array }} RGBA pixels, top-down
 */
export function decodeBmp(bytes) {
  const dv = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  if (dv.getUint16(0, true) !== 0x4d42) throw new Error("Not a BMP file");
  const dataOffset = dv.getUint32(10, true);
  const headerSize = dv.getUint32(14, true);
  const width = dv.getInt32(18, true);
  const rawHeight = dv.getInt32(22, true);
  const height = Math.abs(rawHeight);
  const topDown = rawHeight < 0;
  const bpp = dv.getUint16(28, true);
  const compression = dv.getUint32(30, true);
  let colorsUsed = dv.getUint32(46, true);
  if (!colorsUsed && bpp <= 8) colorsUsed = 1 << bpp;

  const palette = [];
  const palStart = 14 + headerSize;
  for (let i = 0; i < colorsUsed; i++) {
    const o = palStart + i * 4;
    palette.push([bytes[o + 2], bytes[o + 1], bytes[o]]);
  }

  const out = new Uint8Array(width * height * 4);
  const put = (x, y, r, g, b, a = 255) => {
    const row = topDown ? y : height - 1 - y;
    const i = (row * width + x) * 4;
    out[i] = r;
    out[i + 1] = g;
    out[i + 2] = b;
    out[i + 3] = a;
  };

  if (compression === 1 && bpp === 8) {
    // RLE8
    let p = dataOffset;
    let x = 0;
    let y = 0;
    while (p < bytes.length && y < height) {
      const count = bytes[p++];
      const value = bytes[p++];
      if (count > 0) {
        const [r, g, b] = palette[value] ?? [0, 0, 0];
        for (let k = 0; k < count && x < width; k++) put(x++, y, r, g, b);
      } else if (value === 0) {
        x = 0;
        y++;
      } else if (value === 1) {
        break;
      } else if (value === 2) {
        x += bytes[p++];
        y += bytes[p++];
      } else {
        for (let k = 0; k < value; k++) {
          const [r, g, b] = palette[bytes[p++]] ?? [0, 0, 0];
          if (x < width) put(x++, y, r, g, b);
        }
        if (value & 1) p++;
      }
    }
    return { width, height, data: out };
  }

  if (compression === 2 && bpp === 4) {
    // RLE4: like RLE8, but each byte holds two 4-bit palette indices.
    let p = dataOffset;
    let x = 0;
    let y = 0;
    const px = (idx) => {
      const [r, g, b] = palette[idx] ?? [0, 0, 0];
      if (x < width) put(x++, y, r, g, b);
    };
    while (p < bytes.length && y < height) {
      const count = bytes[p++];
      const value = bytes[p++];
      if (count > 0) {
        for (let k = 0; k < count; k++) px(k & 1 ? value & 0x0f : value >> 4);
      } else if (value === 0) {
        x = 0;
        y++;
      } else if (value === 1) {
        break;
      } else if (value === 2) {
        x += bytes[p++];
        y += bytes[p++];
      } else {
        const n = Math.ceil(value / 2);
        for (let k = 0; k < value; k++) {
          const byte = bytes[p + (k >> 1)];
          px(k & 1 ? byte & 0x0f : byte >> 4);
        }
        p += n + (n & 1);
      }
    }
    return { width, height, data: out };
  }

  if (compression !== 0 && compression !== 3) {
    throw new Error(`Unsupported BMP compression ${compression} (${bpp}bpp)`);
  }

  const rowSize = Math.floor((bpp * width + 31) / 32) * 4;
  for (let y = 0; y < height; y++) {
    const rowStart = dataOffset + y * rowSize;
    for (let x = 0; x < width; x++) {
      if (bpp === 24) {
        const o = rowStart + x * 3;
        put(x, y, bytes[o + 2], bytes[o + 1], bytes[o]);
      } else if (bpp === 32) {
        const o = rowStart + x * 4;
        put(x, y, bytes[o + 2], bytes[o + 1], bytes[o]);
      } else if (bpp <= 8) {
        const bitPos = x * bpp;
        const byte = bytes[rowStart + (bitPos >> 3)];
        const shift = 8 - bpp - (bitPos & 7);
        const idx = (byte >> shift) & ((1 << bpp) - 1);
        const [r, g, b] = palette[idx] ?? [0, 0, 0];
        put(x, y, r, g, b);
      } else {
        throw new Error(`Unsupported BMP bit depth ${bpp}`);
      }
    }
  }
  return { width, height, data: out };
}
