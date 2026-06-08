/* FOUNDRY-BUILT · Base64 — shared core engine (pure, zero dependencies).
   Surface-agnostic: loaded by the browser (window.Base64Core), by Node (require),
   and compiled into the desktop build. No DOM, no Node APIs — just logic. */
(function (root, factory) {
  if (typeof module === "object" && module.exports) module.exports = factory();
  else root.Base64Core = factory();
})(typeof self !== "undefined" ? self : this, function () {
  "use strict";
  const TBL = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";
  const REV = (() => { const r = new Int16Array(256).fill(-1); for (let i = 0; i < TBL.length; i++) r[TBL.charCodeAt(i)] = i; return r; })();

  // bytes (Uint8Array | number[]) -> Base64 string. Hand-written, no btoa.
  function encodeBytes(u8) {
    let out = "";
    for (let i = 0; i < u8.length; i += 3) {
      const a = u8[i], b = u8[i + 1], c = u8[i + 2];
      const n = (a << 16) | ((b || 0) << 8) | (c || 0);
      out += TBL[(n >> 18) & 63] + TBL[(n >> 12) & 63] +
             (i + 1 < u8.length ? TBL[(n >> 6) & 63] : "=") +
             (i + 2 < u8.length ? TBL[n & 63] : "=");
    }
    return out;
  }

  // Base64 string -> Uint8Array. Tolerant of whitespace; throws on bad chars.
  function decodeToBytes(b64) {
    const s = b64.replace(/[\s]/g, "").replace(/=+$/, "");
    const out = new Uint8Array((s.length * 3) >> 2);
    let o = 0, buf = 0, bits = 0;
    for (let i = 0; i < s.length; i++) {
      const v = REV[s.charCodeAt(i)];
      if (v < 0) throw new Error("Invalid Base64 character: '" + s[i] + "'");
      buf = (buf << 6) | v; bits += 6;
      if (bits >= 8) { bits -= 8; out[o++] = (buf >> bits) & 0xFF; }
    }
    return out.subarray(0, o);
  }

  const enc = typeof TextEncoder !== "undefined" ? new TextEncoder() : null;
  const dec = typeof TextDecoder !== "undefined" ? new TextDecoder() : null;

  function encodeText(str) {
    const bytes = enc ? enc.encode(str) : Uint8Array.from(Buffer.from(str, "utf8"));
    return encodeBytes(bytes);
  }
  function decodeText(b64) {
    const bytes = decodeToBytes(b64);
    return dec ? dec.decode(bytes) : Buffer.from(bytes).toString("utf8");
  }

  return { encodeBytes, decodeToBytes, encodeText, decodeText };
});
