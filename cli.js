#!/usr/bin/env node
/* FOUNDRY-BUILT · Base64 — terminal surface. Zero dependencies (Node stdlib only).
   Same engine as the web/desktop apps (core.js). Examples:
     node cli.js encode "hello"
     node cli.js decode aGVsbG8=
     echo -n hi | node cli.js encode        # reads stdin when no text given
     node cli.js encode --file photo.png    # encode a file's bytes */
const fs = require("fs");
const core = require("./core.js");

function readStdin() {
  try { return fs.readFileSync(0); } catch { return Buffer.alloc(0); }
}

const [, , cmd, ...rest] = process.argv;
const fileIdx = rest.indexOf("--file");
const file = fileIdx >= 0 ? rest[fileIdx + 1] : null;
const skip = new Set();
if (fileIdx >= 0) { skip.add(fileIdx); skip.add(fileIdx + 1); }
const text = rest.filter((_, i) => !skip.has(i)).join(" ");

if (!cmd || !["encode", "decode"].includes(cmd)) {
  console.error("Usage: base64 <encode|decode> [text] [--file PATH]");
  process.exit(1);
}

try {
  if (cmd === "encode") {
    const bytes = file ? fs.readFileSync(file) : (text ? Buffer.from(text, "utf8") : readStdin());
    process.stdout.write(core.encodeBytes(new Uint8Array(bytes)) + "\n");
  } else {
    const input = file ? fs.readFileSync(file, "utf8") : (text || readStdin().toString("utf8"));
    process.stdout.write(Buffer.from(core.decodeToBytes(input)));
  }
} catch (e) {
  console.error("Error:", e.message);
  process.exit(1);
}
