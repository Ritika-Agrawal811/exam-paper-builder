/**
 * Makes typed text safe as a download's name, without its extension. Empty when
 * nothing usable is left.
 */
export const toFileName = (text: string) =>
  text
    .replace(/[\\/:*?"<>|]+/g, "")
    .trim()
    .replace(/\.(pdf|docx)$/i, "")
    .replace(/\s+/g, "-");
