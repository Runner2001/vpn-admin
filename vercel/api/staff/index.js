import { handleOptions, json, methodNotAllowed, readJsonBody } from "../../lib/messaging/http.js";
import { authenticate, requireOwner, staffServices } from "../../lib/staff/firebase.js";
import { staffView, updateStaffCustomer, updateStaffPayment, updateStaffKey } from "../../lib/staff/views.js";
import { StaffError } from "../../lib/staff/policy.js";
import { createUser, listUsers, updateUser, deleteUser, settle, setupLink, activity } from "../../lib/staff/users.js";
import { createCustomer, issueSale, workspace, recoverKey, voidSale } from "../../lib/staff/sales.js";

export default async function handler(req, res) {
  if (handleOptions(req, res)) return;
  if (req.method !== "POST") return methodNotAllowed(res, ["POST", "OPTIONS"]);
  try {
    const actor = await authenticate(req);
    const body = readJsonBody(req);
    let result;
    switch (body.action) {
      case "session": result = actor; break;
      case "setupLink": result = await setupLink(actor, body); break;
      case "activity": result = await activity(actor, body); break;
      case "voidSale": result = await voidSale(actor, body); break;
      case "users": result = await listUsers(actor); break;
      case "createUser": result = await createUser(actor, body); break;
      case "deleteUser": result = await deleteUser(actor, body); break;
      case "updateUser": result = await updateUser(actor, body); break;
      case "settle": result = await settle(actor, body); break;
      case "staffView": result = await staffView(actor, staffServices, body.includeUsage === true); break;
      case "updateStaffCustomer": result = await updateStaffCustomer(actor, body); break;
      case "updateStaffPayment": result = await updateStaffPayment(actor, body); break;
      case "updateStaffKey": result = await updateStaffKey(actor, body); break;
      case "workspace": result = await workspace(actor); break;
      case "createCustomer": result = await createCustomer(actor, body); break;
      case "recoverKey": result = await recoverKey(actor, body); break;
      case "issueSale": result = await issueSale(actor, body); break;
      case "review": {
        requireOwner(actor);
        const { db } = staffServices();
        const snap = await db.collection("staffSales").where("status", "in", ["processing", "needs_review"]).get();
        result = snap.docs.map(d => ({ id: d.id, ...d.data() }));
        break;
      }
      default: throw new StaffError(400, "Unknown action.");
    }
    return json(res, 200, result);
  } catch (error) {
    if (error instanceof StaffError) return json(res, error.status, { error: error.message });
    // Never log provider responses, request bodies, credentials, or access keys.
    console.error("Staff API failed", error?.name || "Error");
    return json(res, 500, { error: "The staff service could not complete this request." });
  }
}

