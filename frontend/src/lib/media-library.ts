import { adminFetch, errorMessageFromResponse } from "@/lib/api";
import { apiUrl } from "@/lib/api-base";

export type MediaAsset = {
  id: number;
  storage_key: string;
  filename: string;
  mime_type: string;
  alt_text: string | null;
  byte_size: number | null;
  url: string;
  created_at: string | null;
};

export function listMediaAssets(
  token: string,
  opts?: { q?: string; limit?: number; offset?: number },
) {
  const sp = new URLSearchParams();
  if (opts?.q?.trim()) sp.set("q", opts.q.trim());
  if (opts?.limit != null) sp.set("limit", String(opts.limit));
  if (opts?.offset != null) sp.set("offset", String(opts.offset));
  const query = sp.toString();
  return adminFetch<MediaAsset[]>(`/api/v1/admin/media${query ? `?${query}` : ""}`, token);
}

export async function uploadMediaAsset(token: string, file: File, altText?: string) {
  const fd = new FormData();
  fd.append("file", file);
  if (altText?.trim()) fd.append("alt_text", altText.trim());
  let res: Response;
  try {
    res = await fetch(apiUrl("/api/v1/admin/media"), {
      method: "POST",
      headers: { Authorization: `Bearer ${token}` },
      body: fd,
    });
  } catch {
    throw new Error("اتصال به سرور برقرار نشد — دوباره تلاش کنید");
  }
  if (!res.ok) throw new Error(await errorMessageFromResponse(res));
  return res.json() as Promise<MediaAsset>;
}

export function updateMediaAlt(token: string, id: number, altText: string | null) {
  return adminFetch<MediaAsset>(`/api/v1/admin/media/${id}`, token, {
    method: "PATCH",
    body: JSON.stringify({ alt_text: altText }),
  });
}

export function deleteMediaAsset(token: string, id: number) {
  return adminFetch<{ ok: boolean }>(`/api/v1/admin/media/${id}`, token, {
    method: "DELETE",
  });
}
