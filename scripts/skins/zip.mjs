// Minimal ZIP reader for .wmz skin archives.
// Reads entries via the central directory and tolerates the damaged local
// headers some old skins ship with (e.g. the Splinter Cell skin).
import { inflateSync } from "fflate";

const EOCD_SIG = 0x06054b50;
const CENTRAL_SIG = 0x02014b50;
const LOCAL_SIG = 0x04034b50;

/**
 * @param {Buffer} buf
 * @returns {{ name: string, data: Uint8Array, warning?: string }[]}
 */
export function readZip(buf) {
  let eocd = -1;
  for (let i = buf.length - 22; i >= Math.max(0, buf.length - 65557); i--) {
    if (buf.readUInt32LE(i) === EOCD_SIG) {
      eocd = i;
      break;
    }
  }
  if (eocd < 0) throw new Error("Not a zip archive (no end-of-central-directory record)");

  const count = buf.readUInt16LE(eocd + 10);
  let p = buf.readUInt32LE(eocd + 16);
  const entries = [];
  for (let n = 0; n < count; n++) {
    if (buf.readUInt32LE(p) !== CENTRAL_SIG) throw new Error(`Bad central directory entry #${n}`);
    const method = buf.readUInt16LE(p + 10);
    const csize = buf.readUInt32LE(p + 20);
    const usize = buf.readUInt32LE(p + 24);
    const nlen = buf.readUInt16LE(p + 28);
    const elen = buf.readUInt16LE(p + 30);
    const clen = buf.readUInt16LE(p + 32);
    const offset = buf.readUInt32LE(p + 42);
    const name = buf.subarray(p + 46, p + 46 + nlen).toString("latin1");
    entries.push({ name, method, csize, usize, offset });
    p += 46 + nlen + elen + clen;
  }

  return entries
    .filter((e) => !e.name.endsWith("/"))
    .map((e) => {
      let start;
      let warning;
      if (buf.readUInt32LE(e.offset) === LOCAL_SIG) {
        start = e.offset + 30 + buf.readUInt16LE(e.offset + 26) + buf.readUInt16LE(e.offset + 28);
      } else {
        // Damaged local header: find the file name after the recorded offset and
        // assume the data follows it directly (no extra field).
        const idx = buf.indexOf(Buffer.from(e.name, "latin1"), e.offset);
        if (idx < 0) throw new Error(`Cannot locate data for ${e.name}`);
        start = idx + Buffer.byteLength(e.name, "latin1");
        warning = "damaged local header, recovered";
      }
      const raw = buf.subarray(start, start + e.csize);
      let data;
      if (e.method === 0) data = new Uint8Array(raw);
      else if (e.method === 8) data = inflateSync(raw);
      else throw new Error(`${e.name}: unsupported compression method ${e.method}`);
      if (data.length !== e.usize) {
        warning = `size mismatch (got ${data.length}, expected ${e.usize})`;
      }
      return { name: e.name, data, warning };
    });
}
