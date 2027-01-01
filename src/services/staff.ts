// Composition root for the Staff frontend module.
//
// Presentation components/pages import staff operations from here instead of
// reaching directly into `src/infrastructure/http/` or `src/infrastructure/firebase/`.

export { staffRequest } from "../infrastructure/http/staffClient";
export {
  getStaffPlans,
  getStaffView,
  staffDashboard,
  updateStaffCustomer,
  updateStaffKey,
  updateStaffPayment,
  type StaffCustomer,
  type StaffPayment,
  type StaffView,
} from "../infrastructure/http/staffDashboardClient";
export {
  finishPasswordSetup,
  setupErrorKind,
  verifySetupCode,
} from "../infrastructure/firebase/passwordSetup";
