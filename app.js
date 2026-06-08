/* FOUNDRY-BUILT · Base64 Encoder / Decoder — Foundry Tools
   Hand-written, zero dependencies. UTF-8 safe text, file <-> Base64, data-URI output.
   Everything happens locally. */
(function () {
  "use strict";
  const { el, copy, download, dropzone, bytes, readFile } = RW;
  const app = document.getElementById("app");

  // shared engine — identical logic powers the CLI and desktop builds (core.js)
  const enc = new TextEncoder(), dec = new TextDecoder();
  const b64FromBytes = u8 => Base64Core.encodeBytes(u8);
  const bytesFromB64 = b => Base64Core.decodeToBytes(b);

  function render() {
    app.replaceChildren(
      el("div.rw-card", null,
        el("div.rw-row", { style: { marginBottom: ".7rem" } },
          el("button.rw-btn", { id: "m-text", onclick: () => mode("text") }, "Text"),
          el("button.rw-btn.ghost", { id: "m-file", onclick: () => mode("file") }, "File")),
        el("div", { id: "body" })));
    document.getElementById("rw-year").textContent = new Date().getFullYear();
    mode("text");
  }

  function mode(m) {
    document.getElementById("m-text").className = m === "text" ? "rw-btn" : "rw-btn ghost";
    document.getElementById("m-file").className = m === "file" ? "rw-btn" : "rw-btn ghost";
    const body = document.getElementById("body");
    if (m === "text") body.replaceChildren(textUI()); else body.replaceChildren(fileUI());
  }

  function textUI() {
    const plain = el("textarea", { id: "plain", placeholder: "Plain text…" });
    const b64 = el("textarea", { id: "b64", placeholder: "Base64…" });
    plain.addEventListener("input", () => { try { b64.value = b64FromBytes(enc.encode(plain.value)); } catch { b64.value = ""; } });
    b64.addEventListener("input", () => {
      try { plain.value = dec.decode(bytesFromB64(b64.value.trim())); b64.style.borderColor = ""; }
      catch { plain.value = ""; b64.style.borderColor = "var(--rw-err)"; }
    });
    const bar = el("div.rw-row", { style: { marginTop: ".6rem" } },
      el("button.rw-btn.ghost", { onclick: () => copy(b64.value) }, "Copy Base64"),
      el("button.rw-btn.ghost", { onclick: () => { plain.value = b64.value = ""; } }, "Clear"));
    return el("div", null,
      el("label.rw-label", null, "Text"), plain,
      el("label.rw-label", { style: { marginTop: ".7rem", display: "block" } }, "Base64"), b64, bar);
  }

  function fileUI() {
    const out = el("div", { id: "fout" });
    const dz = el("div.rw-drop", null, "Drop a file to encode to Base64, ",
      el("div.rw-note", { style: { marginTop: ".3rem" } }, "or click to choose. Stays on your device."));
    dropzone(dz, async files => {
      const f = files[0];
      const u8 = new Uint8Array(await readFile(f, "buffer"));
      const b64 = b64FromBytes(u8);
      const mime = f.type || "application/octet-stream";
      const dataUri = `data:${mime};base64,${b64}`;
      out.replaceChildren(
        el("p", null, el("b", null, f.name), " ", el("span.rw-note", null, `· ${bytes(f.size)} → ${bytes(b64.length)} Base64`)),
        el("textarea", { readonly: "", value: b64, style: { minHeight: "160px" } }),
        el("div.rw-row", { style: { marginTop: ".5rem" } },
          el("button.rw-btn.ghost", { onclick: () => copy(b64) }, "Copy Base64"),
          el("button.rw-btn.ghost", { onclick: () => copy(dataUri) }, "Copy data: URI"),
          el("button.rw-btn.ghost", { onclick: () => download(b64, f.name + ".b64.txt", "text/plain") }, "Download .txt")));
    });
    return el("div", null, dz, out);
  }

  render();
})();
