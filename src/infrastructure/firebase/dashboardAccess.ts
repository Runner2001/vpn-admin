import { doc, getDocFromServer } from "firebase/firestore";
import { db } from "../../lib/firebase";
import type { StaffSession } from "../../domain/staff/entities";
import { staffRequest } from "../http/staffClient";

/**
 * Existing owners already have access through Firestore rules. Probe that
 * capability on the server so their login remains independent of the staff API.
 * Staff must obtain a verified session from the backend.
 */
export async function resolveDashboardAccess(uid: string): Promise<StaffSession> {
  try {
    await getDocFromServer(doc(db, "meta", "counters"));
    return { uid, role: "owner", permissions: [] };
  } catch (error) {
    const code = (error as { code?: string } | null)?.code;
    if (code !== "permission-denied") {
      throw new Error("Could not verify dashboard access. Check your Firebase connection and try again.");
    }
  }
  const session = await staffRequest<StaffSession>("session");
  if (session.uid !== uid) throw new Error("Dashboard access could not be verified.");
  if (session.role === "owner") {
    throw new Error("Owner access is missing from the deployed Firestore rules. Ask an owner to check the admin allow-list.");
  }
  if (session.role !== "staff") throw new Error("Dashboard access could not be verified.");
  return session;
}
