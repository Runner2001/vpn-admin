import { auth } from "../../lib/firebase";

const baseUrl = String(import.meta.env.VITE_STAFF_API_URL || import.meta.env.VITE_MESSAGING_API_URL || "")
  .trim().replace(/\/+$/, "");

export async function staffRequest<T>(action: string, data: Record<string, unknown> = {}): Promise<T> {
  if (!baseUrl) throw new Error("Staff API is not configured. Set VITE_STAFF_API_URL.");
  const user = auth.currentUser;
  if (!user) throw new Error("Please sign in again.");
  const token = await user.getIdToken();
  const response = await fetch(`${baseUrl}/api/staff`, {
    method: "POST",
    headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
    body: JSON.stringify({ ...data, action }),
    signal: AbortSignal.timeout(60000),
  });
  const body = await response.json().catch(() => null);
  if (!response.ok) throw new Error(body?.error || "Staff request failed.");
  return body as T;
}
