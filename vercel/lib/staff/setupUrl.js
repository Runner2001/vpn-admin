import { StaffError } from "./policy.js";

// The dashboard base URL is server controlled. Never accept a destination from a caller.
export function dashboardSetupBase(value = process.env.STAFF_SETUP_URL) {
  let url;
  try { url = new URL(value); } catch { /* handled below */ }
  const local = url && ["localhost", "127.0.0.1", "[::1]"].includes(url.hostname);
  if (!url || (url.protocol !== "https:" && !(local && url.protocol === "http:")) ||
      url.username || url.password || url.search || url.hash) {
    throw new StaffError(503, "Staff password setup URL is not configured.");
  }
  return url;
}

export function dashboardSetupLink(firebaseLink, base) {
  let code;
  try {
    const action = new URL(firebaseLink);
    if (action.searchParams.get("mode") === "resetPassword") code = action.searchParams.get("oobCode");
  } catch { /* handled below */ }
  if (!code) throw new StaffError(503, "Could not create a password setup link.");
  const url = new URL(base);
  url.hash = "/staff-setup?" + new URLSearchParams({ oobCode: code }).toString();
  return url.toString();
}
