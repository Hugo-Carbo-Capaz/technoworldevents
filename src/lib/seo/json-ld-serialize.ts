/**
 * JSON.stringify output is not safe inside a <script> tag: an event title
 * containing "</script>" (any untrusted text) would close the
 * tag and inject HTML. Escape the characters that matter in that context;
 * the result is still valid JSON.
 */
export function serializeJsonLd(data: unknown): string {
  return JSON.stringify(data)
    .replace(/</g, "\\u003c")
    .replace(/>/g, "\\u003e")
    .replace(/&/g, "\\u0026")
    .replace(/\u2028/g, "\\u2028")
    .replace(/\u2029/g, "\\u2029");
}
