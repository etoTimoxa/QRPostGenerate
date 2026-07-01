/**
 * Client-side helpers for poster preview.
 * Main preview is rendered server-side via POST /api/preview.
 */

export async function fetchPreviewBlob(formData) {
  const res = await fetch('/api/preview', { method: 'POST', body: formData });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error || 'Ошибка превью');
  }
  return res.blob();
}

export function blobToObjectUrl(blob) {
  return URL.createObjectURL(blob);
}

export function revokeObjectUrl(url) {
  if (url) URL.revokeObjectURL(url);
}
