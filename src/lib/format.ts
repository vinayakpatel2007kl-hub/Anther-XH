/**
 * Formats file size intelligently, showing KB (or B) for small files and MB for larger files.
 * Handles both size in megabytes (float) and optional exact size in bytes.
 */
export function formatFileSize(sizeMb: number | null | undefined, sizeBytes?: number | null): string {
  if (sizeBytes !== undefined && sizeBytes !== null && sizeBytes > 0) {
    if (sizeBytes < 1024) return `${sizeBytes} B`;
    if (sizeBytes < 1024 * 1024) return `${(sizeBytes / 1024).toFixed(1)} KB`;
    return `${(sizeBytes / (1024 * 1024)).toFixed(1)} MB`;
  }
  if (sizeMb === undefined || sizeMb === null) return 'N/A';
  if (sizeMb <= 0) return '< 1 KB';
  if (sizeMb < 0.001) {
    const bytes = Math.round(sizeMb * 1024 * 1024);
    return bytes > 0 ? `${bytes} B` : '< 1 KB';
  }
  if (sizeMb < 1) {
    const kb = sizeMb * 1024;
    return kb < 10 ? `${kb.toFixed(1)} KB` : `${Math.round(kb)} KB`;
  }
  return `${sizeMb >= 10 ? Math.round(sizeMb) : sizeMb.toFixed(1)} MB`;
}
