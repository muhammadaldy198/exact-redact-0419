import fs from "node:fs";
import path from "node:path";

// Exact replacement order from the brief, entrypoint main.ts
// run by Node 22: keys, then emails, then 16-digit cards.
// Everything else stays byte-for-byte.
const KEY = /(sk|pk|mfk)_[A-Za-z0-9_-]{12,}/g;
const EMAIL = /[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g;
const CARD = /\b(?:\d{4}[- ]?){3}\d{4}\b/g;

// Order matters: a key inside an email-like string is masked
// as a key first, exactly as the brief sequences it, and the
// card pattern runs last over what remains.
export function redact(text) {
  return text
    .replace(KEY, "[KEY]")
    .replace(EMAIL, "[EMAIL]")
    .replace(CARD, "[CARD]");
}

function main() {
  let inputs = [];
  try {
    inputs = fs
      .readdirSync("/input")
      .filter((name) => name.endsWith(".in"))
      .sort();
  } catch {
    inputs = [];
  }
  if (inputs.length > 0) {
    fs.mkdirSync("/output", { recursive: true });
    for (const name of inputs) {
      const raw = fs.readFileSync(path.join("/input", name), "utf8");
      const out = path.join("/output", name.slice(0, -3) + ".out");
      fs.writeFileSync(out, redact(raw));
    }
  } else {
    process.stdout.write(redact(fs.readFileSync(0, "utf8")));
  }
}

main();
