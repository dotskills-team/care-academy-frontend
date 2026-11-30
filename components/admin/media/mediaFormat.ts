export function formatSize(bytes: number) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

/** "PDF", "DOCX"… from the stored file's URL */
export const fileExtension = (url: string) => url.slice(url.lastIndexOf(".") + 1).toUpperCase();
