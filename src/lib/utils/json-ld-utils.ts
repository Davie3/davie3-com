/**
 * Serializes a JSON-LD document for an inline `<script>`. `JSON.stringify`
 * leaves `<` alone, so a string containing `</script>` (a GitHub repo
 * description, say) would end the script early and inject markup. Escaping
 * `<` as `\u003c` keeps the JSON identical once parsed.
 */
export function serializeJsonLd(document: unknown): string {
  return JSON.stringify(document).replace(/</g, '\\u003c');
}
