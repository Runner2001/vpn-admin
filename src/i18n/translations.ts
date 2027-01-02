/**
 * Centralized UI translation dictionary for the VPN Admin application.
 *
 * Every application-owned interface string lives here with both English and
 * Myanmar values together. Components reference translation keys only.
 * Stored business data (customer names, plan names, messages, FAQ content,
 * automation copy, provider identifiers, canonical API/DB values) is never
 * stored in this dictionary and is never translated.
 *
 * To add a translation, add one entry to `dictionary` with both `en` and `my`.
 * TypeScript derives `TranslationKey` from the dictionary, so a missing
 * Myanmar value or an unknown key is a compile-time error.
 */

export type Language = "en" | "my";

export const SUPPORTED_LANGUAGES: readonly Language[] = ["en", "my"] as const;
export const DEFAULT_LANGUAGE: Language = "en";
export const LANGUAGE_STORAGE_KEY = "vpn-admin:language";

export interface TranslationEntry {
  readonly en: string;
  readonly my: string;
}

export type TranslationParams = Record<string, string | number>;

const dictionary = {
  "staff.delete": { en: "Delete staff", my: "ဝန်ထမ်း ဖျက်ရန်" },
  "staff.deleted": { en: "Deleted", my: "ဖျက်ပြီး" },
  "staff.deletionPending": { en: "Deletion pending", my: "ဖျက်ရန် ကျန်ရှိသည်" },
  "staff.retryDelete": { en: "Retry deletion", my: "ထပ်ဖျက်ရန်" },
  "staff.deleteHelp": { en: "Permanently delete this staff login? Customers, access keys, sales and settlement records will be kept. Any outstanding balance remains payable.", my: "ဤဝန်ထမ်း၏ ဝင်ရောက်ခွင့်ကို အပြီးဖျက်မလား။ ဖောက်သည်များ၊ ကီးများ၊ ရောင်းချမှုနှင့် ငွေလွှဲအပ်မှုမှတ်တမ်းများကို သိမ်းထားပါမည်။ ကျန်ငွေကို ဆက်လက်လွှဲအပ်ရပါမည်။" },

  "setup.title": { en: "Set your password", my: "စကားဝှက် သတ်မှတ်ပါ" },
  "setup.checking": { en: "Checking setup link…", my: "လင့်ခ်ကို စစ်ဆေးနေသည်…" },
  "setup.password": { en: "New password", my: "စကားဝှက်အသစ်" },
  "setup.confirm": { en: "Confirm password", my: "စကားဝှက် အတည်ပြုပါ" },
  "setup.save": { en: "Set password", my: "စကားဝှက် သတ်မှတ်ရန်" },
  "setup.mismatch": { en: "Passwords do not match.", my: "စကားဝှက်များ မကိုက်ညီပါ။" },
  "setup.weak": { en: "Choose a stronger password that meets the password policy.", my: "စကားဝှက် စည်းမျဉ်းနှင့် ကိုက်ညီသော ပိုမိုခိုင်မာသည့် စကားဝှက်ကို ရွေးပါ။" },
  "setup.invalid": { en: "This link is invalid or expired. Ask your administrator for a new link.", my: "ဤလင့်ခ် မမှန်ကန်ပါ သို့မဟုတ် သက်တမ်းကုန်သွားပါပြီ။ စီမံသူထံမှ လင့်ခ်အသစ် တောင်းပါ။" },
  "setup.network": { en: "Could not connect to Firebase. Check your connection and try again.", my: "Firebase သို့ ချိတ်ဆက်၍ မရပါ။ အင်တာနက်ကို စစ်ဆေးပြီး ထပ်ကြိုးစားပါ။" },
  "setup.other": { en: "Password setup could not be completed. Please try again.", my: "စကားဝှက် သတ်မှတ်၍ မရပါ။ ထပ်ကြိုးစားပါ။" },
  "setup.done": { en: "Your password has been set. You can now sign in.", my: "စကားဝှက် သတ်မှတ်ပြီးပါပြီ။ ယခု ဝင်ရောက်နိုင်ပါပြီ။" },

  "staff.disabled": { en: "Disabled", my: "ပိတ်ထားသည်" },
  "staff.date": { en: "Date", my: "ရက်စွဲ" },
  "staff.referenceHelp": { en: "Use a unique receipt or cash reference for each collection.", my: "ငွေလက်ခံမှုတစ်ခုစီအတွက် သီးသန့် ပြေစာ သို့မဟုတ် ငွေသား အမှတ်အသားကို သုံးပါ။" },
  "staff.permissionHelp": { en: "Issuing or renewing requires viewing own customers, confirming collections and issuing keys. Enable the matching create or renew permission.", my: "ကီးထုတ်ရန် သို့မဟုတ် သက်တမ်းတိုးရန် မိမိဖောက်သည်များ ကြည့်ခွင့်၊ ငွေလက်ခံအတည်ပြုခွင့်နှင့် ကီးထုတ်ခွင့် လိုအပ်ပါသည်။ သက်ဆိုင်ရာ ဖန်တီးခွင့် သို့မဟုတ် သက်တမ်းတိုးခွင့်ကိုလည်း ဖွင့်ပါ။" } ,
  "staff.activity": { en: "Sales activity", my: "ရောင်းချမှု လုပ်ဆောင်ချက်များ" },
  "staff.reset": { en: "Password setup", my: "စကားဝှက် သတ်မှတ်ရန်" },
  "staff.void": { en: "Void reconciled sale", my: "စစ်ဆေးပြီးသော ရောင်းချမှု ပယ်ဖျက်ရန်" },
  "staff.voidConfirm": { en: "I verified no key remains and the payment was refunded or recorded elsewhere.", my: "ကီးမကျန်ရှိကြောင်းနှင့် ငွေပြန်အမ်းပြီး သို့မဟုတ် အခြားနေရာတွင် မှတ်တမ်းတင်ပြီးကြောင်း စစ်ဆေးထားပါသည်။" },
  "staff.reconcileRef": { en: "Reconciliation reference", my: "ပြန်လည်စစ်ဆေးမှု အမှတ်အသား" },
  'staff.title': { en: 'Staff workspace', my: 'ဝန်ထမ်း လုပ်ငန်းခွင်' },
  'staff.role': { en: 'Staff', my: 'ဝန်ထမ်း' },
  'staff.users': { en: 'Users & Permissions', my: 'အသုံးပြုသူနှင့် ခွင့်ပြုချက်များ' },
  'staff.description': { en: 'Manage staff accounts, permissions and settlements.', my: 'ဝန်ထမ်းအကောင့်၊ ခွင့်ပြုချက်နှင့် ငွေလွှဲအပ်မှုများကို စီမံပါ။' },
  'staff.create': { en: 'Create staff', my: 'ဝန်ထမ်း ဖန်တီးရန်' },
  'staff.name': { en: 'Name', my: 'အမည်' },
  'staff.email': { en: 'Email', my: 'အီးမေးလ်' },
  'staff.permissions': { en: 'Permissions', my: 'ခွင့်ပြုချက်များ' },
  'staff.enabled': { en: 'Account enabled', my: 'အကောင့် အသုံးပြုခွင့်ရှိသည်' },
  'staff.save': { en: 'Save permissions', my: 'ခွင့်ပြုချက် သိမ်းရန်' },
  'staff.setupLink': { en: 'Password setup link', my: 'စကားဝှက် သတ်မှတ်ရန် လင့်ခ်' },
  'staff.setupHelp': { en: 'Share this link securely with the employee.', my: 'ဤလင့်ခ်ကို ဝန်ထမ်းထံ လုံခြုံစွာ ပေးပို့ပါ။' },
  'staff.copy': { en: 'Copy', my: 'ကူးယူရန်' },
  'staff.copied': { en: 'Copied', my: 'ကူးယူပြီး' },
  'staff.createCustomers': { en: 'Create customers', my: 'ဖောက်သည် ဖန်တီးရန်' },
  'staff.viewOwnCustomers': { en: 'View own customers', my: 'မိမိဖောက်သည်များ ကြည့်ရန်' },
  'staff.renewOwnCustomers': { en: 'Renew own customers', my: 'မိမိဖောက်သည်များ သက်တမ်းတိုးရန်' },
  'staff.collectPayments': { en: 'Confirm collections', my: 'ငွေလက်ခံရရှိမှု အတည်ပြုရန်' },
  'staff.issueKeys': { en: 'Issue access keys', my: 'အသုံးပြုခွင့်ကီး ထုတ်ရန်' },
  'staff.viewOwnSales': { en: 'View own sales', my: 'မိမိရောင်းချမှုများ ကြည့်ရန်' },
  'staff.viewOwnSettlements': { en: 'View own settlements', my: 'မိမိငွေလွှဲအပ်မှုများ ကြည့်ရန်' },
  'staff.settle': { en: 'Record settlement', my: 'ငွေလွှဲအပ်မှု မှတ်တမ်းတင်ရန်' },
  'staff.collected': { en: 'Collected', my: 'လက်ခံရရှိငွေ' },
  'staff.settled': { en: 'Settled', my: 'လွှဲအပ်ပြီးငွေ' },
  'staff.outstanding': { en: 'Outstanding', my: 'လွှဲအပ်ရန်ကျန်ငွေ' },
  'staff.amount': { en: 'Amount (MMK)', my: 'ပမာဏ (ကျပ်)' },
  'staff.reference': { en: 'Payment reference', my: 'ငွေပေးချေမှု အမှတ်အသား' },
  'staff.edit': { en: 'Edit access', my: 'ခွင့်ပြုချက် ပြင်ရန်' },
  'staff.customers': { en: 'My customers', my: 'မိမိဖောက်သည်များ' },
  'staff.addCustomer': { en: 'Create customer', my: 'ဖောက်သည် ဖန်တီးရန်' },
  'staff.phone': { en: 'Phone number', my: 'ဖုန်းနံပါတ်' },
  'staff.plan': { en: 'Plan', my: 'အစီအစဉ်' },
  'staff.method': { en: 'Payment method', my: 'ငွေပေးချေမှုနည်းလမ်း' },
  'staff.confirmCollected': { en: 'I received this payment', my: 'ဤငွေကို လက်ခံရရှိပြီးပါပြီ' },
  'staff.issue': { en: 'Issue key', my: 'ကီးထုတ်ရန်' },
  'staff.renew': { en: 'Renew', my: 'သက်တမ်းတိုးရန်' },
  'staff.key': { en: 'Customer access key', my: 'ဖောက်သည် အသုံးပြုခွင့်ကီး' },
  'staff.keyHelp': { en: 'Share this key securely with the customer.', my: 'ကီးကို ဖောက်သည်ထံ လုံခြုံစွာ ပေးပို့ပါ။' },
  'staff.sales': { en: 'My sales', my: 'မိမိရောင်းချမှုများ' },
  'staff.settlements': { en: 'My settlements', my: 'မိမိငွေလွှဲအပ်မှုများ' },
  'staff.expires': { en: 'Expires', my: 'သက်တမ်းကုန်ရက်' },
  'staff.status': { en: 'Status', my: 'အခြေအနေ' },
  'staff.review': { en: 'Provisioning requiring review', my: 'စစ်ဆေးရန်လိုသော ကီးထုတ်မှုများ' },
  'staff.retry': { en: 'Retry', my: 'ထပ်ကြိုးစားရန်' },
  'staff.sessionError': { en: 'Could not verify dashboard access. Check the staff API configuration.', my: 'ဝင်ရောက်ခွင့်ကို မစစ်ဆေးနိုင်ပါ။ Staff API ဆက်တင်ကို စစ်ဆေးပါ။' },
  'staff.locked': { en: 'Owner review required', my: 'ပိုင်ရှင် စစ်ဆေးရန်လိုသည်' },
  'staff.done': { en: 'Saved successfully', my: 'အောင်မြင်စွာ သိမ်းပြီးပါပြီ' },
  'staff.noPermissions': { en: 'No permissions assigned', my: 'ခွင့်ပြုချက် မရှိပါ' },

  /* ------------------------------ Common ------------------------------ */
  "common.selectLanguage": { en: "Select language", my: "ဘာသာစကားရွေးချယ်ရန်" },
  "common.languageEnglish": { en: "English", my: "English" },
  "common.languageMyanmar": { en: "မြန်မာ", my: "မြန်မာ" },
  "common.dismiss": { en: "Dismiss", my: "ပိတ်ရန်" },
  "common.close": { en: "Close", my: "ပိတ်ရန်" },
  "common.cancel": { en: "Cancel", my: "ပယ်ဖျက်ရန်" },
  "common.save": { en: "Save", my: "သိမ်းဆည်းရန်" },
  "common.saving": { en: "Saving...", my: "သိမ်းဆည်းနေသည်..." },
  "common.create": { en: "Create", my: "ဖန်တီးရန်" },
  "common.add": { en: "Add", my: "ထည့်ရန်" },
  "common.edit": { en: "Edit", my: "တည်းဖြတ်ရန်" },
  "common.delete": { en: "Delete", my: "ဖျက်ရန်" },
  "common.update": { en: "Update", my: "မွမ်းမံရန်" },
  "common.search": { en: "Search", my: "ရှာဖွေရန်" },
  "common.searchEllipsis": { en: "Search...", my: "ရှာဖွေရန်..." },
  "common.loading": { en: "Loading {label}...", my: "{label} ကို ဖွင့်နေသည်..." },
  "common.noRecords": { en: "No records found", my: "မှတ်တမ်းများ မတွေ့ပါ" },
  "common.dash": { en: "—", my: "—" },
  "common.unknown": { en: "Unknown", my: "မသိရှိပါ" },
  "common.unlimited": { en: "Unlimited", my: "အကန့်အသတ်မရှိ" },
  "common.yes": { en: "Yes", my: "ဟုတ်ကဲ့" },
  "common.no": { en: "No", my: "မဟုတ်ပါ" },
  "common.confirm": { en: "Confirm", my: "အတည်ပြုရန်" },
  "common.copy": { en: "Copy", my: "ကူးယူရန်" },
  "common.copied": { en: "Copied", my: "ကူးယူပြီး" },
  "common.retry": { en: "Retry", my: "ထပ်စမ်းရန်" },
  "common.refresh": { en: "Refresh", my: "ပြန်လည်စတင်ရန်" },
  "common.actions": { en: "Actions", my: "လုပ်ဆောင်ချက်များ" },
  "common.status": { en: "Status", my: "အခြေအနေ" },
  "common.name": { en: "Name", my: "အမည်" },
  "common.all": { en: "All", my: "အားလုံး" },
  "common.none": { en: "None", my: "မရှိ" },
  "common.optional": { en: "Optional", my: "ရွေးချယ်နိုင်သည်" },
  "common.enabled": { en: "Enabled", my: "ဖွင့်ထားသည်" },
  "common.disabled": { en: "Disabled", my: "ပိတ်ထားသည်" },
  "common.required": { en: "Required", my: "လိုအပ်သည်" },
  "common.previous": { en: "Previous", my: "ယခင်သို့" },
  "common.next": { en: "Next", my: "နောက်သို့" },
  "common.filters": { en: "Filters", my: "စစ်ထုတ်မှုများ" },
  "common.clear": { en: "Clear", my: "ရှင်းလင်းရန်" },
  "common.apply": { en: "Apply", my: "အသုံးချရန်" },
  "common.sort": { en: "Sort", my: "စီစဉ်ရန်" },
  "common.pageNumber": { en: "Page {page}", my: "စာမျက်နှာ {page}" },
  "common.showing": { en: "Showing {from}–{to} of {total}", my: "{total} အနက် {from}–{to} ကို ပြသနေသည်" },
  "common.page": { en: "Page {page} of {total}", my: "စာမျက်နှာ {page} / {total}" },
  "common.language": { en: "Language", my: "ဘာသာစကား" },

  /* ----------------------------- Formatting ---------------------------- */
  "time.justNow": { en: "just now", my: "ယခုလေးတင်" },
  "time.minutesAgo": { en: "{count} min ago", my: "{count} မိနစ်က" },
  "time.hoursAgo.one": { en: "1 hour ago", my: "1 နာရီက" },
  "time.hoursAgo.other": { en: "{count} hours ago", my: "{count} နာရီက" },
  "time.daysAgo.one": { en: "1 day ago", my: "1 ရက်က" },
  "time.daysAgo.other": { en: "{count} days ago", my: "{count} ရက်က" },

  /* ------------------------------- App shell --------------------------- */
  "app.title": { en: "VPN Admin", my: "VPN Admin" },
  "app.subtitle": { en: "Management System", my: "စီမံခန့်ခွဲမှုစနစ်" },
  "app.checkingSession": { en: "Checking session...", my: "ဆက်ရှင်စစ်ဆေးနေသည်..." },
  "app.breadcrumb": { en: "VPN Admin / {title}", my: "VPN Admin / {title}" },
  "nav.dashboard": { en: "Dashboard", my: "အနှစ်ချုပ်" },
  "nav.customers": { en: "Customers", my: "ဝယ်သူများ" },
  "nav.subscriptions": { en: "Subscriptions", my: "စာရင်းသွင်းမှုများ" },
  "nav.plans": { en: "Plans", my: "ရောင်းကုန်များ" },
  "nav.payments": { en: "Payments", my: "ငွေပေးချေမှုများ" },
  "nav.accessKeys": { en: "Access Keys", my: "အသုံးပြုခွင့်ကီးများ" },
  "nav.monitoring": { en: "Monitoring", my: "စောင့်ကြည့်မှု" },
  "nav.messages": { en: "Messages", my: "မက်ဆေ့ချ်များ" },
  "nav.settings": { en: "Settings", my: "ပြင်ဆင်ခန်းများ" },
  "nav.mainMenu": { en: "Main Menu", my: "ပင်မမီနူး" },
  "nav.group.overview": { en: "Overview", my: "ခြုံငုံသုံးသပ်ချက်" },
  "nav.group.business": { en: "Business", my: "စီးပွားရေး" },
  "nav.group.service": { en: "Service", my: "ဝန်ဆောင်မှု" },
  "header.openMenu": { en: "Open menu", my: "မီနူးဖွင့်ရန်" },
  "header.closeMenu": { en: "Close menu", my: "မီနူးပိတ်ရန်" },
  "header.search": { en: "Search", my: "ရှာဖွေရန်" },
  "header.closeSearch": { en: "Close search", my: "ရှာဖွေမှုပိတ်ရန်" },
  "header.switchLanguage": { en: "Switch language", my: "ဘာသာစကားပြောင်းရန်" },
  "header.notifications": { en: "Notifications", my: "အသိပေးချက်များ" },
  "header.noNotifications": { en: "No notifications", my: "အသိပေးချက်များ မရှိပါ" },
  "header.accountMenu": { en: "Account menu", my: "အကောင့်မီနူး" },
  "header.roleAdmin": { en: "Admin", my: "စီမံခန့်ခွဲသူ" },
  "sidebar.collapseMenu": { en: "Collapse menu", my: "မီနူးခေါက်သိမ်းရန်" },
  "sidebar.expandMenu": { en: "Expand menu", my: "မီနူးဖြန့်ရန်" },
  "sidebar.logout": { en: "Log out", my: "ထွက်ရန်" },
  "sidebar.administrator": { en: "Administrator", my: "စီမံခန့်ခွဲသူ" },
  "sidebar.superAdmin": { en: "Super Admin", my: "အထူးစီမံခန့်ခွဲသူ" },

  /* ------------------------------- Auth -------------------------------- */
  "auth.welcomeTitle": { en: "VPN Admin Login", my: "VPN Admin လော့ဂ်အင်ဝင်ရန်" },
  "auth.welcomeSubtitle": {
    en: "Sign in to manage subscriptions & keys",
    my: "စာရင်းသွင်းမှုများနှင့် ကီးများကို စီမံရန် ဝင်ရောက်ပါ",
  },
  "auth.email": { en: "Email Address", my: "အီးမေးလ်လိပ်စာ" },
  "auth.password": { en: "Password", my: "စကားဝှက်" },
  "auth.signIn": { en: "Sign In", my: "ဝင်ရောက်ရန်" },
  "auth.signingIn": { en: "Signing in...", my: "ဝင်ရောက်နေသည်..." },
  "auth.loginFailed": { en: "Login failed", my: "လော့ဂ်အင်ဝင်ရောက်မှု မအောင်မြင်ပါ" },
  "auth.firebaseNotConfigured": {
    en: "Firebase is not configured yet. Paste your web-app config into {file} (see the README).",
    my: "Firebase ကို မသတ်မှတ်ရသေးပါ။ သင့် web-app config ကို {file} ထဲသို့ ထည့်ပါ (README ကို ကြည့်ပါ)။",
  },
  "auth.error.invalidCredentials": {
    en: "Invalid email or password.",
    my: "အီးမေးလ် သို့မဟုတ် စကားဝှက် မမှန်ကန်ပါ။",
  },
  "auth.error.tooManyRequests": {
    en: "Too many attempts. Wait a few minutes and try again.",
    my: "ကြိုးစားမှုများလွန်းနေပါသည်။ မိနစ်အနည်းငယ်စောင့်ပြီး ထပ်စမ်းပါ။",
  },
  "auth.error.network": {
    en: "Network error. Check your internet connection.",
    my: "ကွန်ရက်ချို့ယွင်းမှုရှိပါသည်။ အင်တာနက်ချိတ်ဆက်မှုကို စစ်ဆေးပါ။",
  },
  "auth.error.notEnabled": {
    en: "Email/password sign-in is not enabled. Turn it on in Firebase console > Authentication > Sign-in method.",
    my: "အီးမေးလ်/စကားဝှက် ဝင်ရောက်မှုကို မဖွင့်ထားပါ။ Firebase console > Authentication > Sign-in method တွင် ဖွင့်ပါ။",
  },
  "auth.error.invalidConfig": {
    en: "The Firebase config in src/firebaseConfig.ts is not valid.",
    my: "src/firebaseConfig.ts ရှိ Firebase config မမှန်ကန်ပါ။",
  },

  /* ------------------------------ Public usage ------------------------- */
  "usage.title": { en: "My VPN Usage", my: "ကျွန်ုပ်၏ VPN အသုံးပြုမှု" },
  "usage.subtitle": { en: "No sign-in required", my: "လော့ဂ်အင်ဝင်ရန် မလိုအပ်ပါ" },
  "usage.loading": { en: "Loading your usage...", my: "သင့်အသုံးပြုမှုကို ရှာဖွေနေသည်..." },
  "usage.unavailable": { en: "Usage unavailable", my: "အသုံးပြုမှု ဒေတာကို မရယူနိုင်ပါ" },
  "usage.notConfigured": {
    en: "Usage service is not configured.",
    my: "အသုံးပြုမှုဝန်ဆောင်မှုကို မသတ်မှတ်ရသေးပါ။",
  },
  "usage.invalidLink": {
    en: "This usage link is invalid or no longer active.",
    my: "ဤလင့်ခ်သည် မမှန်ကန်ပါ သို့မဟုတ် သက်တန်းမကျန်တော့ပါ။",
  },
  "usage.loadFailed": { en: "Could not load usage.", my: "အသုံးပြုမှုဒေတာကို မရယူနိုင်ပါ။" },
  "usage.subscriptionStatus": { en: "Subscription status", my: "စာရင်းသွင်းမှုအခြေအနေ" },
  "usage.endsOn": { en: "Ends {date}", my: "{date} တွင် ကုန်ဆုံးမည်" },
  "usage.used": { en: "Used", my: "အသုံးပြုပြီး" },
  "usage.remaining": { en: "Remaining", my: "ကျန်ရှိ" },
  "usage.dataLimit": { en: "Data limit", my: "ဒေတာကန့်သတ်ချက်" },
  "usage.peakDevices": { en: "Peak devices", my: "စက်ပစ္စည်းအများဆုံးအရေအတွက်" },
  "usage.lastTrafficSeen": {
    en: "Last traffic seen {date}",
    my: "နောက်ဆုံးအသုံးပြုမှုကို {date} တွင် တွေ့ရသည်",
  },

  /* ------------------------------ Statuses ----------------------------- */
  "status.active": { en: "Active", my: "အသက်ဝင်နေသည်" },
  "status.confirmed": { en: "Confirmed", my: "အတည်ပြုပြီး" },
  "status.open": { en: "Open", my: "ဖွင့်ထားသည်" },
  "status.resolved": { en: "Resolved", my: "ဖြေရှင်းပြီး" },
  "status.connected": { en: "Connected", my: "ချိတ်ဆက်ထားသည်" },
  "status.disconnected": { en: "Disconnected", my: "ချိတ်ဆက်မထားပါ" },
  "status.expiringSoon": { en: "Expiring Soon", my: "မကြာမီကုန်ဆုံးမည်" },
  "status.pending": { en: "Pending", my: "စောင့်ဆိုင်းနေသည်" },
  "status.expired": { en: "Expired", my: "သက်တမ်းကုန်ဆုံးပြီး" },
  "status.inactive": { en: "Inactive", my: "မလှုပ်ရှားပါ" },
  "status.revoked": { en: "Revoked", my: "ရုပ်သိမ်းပြီး" },
  "status.failed": { en: "Failed", my: "မအောင်မြင်ပါ" },
  "status.refunded": { en: "Refunded", my: "ငွေပြန်အမ်းပြီး" },
  "status.unlinked": { en: "Unlinked", my: "ချိတ်ဆက်မထားပါ" },
  "status.missing": { en: "Missing", my: "မတွေ့ရှိပါ" },
  "status.online": { en: "Online", my: "အွန်လိုင်း" },
  "status.unreachable": { en: "Unreachable", my: "ချိတ်ဆက်၍မရပါ" },
  "status.simulated": { en: "Simulated", my: "စမ်းသပ်တွက်ချက်ထားသည်" },
  "status.disabled": { en: "Disabled", my: "ပိတ်ထားသည်" },
  "status.processing": { en: "Processing", my: "လုပ်ဆောင်နေသည်" },
  "status.suspended": { en: "Suspended", my: "ရပ်ဆိုင်းထားသည်" },
  "status.unknown": { en: "Unknown", my: "မသိရှိပါ" },

  /* ------------------------------- Shared UI --------------------------- */
  "shared.cannotReachTitle.one": {
    en: "Cannot reach \"{name}\"",
    my: "\"{name}\" သို့ ချိတ်ဆက်၍မရပါ",
  },
  "shared.cannotReachTitle.other": {
    en: "Cannot reach {count} Outline servers",
    my: "Outline ဆာဗာ {count} ခုသို့ ချိတ်ဆက်၍မရပါ",
  },
  "shared.cannotReachBody": {
    en: "This is usually the Outline server's self-signed certificate. In this browser, open the server once, accept the certificate warning, then come back and press Retry.",
    my: "ဤပြဿနာသည် များသောအားဖြင့် Outline ဆာဗာ၏ self-signed လက်မှတ်ကြောင့် ဖြစ်တတ်သည်။ ဤဘရောက်ဇာတွင် ဆာဗာကို တစ်ကြိမ်ဖွင့်ပြီး လက်မှတ်သတိပေးချက်ကို လက်ခံကာ ပြန်လာပြီး Retry ကို နှိပ်ပါ။",
  },
  "shared.openToTrust": {
    en: "Open {name} to trust its certificate",
    my: "လက်မှတ်ကို ယုံကြည်ရန် {name} ကို ဖွင့်ပါ",
  },
  "shared.retryConnection": { en: "Retry connection", my: "ချိတ်ဆက်မှု ထပ်စမ်းရန်" },
  "shared.certificateNote": {
    en: "A 404 or JSON page after you accept the warning is fine — only the certificate warning matters. Every browser profile needs this once. If it still fails, the server may be offline or its management port blocked.",
    my: "သတိပေးချက်ကို လက်ခံပြီးနောက် 404 သို့မဟုတ် JSON စာမျက်နှာ ပေါ်လာခြင်းသည် ပြဿနာမရှိပါ — လက်မှတ်သတိပေးချက်သာ အရေးကြီးသည်။ ဘရောက်ဇာ profile တိုင်းတွင် တစ်ကြိမ် လုပ်ရန်လိုသည်။ အကယ်၍ မရသေးပါက ဆာဗာ offline ဖြစ်နေခြင်း သို့မဟုတ် ၎င်း၏ management port ပိတ်ထားခြင်း ဖြစ်နိုင်သည်။",
  },
  "shared.showConnectionDetails": { en: "Show connection details", my: "ချိတ်ဆက်မှုအသေးစိတ်ကို ပြရန်" },
  "shared.limitGB": { en: "{limit} GB limit", my: "ကန့်သတ်ချက် {limit} GB" },
  "shared.usedGBUnlimited": { en: "{used} GB used (unlimited)", my: "{used} GB အသုံးပြုပြီး (အကန့်အသတ်မရှိ)" },
  "shared.gbLeft": { en: "{remaining} GB left", my: "{remaining} GB ကျန်ရှိသည်" },

  /* ------------------------------ Errors ------------------------------- */
  "auth.error.sessionExpired": {
    en: "Please sign in again.",
    my: "ထပ်မံဝင်ရောက်ပေးပါ။",
  },
  "auth.error.firebaseUnreachable": {
    en: "Could not reach Firebase. Check your internet connection.",
    my: "Firebase သို့ ချိတ်ဆက်၍မရပါ။ အင်တာနက်ချိတ်ဆက်မှုကို စစ်ဆေးပါ။",
  },
  "auth.error.quotaExceeded": {
    en: "Today's free Firebase quota is used up. It resets daily.",
    my: "ယနေ့အတွက် Firebase အခမဲ့လက်ကျန်ပမာဏ ကုန်သွားပါပြီ။ နေ့စဉ်ပြန်လည်ရရှိပါမည်။",
  },
  "errors.firestoreSetupPrefix": {
    en: "Firestore needs a setup step:",
    my: "Firestore တွင် ပြင်ဆင်မှုတစ်ဆင့် လိုအပ်နေသည်:",
  },

  /* ------------------------------ Common forms -------------------------- */
  "common.gb": { en: "{value} GB", my: "{value} GB" },
  "common.saveChanges": { en: "Save Changes", my: "ပြောင်းလဲမှုများ သိမ်းရန်" },
  "common.failedLoad": { en: "Failed to load data", my: "ဒေတာကို ဖွင့်၍မရပါ" },
  "common.selectPlan": { en: "Select a plan", my: "အစီအစဉ်တစ်ခုရွေးပါ" },
  "common.selectServer": { en: "Select a server", my: "ဆာဗာတစ်ခုရွေးပါ" },
  "common.planOption": {
    en: "{name} ({days} days / {data})",
    my: "{name} ({days} ရက် / {data})",
  },
  "common.planOptionPrice": {
    en: "{name}: {price} MMK / {days} days / {data}",
    my: "{name}: {price} MMK / {days} ရက် / {data}",
  },

  /* ------------------------------ Customers ---------------------------- */
  "customers.title": { en: "Customer Management", my: "ဝယ်သူစီမံခန့်ခွဲမှု" },
  "customers.add": { en: "Add Customer", my: "ဝယ်သူထည့်ရန်" },
  "customers.col.id": { en: "ID", my: "ID" },
  "customers.col.name": { en: "Name", my: "အမည်" },
  "customers.col.phone": { en: "Phone", my: "ဖုန်း" },
  "customers.col.server": { en: "Server", my: "ဆာဗာ" },
  "customers.col.plan": { en: "Plan", my: "အစီအစဉ်" },
  "customers.col.expires": { en: "Expires", my: "ကုန်ဆုံးရက်" },
  "customers.col.data": { en: "Data", my: "ဒေတာ" },
  "customers.col.dataUsed": { en: "Data used", my: "အသုံးပြုဒေတာ" },
  "customers.col.usage": { en: "Usage", my: "အသုံးပြုမှု" },
  "customers.col.customer": { en: "Customer", my: "ဝယ်သူ" },
  "customers.col.status": { en: "Status", my: "အခြေအနေ" },
  "customers.col.action": { en: "Action", my: "လုပ်ဆောင်ချက်" },
  "customers.tableLabel": { en: "Customers table", my: "ဝယ်သူများ ဇယား" },
  "customers.searchPlaceholder": { en: "Search customers", my: "ဝယ်သူများကို ရှာဖွေရန်" },
  "customers.allStatuses": { en: "All statuses", my: "အခြေအနေအားလုံး" },
  "customers.allPlans": { en: "All plans", my: "အစီအစဉ်အားလုံး" },
  "customers.allServers": { en: "All servers", my: "ဆာဗာအားလုံး" },
  "customers.sortName": { en: "Name", my: "အမည်" },
  "customers.sortExpiry": { en: "Expiry date", my: "ကုန်ဆုံးရက်" },
  "customers.filtersActive": {
    en: "Filters, {count} active",
    my: "စစ်ထုတ်မှုများ၊ {count} ခု သက်ဝင်နေသည်",
  },
  "customers.clearFilters": { en: "Clear filters", my: "စစ်ထုတ်မှုများ ရှင်းလင်းရန်" },
  "customers.noResults": {
    en: "No customers match your search or filters.",
    my: "ရှာဖွေမှု သို့မဟုတ် စစ်ထုတ်မှုများနှင့် ကိုက်ညီသော ဝယ်သူမရှိပါ။",
  },
  "customers.showing": {
    en: "Showing {from}–{to} of {total} customers",
    my: "{total} ဦးအနက် {from}–{to} ဦးကို ပြသနေသည်",
  },
  "customers.expiresOn": { en: "Expires {date}", my: "ကုန်ဆုံးရက် {date}" },
  "customers.moreActions": { en: "More actions", my: "နောက်ထပ်လုပ်ဆောင်ချက်များ" },
  "customers.moreActionsNamed": {
    en: "More actions for {name}",
    my: "{name} အတွက် နောက်ထပ်လုပ်ဆောင်ချက်များ",
  },
  "customers.renew": { en: "Renew", my: "သက်တမ်းတိုးရန်" },
  "customers.edit": { en: "Edit customer", my: "ဝယ်သူ ပြင်ဆင်ရန်" },
  "customers.editNamed": { en: "Edit {name}", my: "ဝယ်သူ {name} ကို ပြင်ဆင်ရန်" },
  "customers.delete": { en: "Delete customer", my: "ဝယ်သူကို ဖျက်ရန်" },
  "customers.deleteNamed": { en: "Delete {name}", my: "ဝယ်သူ {name} ကို ဖျက်ရန်" },
  "customers.confirmDelete": {
    en: "Delete customer \"{name}\" and their subscription/payment history? This cannot be undone.",
    my: "ဝယ်သူ \"{name}\" နှင့် ၎င်း၏ စာရင်းသွင်းမှု/ငွေပေးချေမှု မှတ်တမ်းများကို ဖျက်မည်လား။ ဤလုပ်ဆောင်ချက်ကို ပြန်လည်ပြင်ဆင်၍မရပါ။",
  },
  "customers.deleted": {
    en: "Customer \"{name}\" deleted.",
    my: "ဝယ်သူ \"{name}\" ကို ဖျက်ပြီးပါပြီ။",
  },
  "customers.loadFailed": { en: "Failed to load customers", my: "ဝယ်သူများကို ဖွင့်၍မရပါ" },
  "customers.deleteFailed": { en: "Failed to delete customer", my: "ဝယ်သူကို ဖျက်၍မရပါ" },

  "customerModal.addTitle": { en: "Add Customer", my: "ဝယ်သူထည့်ရန်" },
  "customerModal.renewTitle": { en: "Renew: {name}", my: "သက်တမ်းတိုးရန်: {name}" },
  "customerModal.fullName": { en: "Full Name", my: "အမည်အပြည့်အစုံ" },
  "customerModal.phoneNumber": { en: "Phone Number", my: "ဖုန်းနံပါတ်" },
  "customerModal.server": { en: "Server", my: "ဆာဗာ" },
  "customerModal.plan": { en: "Plan", my: "အစီအစဉ်" },
  "customerModal.amount": { en: "Amount (MMK)", my: "ပမာဏ (MMK)" },
  "customerModal.method": { en: "Method", my: "ငွေပေးချေနည်း" },
  "customerModal.serverSimulated": { en: "{name} (simulated)", my: "{name} (စမ်းသပ်မုဒ်)" },
  "customerModal.serverUnreachable": { en: "{name}: unreachable", my: "{name}: ချိတ်ဆက်၍မရပါ" },
  "customerModal.serverRemaining": { en: "{name}: {gb} GB left", my: "{name}: {gb} GB ကျန်ရှိသည်" },
  "customerModal.pendingNote.new": {
    en: "The payment is saved as Pending. The access key is created when you confirm it in Payments.",
    my: "ငွေပေးချေမှုကို စောင့်ဆိုင်းနေသည် အဖြစ် သိမ်းဆည်းမည်။ Payments တွင် အတည်ပြုသောအခါ အသုံးပြုခွင့်ကီးကို ဖန်တီးမည်ဖြစ်သည်။",
  },
  "customerModal.pendingNote.renew": {
    en: "The payment is saved as Pending. The access key is extended when you confirm it in Payments.",
    my: "ငွေပေးချေမှုကို စောင့်ဆိုင်းနေသည် အဖြစ် သိမ်းဆည်းမည်။ Payments တွင် အတည်ပြုသောအခါ အသုံးပြုခွင့်ကီးကို သက်တမ်းတိုးမည်ဖြစ်သည်။",
  },
  "customerModal.saveRenewal": { en: "Save Renewal", my: "သက်တမ်းတိုးမှု သိမ်းရန်" },
  "customerModal.saveCustomer": { en: "Save Customer", my: "ဖောက်သည်ကို သိမ်းရန်" },
  "customerModal.renewalRecorded": {
    en: "Renewal for {name} recorded. Confirm the payment in Payments to extend the key.",
    my: "{name} အတွက် သက်တမ်းတိုးမှုကို မှတ်တမ်းတင်ပြီးပါပြီ။ ကီးသက်တမ်းတိုးရန် Payments တွင် ငွေပေးချေမှုကို အတည်ပြုပါ။",
  },
  "customerModal.created": {
    en: "{name} created. Confirm the payment in Payments to create the access key.",
    my: "{name} ကို ဖန်တီးပြီးပါပြီ။ အသုံးပြုခွင့်ကီးဖန်တီးရန် Payments တွင် ငွေပေးချေမှုကို အတည်ပြုပါ။",
  },
  "customerModal.renewFailed": { en: "Failed to create renewal", my: "သက်တမ်းတိုးမှု ဖန်တီး၍မရပါ" },
  "customerModal.createFailed": { en: "Failed to create customer", my: "ဖောက်သည်ကို ဖန်တီး၍မရပါ" },
  "customerModal.loadFailed": { en: "Failed to load plans and servers", my: "အစီအစဉ်များနှင့် ဆာဗာများကို ဖွင့်၍မရပါ" },

  "editCustomer.title": { en: "Edit Customer #{id}", my: "ဖောက်သည် #{id} ကို တည်းဖြတ်ရန်" },
  "editCustomer.updated": {
    en: "Customer \"{name}\" updated.",
    my: "ဝယ်သူ \"{name}\" ကို မွမ်းမံပြီးပါပြီ။",
  },
  "editCustomer.failed": { en: "Failed to update customer", my: "ဝယ်သူကို မွမ်းမံ၍မရပါ" },

  /* ---------------------------- Subscriptions -------------------------- */
  "subscriptions.title": { en: "Subscription Management", my: "စာရင်းသွင်းမှု စီမံခန့်ခွဲမှု" },
  "subscriptions.col.id": { en: "ID", my: "ID" },
  "subscriptions.col.customer": { en: "Customer", my: "ဖောက်သည်" },
  "subscriptions.col.plan": { en: "Plan", my: "အစီအစဉ်" },
  "subscriptions.col.start": { en: "Start", my: "စတင်ရက်" },
  "subscriptions.col.expiry": { en: "Expiry", my: "ကုန်ဆုံးရက်" },
  "subscriptions.col.period": { en: "Period", my: "ကာလ" },
  "subscriptions.col.status": { en: "Status", my: "အခြေအနေ" },
  "subscriptions.col.action": { en: "Action", my: "လုပ်ဆောင်ချက်" },
  "subscriptions.tableLabel": { en: "Subscriptions", my: "စာရင်းသွင်းမှုများ" },
  "subscriptions.searchPlaceholder": {
    en: "Search subscriptions",
    my: "စာရင်းသွင်းမှုများကို ရှာဖွေရန်",
  },
  "subscriptions.allStatuses": { en: "All statuses", my: "အခြေအနေအားလုံး" },
  "subscriptions.allPlans": { en: "All plans", my: "အစီအစဉ်အားလုံး" },
  "subscriptions.sortExpiryLatest": {
    en: "Expiry date (latest)",
    my: "ကုန်ဆုံးရက် (နောက်ဆုံးရက်မှ)",
  },
  "subscriptions.sortExpirySoonest": {
    en: "Expiry date (soonest)",
    my: "ကုန်ဆုံးရက် (အနီးဆုံးရက်မှ)",
  },
  "subscriptions.sortCustomer": { en: "Customer (A–Z)", my: "ဖောက်သည် (က–အ)" },
  "subscriptions.periodStart": { en: "Start: {date}", my: "စတင်ရက် - {date}" },
  "subscriptions.periodExpiry": { en: "Expiry: {date}", my: "ကုန်ဆုံးရက် - {date}" },
  "subscriptions.noResults": {
    en: "No subscriptions match your search or filters.",
    my: "ရှာဖွေမှု သို့မဟုတ် စစ်ထုတ်မှုနှင့် ကိုက်ညီသော စာရင်းသွင်းမှု မရှိပါ။",
  },
  "subscriptions.clearFilters": {
    en: "Clear search and filters",
    my: "ရှာဖွေမှုနှင့် စစ်ထုတ်မှုများ ရှင်းလင်းရန်",
  },
  "subscriptions.moreActionsNamed": {
    en: "More actions for subscription #{id}",
    my: "စာရင်းသွင်းမှု #{id} အတွက် နောက်ထပ်လုပ်ဆောင်ချက်များ",
  },
  "subscriptions.edit": { en: "Edit subscription", my: "စာရင်းသွင်းမှုကို တည်းဖြတ်ရန်" },
  "subscriptions.editNamed": { en: "Edit subscription #{id}", my: "စာရင်းသွင်းမှု #{id} ကို တည်းဖြတ်ရန်" },
  "subscriptions.delete": { en: "Delete subscription", my: "စာရင်းသွင်းမှုကို ဖျက်ရန်" },
  "subscriptions.deleteNamed": { en: "Delete subscription #{id}", my: "စာရင်းသွင်းမှု #{id} ကို ဖျက်ရန်" },
  "subscriptions.confirmDelete": {
    en: "Delete subscription #{id} for \"{customer}\"?",
    my: "ဖောက်သည် \"{customer}\" ၏ စာရင်းသွင်းမှု #{id} ကို ဖျက်မည်လား။",
  },
  "subscriptions.deleted": {
    en: "Subscription #{id} deleted.",
    my: "စာရင်းသွင်းမှု #{id} ကို ဖျက်ပြီးပါပြီ။",
  },
  "subscriptions.loadFailed": { en: "Failed to load subscriptions", my: "စာရင်းသွင်းမှုများကို ဖွင့်၍မရပါ" },
  "subscriptions.deleteFailed": { en: "Failed to delete subscription", my: "စာရင်းသွင်းမှုကို ဖျက်၍မရပါ" },
  "editSubscription.title": {
    en: "Edit Subscription #{id} ({customer})",
    my: "စာရင်းသွင်းမှု #{id} ({customer}) ကို တည်းဖြတ်ရန်",
  },
  "editSubscription.startDate": { en: "Start Date", my: "စတင်ရက်" },
  "editSubscription.expiryDate": { en: "Expiry Date", my: "ကုန်ဆုံးရက်" },
  "editSubscription.updated": {
    en: "Subscription #{id} updated.",
    my: "စာရင်းသွင်းမှု #{id} ကို မွမ်းမံပြီးပါပြီ။",
  },
  "editSubscription.updateFailed": {
    en: "Failed to update subscription",
    my: "စာရင်းသွင်းမှုကို မွမ်းမံ၍မရပါ",
  },
  "editSubscription.loadPlansFailed": { en: "Failed to load plans", my: "အစီအစဉ်များကို ဖွင့်၍မရပါ" },

  /* -------------------------------- Plans ------------------------------ */
  "plans.title": { en: "Subscription Plans", my: "စာရင်းသွင်းမှု အစီအစဉ်များ" },
  "plans.create": { en: "Create Plan", my: "အစီအစဉ်ဖန်တီးရန်" },
  "plans.edit": { en: "Edit plan", my: "အစီအစဉ်ကို တည်းဖြတ်ရန်" },
  "plans.editNamed": { en: "Edit {name}", my: "{name} ကို တည်းဖြတ်ရန်" },
  "plans.delete": { en: "Delete plan", my: "အစီအစဉ်ကို ဖျက်ရန်" },
  "plans.deleteNamed": { en: "Delete {name}", my: "{name} ကို ဖျက်ရန်" },
  "plans.confirmDelete": {
    en: "Delete plan \"{name}\"? This cannot be undone.",
    my: "အစီအစဉ် \"{name}\" ကို ဖျက်မည်လား။ ဤလုပ်ဆောင်ချက်ကို ပြန်လည်ပြင်ဆင်၍မရပါ။",
  },
  "plans.deleted": { en: "Plan \"{name}\" deleted.", my: "အစီအစဉ် \"{name}\" ကို ဖျက်ပြီးပါပြီ။" },
  "plans.loadFailed": { en: "Failed to load plans", my: "အစီအစဉ်များကို ဖွင့်၍မရပါ" },
  "plans.deleteFailed": { en: "Failed to delete plan", my: "အစီအစဉ်ကို ဖျက်၍မရပါ" },
  "plans.durationDays": { en: "Duration: {days} days", my: "သက်တမ်း: {days} ရက်" },
  "plans.dataLimitValue": { en: "Data Limit: {data}", my: "ဒေတာကန့်သတ်ချက်: {data}" },
  "planModal.editTitle": { en: "Edit Plan", my: "အစီအစဉ် တည်းဖြတ်ရန်" },
  "planModal.createTitle": { en: "Create Plan", my: "အစီအစဉ် ဖန်တီးရန်" },
  "planModal.name": { en: "Plan name", my: "အစီအစဉ်အမည်" },
  "planModal.price": { en: "Price (MMK)", my: "စျေးနှုန်း (MMK)" },
  "planModal.duration": { en: "Duration (days)", my: "သက်တမ်း (ရက်)" },
  "planModal.dataLimit": { en: "Data limit (GB)", my: "ဒေတာကန့်သတ်ချက် (GB)" },
  "planModal.dataLimitPlaceholder": { en: "0 = unlimited", my: "0 = အကန့်အသတ်မရှိ" },
  "planModal.dataLimitHelp": {
    en: "Leave empty or 0 for unlimited data.",
    my: "ဒေတာအကန့်အသတ်မရှိရန် ဗလာထားပါ သို့မဟုတ် 0 ထည့်ပါ။",
  },
  "planModal.update": { en: "Update Plan", my: "အစီအစဉ် မွမ်းမံရန်" },
  "planModal.save": { en: "Save Plan", my: "အစီအစဉ် သိမ်းရန်" },
  "planModal.updated": { en: "Plan \"{name}\" updated.", my: "အစီအစဉ် \"{name}\" ကို မွမ်းမံပြီးပါပြီ။" },
  "planModal.created": { en: "Plan \"{name}\" created.", my: "အစီအစဉ် \"{name}\" ကို ဖန်တီးပြီးပါပြီ။" },
  "planModal.saveFailed": { en: "Failed to save plan", my: "အစီအစဉ်ကို သိမ်း၍မရပါ" },

  /* ------------------------------ Payments ----------------------------- */
  "payments.title": { en: "Payment Management", my: "ငွေပေးချေမှု စီမံခန့်ခွဲမှု" },
  "payments.col.id": { en: "Payment ID", my: "ငွေပေးချေမှု ID" },
  "payments.col.customer": { en: "Customer", my: "ဖောက်သည်" },
  "payments.col.plan": { en: "Plan", my: "အစီအစဉ်" },
  "payments.col.planType": { en: "Plan / Type", my: "အစီအစဉ် / အမျိုးအစား" },
  "payments.col.type": { en: "Type", my: "အမျိုးအစား" },
  "payments.col.amount": { en: "Amount", my: "ပမာဏ" },
  "payments.col.method": { en: "Method", my: "ငွေပေးချေနည်း" },
  "payments.col.methodDate": { en: "Method / Date", my: "ငွေပေးချေနည်း / ရက်စွဲ" },
  "payments.col.date": { en: "Date", my: "ရက်စွဲ" },
  "payments.col.status": { en: "Status", my: "အခြေအနေ" },
  "payments.col.action": { en: "Action", my: "လုပ်ဆောင်ချက်" },
  "payments.tableLabel": { en: "Payments", my: "ငွေပေးချေမှုများ" },
  "payments.searchPlaceholder": { en: "Search payments", my: "ငွေပေးချေမှုများကို ရှာဖွေရန်" },
  "payments.allStatuses": { en: "All statuses", my: "အခြေအနေအားလုံး" },
  "payments.allMethods": { en: "All methods", my: "ငွေပေးချေနည်းအားလုံး" },
  "payments.allTypes": { en: "All types", my: "အမျိုးအစားအားလုံး" },
  "payments.sortIdDescending": {
    en: "Payment ID (descending)",
    my: "Payment ID (ကြီးစဉ်ငယ်လိုက်)",
  },
  "payments.sortDateLatest": { en: "Date (newest first)", my: "ရက်စွဲ (အသစ်ဆုံးမှ)" },
  "payments.sortAmountHighest": { en: "Amount (highest first)", my: "ပမာဏ (အများဆုံးမှ)" },
  "payments.moreActionsNamed": {
    en: "More actions for payment #{id}",
    my: "ငွေပေးချေမှု #{id} အတွက် နောက်ထပ်လုပ်ဆောင်ချက်များ",
  },
  "payments.noResults": {
    en: "No payments match your search or filters.",
    my: "ရှာဖွေမှု သို့မဟုတ် စစ်ထုတ်မှုနှင့် ကိုက်ညီသော ငွေပေးချေမှု မရှိပါ။",
  },
  "payments.clearFilters": {
    en: "Clear search and filters",
    my: "ရှာဖွေမှုနှင့် စစ်ထုတ်မှုများ ရှင်းလင်းရန်",
  },
  "payments.confirming": { en: "Confirming...", my: "အတည်ပြုနေသည်..." },
  "payments.confirm": { en: "Confirm", my: "အတည်ပြုရန်" },
  "payments.edit": { en: "Edit payment", my: "ငွေပေးချေမှုကို တည်းဖြတ်ရန်" },
  "payments.editNamed": { en: "Edit payment #{id}", my: "ငွေပေးချေမှု #{id} ကို တည်းဖြတ်ရန်" },
  "payments.delete": { en: "Delete payment", my: "ငွေပေးချေမှုကို ဖျက်ရန်" },
  "payments.deleteNamed": { en: "Delete payment #{id}", my: "ငွေပေးချေမှု #{id} ကို ဖျက်ရန်" },
  "payments.confirmDelete": {
    en: "Delete payment #{id} ({customer} · {amount} MMK)?",
    my: "ငွေပေးချေမှု #{id} ({customer} · {amount} MMK) ကို ဖျက်မည်လား။",
  },
  "payments.deleted": {
    en: "Payment #{id} deleted.",
    my: "ငွေပေးချေမှု #{id} ကို ဖျက်ပြီးပါပြီ။",
  },
  "payments.loadFailed": { en: "Failed to load payments", my: "ငွေပေးချေမှုများကို ဖွင့်၍မရပါ" },
  "payments.confirmFailed": { en: "Failed to confirm payment", my: "ငွေပေးချေမှုကို အတည်ပြု၍မရပါ" },
  "payments.deleteFailed": { en: "Failed to delete payment", my: "ငွေပေးချေမှုကို ဖျက်၍မရပါ" },
  "payments.method.cash": { en: "Cash", my: "ငွေသား" },
  "payments.method.bankTransfer": { en: "Bank Transfer", my: "ဘဏ်ငွေလွှဲ" },
  "payments.method.kbzPay": { en: "KBZPay", my: "KBZPay" },
  "payments.method.wavePay": { en: "WavePay", my: "WavePay" },
  "payments.method.other": { en: "Other", my: "အခြား" },

  /* ----------------------------- Key delivery -------------------------- */
  "keyDelivery.renewalConfirmed": { en: "Renewal confirmed", my: "သက်တမ်းတိုးမှု အတည်ပြုပြီး" },
  "keyDelivery.paymentConfirmed": {
    en: "Payment confirmed: access key created",
    my: "ငွေပေးချေမှု အတည်ပြုပြီး: အသုံးပြုခွင့်ကီး ဖန်တီးပြီးပါပြီ",
  },
  "keyDelivery.customer": { en: "Customer", my: "ဖောက်သည်" },
  "keyDelivery.server": { en: "Server", my: "ဆာဗာ" },
  "keyDelivery.activeUntil": { en: "Active until", my: "သက်တမ်းတိုးသက်ဝင်မည့်ရက်" },
  "keyDelivery.simulatedWarning": {
    en: "Outline is not connected, so this is a simulated link and will not work.",
    my: "Outline ချိတ်ဆက်ထားခြင်းမရှိသောကြောင့် ဤသည်မှာ စမ်းသပ်လင့်ခ်ဖြစ်ပြီး အလုပ်မလုပ်ပါ။",
  },
  "keyDelivery.accessLink": {
    en: "Access link to send to the customer",
    my: "ဖောက်သည်ထံ ပေးပို့ရမည့် အသုံးပြုခွင့်လင့်ခ်",
  },
  "keyDelivery.copyFailed": {
    en: "Could not copy automatically. Click the box and press Ctrl+C.",
    my: "အလိုအလျောက် ကူးယူ၍မရပါ။ အကွက်ကို နှိပ်ပြီး Ctrl+C ကို နှိပ်ပါ။",
  },
  "keyDelivery.help.new": {
    en: "The customer pastes this link into the Outline app (Add server) to connect. You can copy it again later from the Access Keys page.",
    my: "ချိတ်ဆက်ရန် ဖောက်သည်သည် ဤလင့်ခ်ကို Outline app (Add server) ထဲသို့ ကူးထည့်ရမည်။ နောက်ပိုင်းတွင် Access Keys စာမျက်နှာမှ ထပ်မံကူးယူနိုင်ပါသည်။",
  },
  "keyDelivery.help.renewal": {
    en: "The customer pastes this link into the Outline app (Add server) to connect. This is the same link they already use, so only resend it if they lost it. You can copy it again later from the Access Keys page.",
    my: "ချိတ်ဆက်ရန် ဖောက်သည်သည် ဤလင့်ခ်ကို Outline app (Add server) ထဲသို့ ကူးထည့်ရမည်။ ဤသည်မှာ သူတို့ အသုံးပြုနေပြီးသား လင့်ခ်ဖြစ်၍ ပျောက်သွားမှသာ ပြန်ပို့ပါ။ နောက်ပိုင်းတွင် Access Keys စာမျက်နှာမှ ထပ်မံကူးယူနိုင်ပါသည်။",
  },
  "keyDelivery.noAccessLink": {
    en: "No access link is stored for this key. Open it in Outline Manager instead.",
    my: "ဤကီးအတွက် အသုံးပြုခွင့်လင့်ခ် သိမ်းဆည်းထားခြင်းမရှိပါ။ အစား Outline Manager တွင် ဖွင့်ပါ။",
  },
  "keyDelivery.publicUsageLink": { en: "Public usage link", my: "အများပြည်သူ အသုံးပြုမှုလင့်ခ်" },
  "keyDelivery.usageLinkHelp": {
    en: "This link shows usage and connected devices without an account or password.",
    my: "ဤလင့်ခ်သည် အကောင့် သို့မဟုတ် စကားဝှက်မလိုဘဲ အသုံးပြုမှုနှင့် ချိတ်ဆက်ထားသော စက်ပစ္စည်းများကို ပြသသည်။",
  },

  /* ----------------------------- Access keys --------------------------- */
  "accessKeys.title": { en: "Outline Access Keys", my: "Outline အသုံးပြုခွင့်ကီးများ" },
  "accessKeys.col.id": { en: "ID", my: "ID" },
  "accessKeys.col.customer": { en: "Customer", my: "ဖောက်သည်" },
  "accessKeys.col.server": { en: "Server", my: "ဆာဗာ" },
  "accessKeys.col.outlineKeyId": { en: "Outline Key ID", my: "Outline Key ID" },
  "accessKeys.col.data": { en: "Data", my: "ဒေတာ" },
  "accessKeys.col.accessLink": { en: "Access Link", my: "အသုံးပြုခွင့်လင့်ခ်" },
  "accessKeys.col.usageLink": { en: "Usage Link", my: "အသုံးပြုမှုလင့်ခ်" },
  "accessKeys.col.status": { en: "Status", my: "အခြေအနေ" },
  "accessKeys.col.action": { en: "Action", my: "လုပ်ဆောင်ချက်" },
  "accessKeys.col.links": { en: "Links", my: "လင့်ခ်များ" },
  "accessKeys.allStatuses": { en: "All statuses", my: "အခြေအနေအားလုံး" },
  "accessKeys.allServers": { en: "All servers", my: "ဆာဗာအားလုံး" },
  "accessKeys.searchLabel": { en: "Search access keys", my: "အသုံးပြုခွင့်ကီးများကို ရှာရန်" },
  "accessKeys.searchPlaceholder": {
    en: "Search ID, customer, server, or key details...",
    my: "ID၊ ဖောက်သည်၊ ဆာဗာ သို့မဟုတ် ကီးအသေးစိတ်ကို ရှာရန်...",
  },
  "accessKeys.sortLabel": { en: "Sort access keys", my: "အသုံးပြုခွင့်ကီးများကို စီရန်" },
  "accessKeys.sort.idDescending": { en: "ID (high to low)", my: "ID (အများမှ အနည်း)" },
  "accessKeys.sort.customer": { en: "Customer (A–Z)", my: "ဖောက်သည် (A–Z)" },
  "accessKeys.sort.usageHighest": { en: "Usage (highest first)", my: "အသုံးပြုမှု (အများဆုံးမှ)" },
  "accessKeys.noResults": { en: "No access keys match these criteria.", my: "ကိုက်ညီသော အသုံးပြုခွင့်ကီး မရှိပါ။" },
  "accessKeys.moreActionsNamed": { en: "More actions for key #{id}", my: "ကီး #{id} အတွက် နောက်ထပ်လုပ်ဆောင်ချက်များ" },
  "accessKeys.copyAccessLink": { en: "Copy access link", my: "အသုံးပြုခွင့်လင့်ခ်ကို ကူးယူရန်" },
  "accessKeys.copyUsageLink": { en: "Copy usage link", my: "အသုံးပြုမှုလင့်ခ်ကို ကူးယူရန်" },
  "accessKeys.copyAccessLinkNamed": { en: "Copy access link for key #{id}", my: "ကီး #{id} ၏ အသုံးပြုခွင့်လင့်ခ်ကို ကူးယူရန်" },
  "accessKeys.copyUsageLinkNamed": { en: "Copy usage link for key #{id}", my: "ကီး #{id} ၏ အသုံးပြုမှုလင့်ခ်ကို ကူးယူရန်" },
  "accessKeys.accessShort": { en: "Access", my: "ဝင်ရောက်ရန်" },
  "accessKeys.usageShort": { en: "Usage", my: "အသုံးပြုမှု" },
  "accessKeys.keyIdDetails": { en: "Key ID #{id}", my: "ကီး ID #{id}" },
  "accessKeys.serverDetails": { en: "Server: {server}", my: "ဆာဗာ: {server}" },
  "accessKeys.outlineKeyDetails": { en: "Outline Key ID: {id}", my: "Outline Key ID: {id}" },
  "accessKeys.copyLink": { en: "Copy link", my: "လင့်ခ်ကူးယူရန်" },
  "accessKeys.copied": { en: "Copied!", my: "ကူးယူပြီး!" },
  "accessKeys.creating": { en: "Creating...", my: "ဖန်တီးနေသည်..." },
  "accessKeys.revoke": { en: "Revoke", my: "ရုပ်သိမ်းရန်" },
  "accessKeys.edit": { en: "Edit key", my: "ကီးကို တည်းဖြတ်ရန်" },
  "accessKeys.editNamed": { en: "Edit key #{id}", my: "ကီး #{id} ကို တည်းဖြတ်ရန်" },
  "accessKeys.delete": { en: "Delete key", my: "ကီးကို ဖျက်ရန်" },
  "accessKeys.deleteNamed": { en: "Delete key #{id}", my: "ကီး #{id} ကို ဖျက်ရန်" },
  "accessKeys.confirmDelete": {
    en: "Delete access key #{id} ({customer})? If active, it will also be removed from the Outline server.",
    my: "အသုံးပြုခွင့်ကီး #{id} ({customer}) ကို ဖျက်မည်လား။ ၎င်းသည် အသက်ဝင်နေပါက Outline ဆာဗာမှလည်း ဖယ်ရှားမည်ဖြစ်သည်။",
  },
  "accessKeys.revoked": {
    en: "Access key #{id} revoked.",
    my: "အသုံးပြုခွင့်ကီး #{id} ကို ရုပ်သိမ်းပြီးပါပြီ။",
  },
  "accessKeys.deleted": {
    en: "Access key #{id} deleted.",
    my: "အသုံးပြုခွင့်ကီး #{id} ကို ဖျက်ပြီးပါပြီ။",
  },
  "accessKeys.loadFailed": {
    en: "Failed to load access keys",
    my: "အသုံးပြုခွင့်ကီးများကို ဖွင့်၍မရပါ",
  },
  "accessKeys.createUsageFailed": {
    en: "Failed to create usage link",
    my: "အသုံးပြုမှုလင့်ခ် ဖန်တီး၍မရပါ",
  },
  "accessKeys.revokeFailed": { en: "Failed to revoke key", my: "ကီးကို ရုပ်သိမ်း၍မရပါ" },
  "accessKeys.deleteFailed": { en: "Failed to delete key", my: "ကီးကို ဖျက်၍မရပါ" },
  "editKey.title": {
    en: "Edit Key #{id} (Outline #{outlineId})",
    my: "ကီး #{id} (Outline #{outlineId}) ကို တည်းဖြတ်ရန်",
  },
  "editKey.keyName": { en: "Key Name (in Outline)", my: "ကီးအမည် (Outline တွင်)" },
  "editKey.dataLimit": { en: "Data Limit (GB)", my: "ဒေတာကန့်သတ်ချက် (GB)" },
  "editKey.dataLimitHelp": {
    en: "Set to 0 for unlimited data. Updates the live limit on the Outline server.",
    my: "ဒေတာအကန့်အသတ်မရှိရန် 0 သတ်မှတ်ပါ။ Outline ဆာဗာရှိ လက်ရှိကန့်သတ်ချက်ကို မွမ်းမံသည်။",
  },
  "editKey.updating": { en: "Updating...", my: "မွမ်းမံနေသည်..." },
  "editKey.updated": {
    en: "Access key #{id} updated on Outline server.",
    my: "အသုံးပြုခွင့်ကီး #{id} ကို Outline ဆာဗာတွင် မွမ်းမံပြီးပါပြီ။",
  },
  "editKey.updateFailed": {
    en: "Failed to update access key",
    my: "အသုံးပြုခွင့်ကီးကို မွမ်းမံ၍မရပါ",
  },

  /* ----------------------------- Edit payment -------------------------- */
  "editPayment.title": {
    en: "Edit Payment #{id} ({customer})",
    my: "ငွေပေးချေမှု #{id} ({customer}) ကို တည်းဖြတ်ရန်",
  },
  "editPayment.keepCurrent": { en: "Keep current / none", my: "လက်ရှိအတိုင်း / မရှိ" },
  "editPayment.planOption": { en: "{name} ({price} MMK)", my: "{name} ({price} MMK)" },
  "editPayment.type": { en: "Type", my: "အမျိုးအစား" },
  "editPayment.typeNew": { en: "New", my: "အသစ်" },
  "editPayment.typeRenewal": { en: "Renewal", my: "သက်တမ်းတိုး" },
  "editPayment.updated": {
    en: "Payment #{id} updated.",
    my: "ငွေပေးချေမှု #{id} ကို မွမ်းမံပြီးပါပြီ။",
  },
  "editPayment.updateFailed": {
    en: "Failed to update payment",
    my: "ငွေပေးချေမှုကို မွမ်းမံ၍မရပါ",
  },

  /* ------------------------------ Server modal ------------------------- */
  "serverModal.addTitle": { en: "Add Outline Server", my: "Outline ဆာဗာထည့်ရန်" },
  "serverModal.editTitle": { en: "Edit Server", my: "ဆာဗာတည်းဖြတ်ရန်" },
  "serverModal.name": { en: "Server name", my: "ဆာဗာအမည်" },
  "serverModal.namePlaceholder": { en: "Outline Server Singapore", my: "Outline Server Singapore" },
  "serverModal.apiUrl": { en: "Management API URL", my: "Management API URL" },
  "serverModal.apiUrlPlaceholder.add": { en: "https://IP:PORT/SECRET", my: "https://IP:PORT/SECRET" },
  "serverModal.apiUrlPlaceholder.edit": {
    en: "Leave blank to keep the saved URL",
    my: "သိမ်းဆည်းထားသော URL ကို ထိန်းထားရန် ဗလာထားပါ",
  },
  "serverModal.apiUrlHelp": {
    en: "Secret. It is saved in your private Firestore database, which only the admins in firestore.rules can read. It is never shown again here.",
    my: "လျှို့ဝှက်ချက်ဖြစ်သည်။ သင့်ကိုယ်ပိုင် Firestore ဒေတာဘေ့စ်တွင် သိမ်းဆည်းထားပြီး firestore.rules ရှိ စီမံခန့်ခွဲသူများသာ ဖတ်ရှုနိုင်သည်။ ဤနေရာတွင် နောက်ထပ်မပြပါ။",
  },
  "serverModal.trustHint": {
    en: "First time on this browser? Outline uses a self-signed certificate, so open the server once and accept the browser warning. Then press Save.",
    my: "ဤဘရောက်ဇာတွင် ပထမဆုံးအကြိမ်လား။ Outline သည် self-signed လက်မှတ်ကို အသုံးပြုသောကြောင့် ဆာဗာကို တစ်ကြိမ်ဖွင့်ပြီး ဘရောက်ဇာသတိပေးချက်ကို လက်ခံပါ။ ထို့နောက် Save ကို နှိပ်ပါ။",
  },
  "serverModal.openTrust": {
    en: "Open server to trust its certificate",
    my: "လက်မှတ်ကို ယုံကြည်ရန် ဆာဗာကို ဖွင့်ပါ",
  },
  "serverModal.openSavedTrust": {
    en: "Open saved server to trust its certificate",
    my: "သိမ်းဆည်းထားသော ဆာဗာကို လက်မှတ်ယုံကြည်ရန် ဖွင့်ပါ",
  },
  "serverModal.purchasedData": { en: "Purchased data (GB)", my: "ဝယ်ယူထားသော ဒေတာ (GB)" },
  "serverModal.purchasedPlaceholder": { en: "e.g. 1000", my: "ဥပမာ 1000" },
  "serverModal.resetDay": { en: "Resets on day", my: "ပြန်လည်စတင်သည့်ရက်" },
  "serverModal.resetPlaceholder": { en: "1 to 31", my: "1 မှ 31" },
  "serverModal.note.add": {
    en: "The dashboard connects to the server first and only saves it if the connection works.",
    my: "ဒက်ရှ်ဘုတ်သည် ဆာဗာနှင့် ဦးစွာချိတ်ဆက်ပြီး ချိတ်ဆက်မှုအဆင်ပြေမှသာ သိမ်းဆည်းသည်။",
  },
  "serverModal.note.edit": {
    en: "If you fill in the URL, the dashboard connects with it first and saves it only if it works.",
    my: "URL ကို ဖြည့်ပါက ဒက်ရှ်ဘုတ်သည် ၎င်းဖြင့် ဦးစွာချိတ်ဆက်ပြီး အလုပ်လုပ်မှသာ သိမ်းဆည်းသည်။",
  },
  "serverModal.connecting": { en: "Connecting...", my: "ချိတ်ဆက်နေသည်..." },
  "serverModal.add": { en: "Add Server", my: "ဆာဗာထည့်ရန်" },
  "serverModal.added": { en: "Server \"{name}\" added.", my: "ဆာဗာ \"{name}\" ကို ထည့်ပြီးပါပြီ။" },
  "serverModal.updated": { en: "Server updated.", my: "ဆာဗာကို မွမ်းမံပြီးပါပြီ။" },
  "serverModal.saveFailed": { en: "Failed to save server", my: "ဆာဗာကို သိမ်း၍မရပါ" },

  /* ------------------------------ Monitoring --------------------------- */
  "monitoring.serversOnline": { en: "Servers Online", my: "အွန်လိုင်းဆာဗာများ" },
  "monitoring.activeKeys": { en: "Active Keys", my: "အသက်ဝင်ကီးများ" },
  "monitoring.dataUsed": { en: "Data Used", my: "အသုံးပြုပြီးဒေတာ" },
  "monitoring.dataRemaining": { en: "Data Remaining", my: "ကျန်ရှိဒေတာ" },
  "monitoring.vpnService": { en: "VPN Service", my: "VPN ဝန်ဆောင်မှု" },
  "monitoring.lastChecked": { en: "Last Checked", my: "နောက်ဆုံးစစ်ဆေးချိန်" },
  "monitoring.outlineServerData": { en: "Outline Server Data", my: "Outline ဆာဗာဒေတာ" },
  "monitoring.noServers": { en: "No servers yet.", my: "ဆာဗာများ မရှိသေးပါ။" },
  "monitoring.demoServer": {
    en: "Demo server (simulated keys)",
    my: "ဒီမိုဆာဗာ (စမ်းသပ်ကီးများ)",
  },
  "monitoring.trustCertificate": { en: "Trust certificate", my: "လက်မှတ်ကို ယုံကြည်ပါ" },
  "monitoring.trustTitle": {
    en: "Open the server once in this browser and accept its self-signed certificate",
    my: "ဤဘရောက်ဇာတွင် ဆာဗာကို တစ်ကြိမ်ဖွင့်ပြီး ၎င်း၏ self-signed လက်မှတ်ကို လက်ခံပါ",
  },
  "monitoring.totalData": { en: "Total data (purchased)", my: "စုစုပေါင်းဒေတာ (ဝယ်ယူထားသည်)" },
  "monitoring.notSet": { en: "Not set", my: "မသတ်မှတ်ရသေးပါ" },
  "monitoring.used": { en: "Used", my: "အသုံးပြုပြီး" },
  "monitoring.remaining": { en: "Remaining", my: "ကျန်ရှိ" },
  "monitoring.dataUsedPercent": {
    en: "{pct}% of purchased data used",
    my: "ဝယ်ယူထားသောဒေတာ၏ {pct}% အသုံးပြုပြီး",
  },
  "monitoring.serverStarted": { en: "Server started", my: "ဆာဗာစတင်ချိန်" },
  "monitoring.currentCycleStarted": { en: "Current cycle started", my: "လက်ရှိသံသရာစတင်ချိန်" },
  "monitoring.dataResetsOn": { en: "Data resets on", my: "ဒေတာပြန်လည်စတင်သည့်ရက်" },
  "monitoring.dayN": { en: "Day {day}", my: "ရက် {day}" },
  "monitoring.nextReset.one": {
    en: "Next: {date} (in 1 day)",
    my: "နောက်တစ်ကြိမ်: {date} (1 ရက်အတွင်း)",
  },
  "monitoring.nextReset.other": {
    en: "Next: {date} (in {days} days)",
    my: "နောက်တစ်ကြိမ်: {date} ({days} ရက်အတွင်း)",
  },
  "monitoring.activeKeysStat": { en: "Active keys", my: "အသက်ဝင်ကီးများ" },
  "monitoring.missingConfigNote": {
    en: "Purchased data and reset day are not set. Add them in Settings, Edit, because Outline does not know what your hosting plan includes.",
    my: "ဝယ်ယူထားသောဒေတာနှင့် ပြန်လည်စတင်သည့်ရက်ကို မသတ်မှတ်ရသေးပါ။ Settings တွင် Edit ကို နှိပ်၍ ထည့်ပါ၊ အကြောင်းမှာ Outline သည် သင့် hosting အစီအစဉ်တွင် ပါဝင်သည်ကို မသိသောကြောင့်ဖြစ်သည်။",
  },
  "monitoring.usageNote": {
    en: "\"Used\" is the traffic Outline reports for all keys on the server. Outline reports it over a rolling window (about the last 30 days), so it can differ from your host's billing cycle.",
    my: "\"Used\" သည် Outline ဆာဗာရှိ ကီးအားလုံးအတွက် Outline မှ သတင်းပို့သော အသွားအလာပမာဏဖြစ်သည်။ Outline သည် ၎င်းကို လှိမ့်ကာလတစ်ခု (နောက်ဆုံး 30 ရက်ခန့်) အတွင်း သတင်းပို့သောကြောင့် သင့် host ၏ ငွေတောင်းခံမှုသံသရာနှင့် ကွာခြားနိုင်သည်။",
  },
  "monitoring.keysOnServers": { en: "Keys on the Outline servers", my: "Outline ဆာဗာများရှိ ကီးများ" },
  "monitoring.keysSummary.one": {
    en: "{keys} key · {unlinked} not linked to a customer",
    my: "ကီး {keys} ခု · ဖောက်သည်နှင့် မချိတ်ဆက်ထားသော {unlinked} ခု",
  },
  "monitoring.keysSummary.other": {
    en: "{keys} keys · {unlinked} not linked to a customer",
    my: "ကီး {keys} ခု · ဖောက်သည်နှင့် မချိတ်ဆက်ထားသော {unlinked} ခု",
  },
  "monitoring.col.user": { en: "User", my: "အသုံးပြုသူ" },
  "monitoring.col.server": { en: "Server", my: "ဆာဗာ" },
  "monitoring.col.keyId": { en: "Key ID", my: "ကီး ID" },
  "monitoring.col.devices": { en: "Devices", my: "စက်ပစ္စည်းများ" },
  "monitoring.col.data": { en: "Data (used / limit)", my: "ဒေတာ (အသုံးပြုပြီး / ကန့်သတ်ချက်)" },
  "monitoring.col.lastSeen": { en: "Last seen", my: "နောက်ဆုံးတွေ့ရှိချိန်" },
  "monitoring.col.startDate": { en: "Start date", my: "စတင်ရက်" },
  "monitoring.col.expiryDate": { en: "Expiry date", my: "ကုန်ဆုံးရက်" },
  "monitoring.col.status": { en: "Status", my: "အခြေအနေ" },
  "monitoring.emptyKeys": {
    en: "No keys found on the Outline servers",
    my: "Outline ဆာဗာများတွင် ကီးများ မတွေ့ပါ",
  },
  "monitoring.noName": { en: "(no name)", my: "(အမည်မရှိ)" },
  "monitoring.createdInOutline": {
    en: "Created in Outline Manager",
    my: "Outline Manager တွင် ဖန်တီးထားသည်",
  },
  "monitoring.noDeviceInfo": {
    en: "Outline did not report device info",
    my: "Outline မှ စက်ပစ္စည်းအချက်အလက် မပေးပို့ပါ",
  },
  "monitoring.devicesTitle": {
    en: "Estimated most devices connected at once in the last 30 days",
    my: "နောက်ဆုံး 30 ရက်အတွင်း တစ်ချိန်တည်းချိတ်ဆက်ခဲ့သော စက်ပစ္စည်းအများဆုံးခန့်မှန်းချက်",
  },
  "monitoring.devicesTitlePeak": {
    en: "Estimated most devices connected at once in the last 30 days (peak on {date})",
    my: "နောက်ဆုံး 30 ရက်အတွင်း တစ်ချိန်တည်းချိတ်ဆက်ခဲ့သော စက်ပစ္စည်းအများဆုံးခန့်မှန်းချက် ({date} တွင် အများဆုံး)",
  },
  "monitoring.noTraffic": { en: "No traffic in 30 days", my: "ရက် 30 အတွင်း လှုပ်ရှားမှုမရှိပါ" },
  "monitoring.devicesNote": {
    en: "\"Devices\" is Outline's estimate of the most devices connected to the key at the same time in the last 30 days. It counts devices but cannot say which devices they are, and it comes from an experimental Outline feature that needs a recent server version. Start and expiry dates are only known for keys the dashboard created.",
    my: "\"Devices\" သည် နောက်ဆုံး 30 ရက်အတွင်း ကီးတစ်ခုသို့ တစ်ချိန်တည်းချိတ်ဆက်ခဲ့သော စက်ပစ္စည်းအများဆုံးအရေအတွက်အတွက် Outline ၏ ခန့်မှန်းချက်ဖြစ်သည်။ ၎င်းသည် စက်အရေအတွက်ကိုသာ ရေတွက်ပြီး မည်သည့်စက်ဖြစ်သည်ကို မဖော်ပြနိုင်သလို မကြာသေးမီက ဆာဗာဗားရှင်း လိုအပ်သည့် စမ်းသပ်လုပ်ဆောင်ချက်တစ်ခုမှ ရရှိသည်။ စတင်ရက်နှင့် ကုန်ဆုံးရက်များကို ဒက်ရှ်ဘုတ်က ဖန်တီးထားသော ကီးများအတွက်သာ သိရသည်။",
  },
  "monitoring.loadFailed": {
    en: "Failed to load monitoring data",
    my: "စောင့်ကြည့်စစ်ဆေးမှုဒေတာကို ဖွင့်၍မရပါ",
  },

  /* ------------------------------- Settings ---------------------------- */
  "settings.systemSettings": { en: "System Settings", my: "စနစ်ဆက်တင်များ" },
  "settings.outlineServers": { en: "Outline Servers", my: "Outline ဆာဗာများ" },
  "settings.connected": {
    en: "At least one Outline server is connected.",
    my: "Outline ဆာဗာ အနည်းဆုံးတစ်ခု ချိတ်ဆက်ထားသည်။",
  },
  "settings.notConnected": {
    en: "No Outline server connected: keys are simulated and will not work.",
    my: "Outline ဆာဗာ မချိတ်ဆက်ထားပါ — ကီးများသည် စမ်းသပ်ရန်သာဖြစ်ပြီး အလုပ်မလုပ်ပါ။",
  },
  "settings.addServer": { en: "Add Server", my: "ဆာဗာထည့်ရန်" },
  "settings.col.name": { en: "Name", my: "အမည်" },
  "settings.col.host": { en: "Host", my: "Host" },
  "settings.col.status": { en: "Status", my: "အခြေအနေ" },
  "settings.col.activeKeys": { en: "Active keys", my: "အသက်ဝင်ကီးများ" },
  "settings.col.data": {
    en: "Data (used / purchased)",
    my: "ဒေတာ (အသုံးပြုပြီး / ဝယ်ယူထားသည်)",
  },
  "settings.col.resetsOn": { en: "Resets on", my: "ပြန်လည်စတင်သည့်ရက်" },
  "settings.col.action": { en: "Action", my: "လုပ်ဆောင်ချက်" },
  "settings.noServers": { en: "No servers yet", my: "ဆာဗာများ မရှိသေးပါ" },
  "settings.demo": { en: "demo", my: "ဒီမို" },
  "settings.usedGB": { en: "{used} GB used", my: "{used} GB အသုံးပြုပြီး" },
  "settings.trustCert": { en: "Trust cert", my: "လက်မှတ်ယုံကြည်ပါ" },
  "settings.disable": { en: "Disable", my: "ပိတ်ရန်" },
  "settings.enable": { en: "Enable", my: "ဖွင့်ရန်" },
  "settings.serversNote": {
    en: "\"Used\" is what the Outline server reports for all its keys. \"Purchased\" and \"Resets on\" are what you enter from your hosting plan, because Outline does not know them.",
    my: "\"Used\" သည် Outline ဆာဗာမှ ၎င်း၏ကီးအားလုံးအတွက် သတင်းပို့သောပမာဏဖြစ်သည်။ \"Purchased\" နှင့် \"Resets on\" သည် သင့် hosting အစီအစဉ်မှ ထည့်သွင်းရမည့်အရာများဖြစ်ပြီး Outline မှ ၎င်းတို့ကို မသိပါ။",
  },
  "settings.adminAccount": { en: "Administrator Account", my: "စီမံခန့်ခွဲသူအကောင့်" },
  "settings.adminFallback": { en: "Admin", my: "စီမံခန့်ခွဲသူ" },
  "settings.firebaseAuthentication": {
    en: "Firebase Authentication",
    my: "Firebase Authentication",
  },
  "settings.disabledNotice": {
    en: "\"{name}\" disabled. It is hidden from the new-customer form; existing customers keep working.",
    my: "\"{name}\" ကို ပိတ်ထားပြီး။ ဖောက်သည်အသစ်ဖောင်တွင် ဖျောက်ထားမည်ဖြစ်ပြီး လက်ရှိဖောက်သည်များ ဆက်လက်အသုံးပြုနိုင်မည်။",
  },
  "settings.enabledNotice": { en: "\"{name}\" enabled.", my: "\"{name}\" ကို ဖွင့်ပြီးပါပြီ။" },
  "settings.loadFailed": { en: "Failed to load settings", my: "ဆက်တင်များကို ဖွင့်၍မရပါ" },
  "settings.updateFailed": { en: "Failed to update server", my: "ဆာဗာကို မွမ်းမံ၍မရပါ" },

  /* ------------------------------ Dashboard ---------------------------- */
  "dashboard.welcomeBack": { en: "Welcome back, {name}", my: "ပြန်လည်ကြိုဆိုပါသည်၊ {name}" },
  "dashboard.showingMetrics": {
    en: "Showing business metrics for {range}",
    my: "{range} အတွက် လုပ်ငန်းတိုင်းတာချက်များကို ပြသနေသည်",
  },
  "dashboard.preset.label": { en: "Date filter preset", my: "ရက်စွဲစစ်ထုတ်မှု အစပုံစံ" },
  "dashboard.preset.all": { en: "All Time", my: "အချိန်အားလုံး" },
  "dashboard.preset.date": { en: "By Date", my: "ရက်စွဲအလိုက်" },
  "dashboard.preset.range": { en: "By Date Range", my: "ရက်စွဲအပိုင်းအခြားအလိုက်" },
  "dashboard.preset.thisMonth": { en: "This Month", my: "ဤလ" },
  "dashboard.preset.lastMonth": { en: "Last Month", my: "ယခင်လ" },
  "dashboard.preset.q1": { en: "First Quarter (Q1)", my: "ပထမသုံးလပတ် (Q1)" },
  "dashboard.preset.q2": { en: "Second Quarter (Q2)", my: "ဒုတိယသုံးလပတ် (Q2)" },
  "dashboard.preset.q3": { en: "Third Quarter (Q3)", my: "တတိယသုံးလပတ် (Q3)" },
  "dashboard.preset.q4": { en: "Fourth Quarter (Q4)", my: "စတုတ္ထသုံးလပတ် (Q4)" },
  "dashboard.preset.thisYear": { en: "This Year", my: "ဤနှစ်" },
  "dashboard.preset.lastYear": { en: "Last Year", my: "ယခင်နှစ်" },
  "dashboard.quarterYear": { en: "Quarter year", my: "သုံးလပတ်၏ နှစ်" },
  "dashboard.selectDate": { en: "Select date", my: "ရက်စွဲရွေးပါ" },
  "dashboard.startDate": { en: "Start date", my: "စတင်ရက်" },
  "dashboard.endDate": { en: "End date", my: "ကုန်ဆုံးရက်" },
  "dashboard.rangeTo": { en: "to", my: "အထိ" },
  "dashboard.confirmedRevenue": { en: "Confirmed Revenue", my: "အတည်ပြုပြီး ဝင်ငွေ" },
  "dashboard.confirmedPayments.one": {
    en: "1 confirmed payment in period",
    my: "ကာလအတွင်း အတည်ပြုပြီး ငွေပေးချေမှု 1 ခု",
  },
  "dashboard.confirmedPayments.other": {
    en: "{count} confirmed payments in period",
    my: "ကာလအတွင်း အတည်ပြုပြီး ငွေပေးချေမှု {count} ခု",
  },
  "dashboard.pendingPayments": { en: "Pending Payments", my: "စောင့်ဆိုင်းနေသော ငွေပေးချေမှုများ" },
  "dashboard.awaitingConfirmation": {
    en: "{count} awaiting confirmation",
    my: "{count} ခု အတည်ပြုရန် စောင့်ဆိုင်းနေသည်",
  },
  "dashboard.newCustomers": { en: "New Customers", my: "ဖောက်သည်အသစ်များ" },
  "dashboard.totalActiveCustomers": {
    en: "{count} total active customers",
    my: "စုစုပေါင်း အသက်ဝင်ဖောက်သည် {count} ဦး",
  },
  "dashboard.activeSubscriptions": { en: "Active Subscriptions", my: "အသက်ဝင်စာရင်းသွင်းမှုများ" },
  "dashboard.expiringAndExpired": {
    en: "{expiring} expiring in 7d · {expired} expired",
    my: "7 ရက်အတွင်း ကုန်ဆုံးမည့် {expiring} ခု · ကုန်ဆုံးပြီး {expired} ခု",
  },
  "dashboard.revenueByMethod": { en: "Revenue by Payment Method", my: "ငွေပေးချေနည်းအလိုက် ဝင်ငွေ" },
  "dashboard.noConfirmedPayments": {
    en: "No confirmed payments in this period.",
    my: "ဤကာလအတွင်း အတည်ပြုပြီး ငွေပေးချေမှု မရှိပါ။",
  },
  "dashboard.revenueByPlan": { en: "Revenue by Plan", my: "အစီအစဉ်အလိုက် ဝင်ငွေ" },
  "dashboard.noPlanSales": {
    en: "No plan sales in this period.",
    my: "ဤကာလအတွင်း အစီအစဉ်ရောင်းချမှု မရှိပါ။",
  },
  "dashboard.soldCount": { en: "({count} sold)", my: "(ရောင်းချပြီး {count})" },
  "dashboard.expiringSoon": { en: "Expiring Soon (Next 7 Days)", my: "မကြာမီကုန်ဆုံးမည် (နောက် 7 ရက်)" },
  "dashboard.manageCustomers": { en: "Manage Customers", my: "ဖောက်သည်များကို စီမံရန်" },
  "dashboard.col.customer": { en: "Customer", my: "ဖောက်သည်" },
  "dashboard.col.plan": { en: "Plan", my: "အစီအစဉ်" },
  "dashboard.col.expiry": { en: "Expiry", my: "ကုန်ဆုံးရက်" },
  "dashboard.col.timeLeft": { en: "Time Left", my: "ကျန်ရှိချိန်" },
  "dashboard.col.method": { en: "Method", my: "ငွေပေးချေနည်း" },
  "dashboard.col.amount": { en: "Amount", my: "ပမာဏ" },
  "dashboard.col.status": { en: "Status", my: "အခြေအနေ" },
  "dashboard.noExpiring": {
    en: "No subscriptions expiring in the next 7 days",
    my: "နောက် 7 ရက်အတွင်း ကုန်ဆုံးမည့် စာရင်းသွင်းမှု မရှိပါ",
  },
  "dashboard.daysLeft": { en: "{days}d left", my: "{days} ရက်ကျန်" },
  "dashboard.serverStatus": { en: "Server Status", my: "ဆာဗာအခြေအနေ" },
  "dashboard.checking": { en: "Checking...", my: "စစ်ဆေးနေသည်..." },
  "dashboard.serversOnline": { en: "Servers online", my: "အွန်လိုင်းဆာဗာများ" },
  "dashboard.activeKeys": { en: "Active keys", my: "အသက်ဝင်ကီးများ" },
  "dashboard.dataUsed": { en: "Data used", my: "အသုံးပြုပြီးဒေတာ" },
  "dashboard.lastChecked": { en: "Last checked", my: "နောက်ဆုံးစစ်ဆေးချိန်" },
  "dashboard.recentPayments": { en: "Recent Payments in Period", my: "ကာလအတွင်း မကြာသေးမီ ငွေပေးချေမှုများ" },
  "dashboard.recentSubscriptions": {
    en: "Recent Subscriptions in Period",
    my: "ကာလအတွင်း မကြာသေးမီ စာရင်းသွင်းမှုများ",
  },
  "dashboard.viewAll": { en: "View All", my: "အားလုံးကြည့်ရန်" },
  "dashboard.noPayments": { en: "No payments in this period", my: "ဤကာလအတွင်း ငွေပေးချေမှု မရှိပါ" },
  "dashboard.noSubscriptions": {
    en: "No subscriptions in this period",
    my: "ဤကာလအတွင်း စာရင်းသွင်းမှု မရှိပါ",
  },
  "dashboard.loadFailed": { en: "Failed to load dashboard", my: "ဒက်ရှ်ဘုတ်ကို ဖွင့်၍မရပါ" },

  /* ---------------------- VPN service state labels --------------------- */
  "monitoring.vpnState.noServer": { en: "No server added", my: "ဆာဗာ မထည့်ရသေးပါ" },
  "monitoring.vpnState.allOnline": { en: "All servers online", my: "ဆာဗာအားလုံး အွန်လိုင်း" },
  "monitoring.vpnState.unreachable": { en: "Servers unreachable", my: "ဆာဗာများ ချိတ်ဆက်၍မရပါ" },
  "monitoring.vpnState.partlyOnline": { en: "Partly online", my: "တစ်စိတ်တစ်ပိုင်း အွန်လိုင်း" },

  /* ------------------------------- Messages ---------------------------- */
  "messages.loading": { en: "Messages", my: "မက်ဆေ့ချ်များ" },
  "messages.conversationCount.one": { en: "1 conversation", my: "စကားပြောခန်း 1 ခု" },
  "messages.conversationCount.other": { en: "{count} conversations", my: "စကားပြောခန်း {count} ခု" },
  "messages.unreadCount": { en: "{count} unread", my: "မဖတ်ရသေး {count} ခု" },
  "messages.channels": { en: "Channels", my: "ချန်နယ်များ" },
  "messages.quickReplies": { en: "Quick Replies", my: "အမြန်ပြန်ကြားချက်များ" },
  "messages.aiAutomation": { en: "AI & Automation", my: "AI နှင့် အလိုအလျောက်လုပ်ဆောင်မှု" },
  "messages.refreshChannels": { en: "Refresh channel status", my: "ချန်နယ်အခြေအနေ ပြန်လည်စစ်ဆေးရန်" },
  "messages.selectConversation": { en: "Select a conversation", my: "စကားပြောခန်းတစ်ခု ရွေးပါ" },
  "messages.selectConversationDesc": {
    en: "Choose a conversation from the list to read customer messages and reply. Connect Telegram in Channels to start receiving customer chats.",
    my: "ဖောက်သည်မက်ဆေ့ချ်များဖတ်ရှုပြီး ပြန်လည်ဖြေကြားရန် စာရင်းမှ စကားပြောခန်းတစ်ခုရွေးပါ။ ဖောက်သည်စကားပြောမှုများလက်ခံရန် Channels တွင် Telegram ကို ချိတ်ဆက်ပါ။",
  },
  "messages.apiNotConfiguredBanner": {
    en: "Messaging API is not configured. Set VITE_MESSAGING_API_URL to your Vercel deployment URL so replies, channel connections and AI features can work. Existing conversations can still be viewed.",
    my: "Messaging API ကို မသတ်မှတ်ရသေးပါ။ ပြန်ကြားချက်များ၊ ချန်နယ်ချိတ်ဆက်မှုနှင့် AI လုပ်ဆောင်ချက်များ အလုပ်လုပ်ရန် VITE_MESSAGING_API_URL ကို သင့် Vercel deployment URL သို့ သတ်မှတ်ပါ။ လက်ရှိစကားပြောခန်းများကိုမူ ဆက်လက်ကြည့်ရှုနိုင်သည်။",
  },
  "messages.aiDraftsNote": {
    en: "AI drafts require operator approval. Automated replies stay off until enabled in AI & Automation.",
    my: "AI မူကြမ်းများကို လုပ်ဆောင်သူက အတည်ပြုရန်လိုသည်။ AI & Automation တွင် ဖွင့်သည်အထိ အလိုအလျောက်ပြန်ကြားချက်များ ပိတ်ထားမည်။",
  },
  "messages.businessTag": { en: "Business", my: "Business" },
  "messages.error.apiMissing": {
    en: "Messaging API is not configured. Set VITE_MESSAGING_API_URL to your Vercel deployment URL.",
    my: "Messaging API ကို မသတ်မှတ်ရသေးပါ။ VITE_MESSAGING_API_URL ကို သင့် Vercel deployment URL သို့ သတ်မှတ်ပါ။",
  },
  "messages.error.channelStatus": {
    en: "Could not load channel status.",
    my: "ချန်နယ်အခြေအနေကို ဖွင့်၍မရပါ။",
  },
  "messages.error.conversations": {
    en: "Could not load conversations: {detail}",
    my: "စကားပြောခန်းများကို ဖွင့်၍မရပါ: {detail}",
  },
  "messages.error.contacts": {
    en: "Could not load contacts: {detail}",
    my: "ဆက်သွယ်ရန်အချက်အလက်များကို ဖွင့်၍မရပါ: {detail}",
  },
  "messages.error.channels": {
    en: "Could not load channels: {detail}",
    my: "ချန်နယ်များကို ဖွင့်၍မရပါ: {detail}",
  },
  "messages.error.quickReplies": {
    en: "Could not load quick replies: {detail}",
    my: "အမြန်ပြန်ကြားချက်များကို ဖွင့်၍မရပါ: {detail}",
  },
  "messages.error.faqs": {
    en: "Could not load FAQs: {detail}",
    my: "FAQ များကို ဖွင့်၍မရပါ: {detail}",
  },
  "messages.error.settings": {
    en: "Could not load messaging settings: {detail}",
    my: "မက်ဆေ့ချ်ဆက်တင်များကို ဖွင့်၍မရပါ: {detail}",
  },
  "messages.error.messages": {
    en: "Could not load messages: {detail}",
    my: "မက်ဆေ့ချ်များကို ဖွင့်၍မရပါ: {detail}",
  },
  "messages.error.markRead": {
    en: "Could not mark the conversation as read.",
    my: "စကားပြောခန်းကို ဖတ်ပြီးအဖြစ် မမှတ်နိုင်ပါ။",
  },
  "messages.error.linkedCustomer": {
    en: "Could not load the linked customer.",
    my: "ချိတ်ဆက်ထားသော ဖောက်သည်ကို ဖွင့်၍မရပါ။",
  },
  "messages.error.statusUpdate": {
    en: "Could not update the conversation status.",
    my: "စကားပြောခန်းအခြေအနေကို မွမ်းမံ၍မရပါ။",
  },
  "messages.notice.resolved": {
    en: "Conversation marked as resolved.",
    my: "စကားပြောခန်းကို ဖြေရှင်းပြီးအဖြစ် မှတ်သားပြီးပါပြီ။",
  },
  "messages.notice.reopened": {
    en: "Conversation reopened.",
    my: "စကားပြောခန်းကို ပြန်လည်ဖွင့်ပြီးပါပြီ။",
  },
  "messages.sendDisabled.channel": {
    en: "This channel is not connected. Reconnect it in Channels before replying.",
    my: "ဤချန်နယ်ကို ချိတ်ဆက်မထားပါ။ ပြန်မဖြေမီ Channels တွင် ပြန်လည်ချိတ်ဆက်ပါ။",
  },
  "messages.sendDisabled.businessDisabled": {
    en: "This Telegram Business connection is disabled. Reconnect the bot in Telegram Business settings.",
    my: "ဤ Telegram Business ချိတ်ဆက်မှုကို ပိတ်ထားသည်။ Telegram Business ဆက်တင်များတွင် ဘော့တ်ကို ပြန်လည်ချိတ်ဆက်ပါ။",
  },
  "messages.sendDisabled.businessPermission": {
    en: "The bot is missing the \"Reply to messages\" business permission.",
    my: "ဘော့တ်တွင် \"Reply to messages\" business ခွင့်ပြုချက် မရှိပါ။",
  },
  "messages.sendDisabled.businessWindow": {
    en: "Telegram's 24-hour business reply window has expired. Wait for the customer to send a new message.",
    my: "Telegram ၏ 24 နာရီ business ပြန်ကြားခွင့်ကာလ ကုန်ဆုံးပါပြီ။ ဖောက်သည်မှ မက်ဆေ့ချ်အသစ်ပို့သည်အထိ စောင့်ပါ။",
  },

  /* --------------------------- Conversation list ----------------------- */
  "conversationList.title": { en: "Conversations", my: "စကားပြောခန်းများ" },
  "conversationList.total": { en: "{count} total", my: "စုစုပေါင်း {count}" },
  "conversationList.searchLabel": { en: "Search conversations", my: "စကားပြောခန်းများရှာရန်" },
  "conversationList.searchPlaceholder": { en: "Search conversations...", my: "စကားပြောခန်းများရှာရန်..." },
  "conversationList.tab.all": { en: "All", my: "အားလုံး" },
  "conversationList.tab.unread": { en: "Unread", my: "မဖတ်ရသေး" },
  "conversationList.tab.open": { en: "Open", my: "ဖွင့်ထားသည်" },
  "conversationList.tab.resolved": { en: "Resolved", my: "ဖြေရှင်းပြီး" },
  "conversationList.filterLabel": { en: "Filter by platform", my: "ပလက်ဖောင်းအလိုက် စစ်ထုတ်ရန်" },
  "conversationList.empty": { en: "No conversations yet.", my: "စကားပြောခန်း မရှိသေးပါ။" },
  "conversationList.noMatch": {
    en: "No conversations match these filters.",
    my: "ဤစစ်ထုတ်မှုများနှင့် ကိုက်ညီသော စကားပြောခန်း မရှိပါ။",
  },
  "conversationList.connectHint": {
    en: "Connect a channel, then customer messages will appear here automatically.",
    my: "ချန်နယ်တစ်ခုကို ချိတ်ဆက်ပါ၊ ထို့နောက် ဖောက်သည်မက်ဆေ့ချ်များ ဤနေရာတွင် အလိုအလျောက်ပေါ်လာမည်။",
  },
  "conversationList.unknownContact": { en: "Unknown contact", my: "မသိရှိသော ဆက်သွယ်ရန်" },
  "conversationList.you": { en: "You: ", my: "သင်: " },
  "conversationList.noMessages": { en: "No messages yet", my: "မက်ဆေ့ချ် မရှိသေးပါ" },

  /* ------------------------------ Chat panel --------------------------- */
  "chat.unknownContact": { en: "Unknown contact", my: "မသိရှိသော ဆက်သွယ်ရန်" },
  "chat.businessAccountFallback": {
    en: "your Telegram Business account",
    my: "သင့် Telegram Business အကောင့်",
  },
  "chat.readFileFailed": { en: "Could not read that file.", my: "ထိုဖိုင်ကို ဖတ်၍မရပါ။" },
  "chat.attachmentTooLarge": {
    en: "Attachment is too large. Maximum size is 3 MB.",
    my: "ပူးတွဲဖိုင်ကြီးလွန်းနေသည်။ အများဆုံးအရွယ်အစားမှာ 3 MB ဖြစ်သည်။",
  },
  "chat.apiNotConfigured": {
    en: "Messaging API is not configured. Set VITE_MESSAGING_API_URL.",
    my: "Messaging API ကို မသတ်မှတ်ရသေးပါ။ VITE_MESSAGING_API_URL ကို သတ်မှတ်ပါ။",
  },
  "chat.channelNotConnected": {
    en: "This channel is not connected.",
    my: "ဤချန်နယ်ကို ချိတ်ဆက်မထားပါ။",
  },
  "chat.sendFailed": { en: "Could not send the message.", my: "မက်ဆေ့ချ်ကို ပို့၍မရပါ။" },
  "chat.aiNotConfigured": {
    en: "AI is not configured. Add AI_API_KEY in Vercel Environment Variables.",
    my: "AI ကို မသတ်မှတ်ရသေးပါ။ Vercel Environment Variables တွင် AI_API_KEY ထည့်ပါ။",
  },
  "chat.suggestFailed": {
    en: "Could not generate a reply suggestion.",
    my: "ပြန်ကြားချက်အကြံပြုချက်ကို ဖန်တီး၍မရပါ။",
  },
  "chat.summarizeFailed": {
    en: "Could not summarize this conversation.",
    my: "ဤစကားပြောခန်းကို အနှစ်ချုပ်၍မရပါ။",
  },
  "chat.backToConversations": { en: "Back to conversations", my: "စကားပြောခန်းများသို့ ပြန်သွားရန်" },
  "chat.summarizeTitleNoAi": {
    en: "AI is not configured in Vercel Environment Variables.",
    my: "Vercel Environment Variables တွင် AI ကို မသတ်မှတ်ရသေးပါ။",
  },
  "chat.summarizeTitle": { en: "Summarize this conversation (AI)", my: "ဤစကားပြောခန်းကို အနှစ်ချုပ်ရန် (AI)" },
  "chat.summarizing": { en: "Summarizing...", my: "အနှစ်ချုပ်နေသည်..." },
  "chat.summary": { en: "Summary", my: "အနှစ်ချုပ်" },
  "chat.reopenTitle": { en: "Reopen conversation", my: "စကားပြောခန်းကို ပြန်လည်ဖွင့်ရန်" },
  "chat.resolveTitle": { en: "Mark conversation as resolved", my: "စကားပြောခန်းကို ဖြေရှင်းပြီးအဖြစ် မှတ်ရန်" },
  "chat.reopen": { en: "Reopen", my: "ပြန်လည်ဖွင့်ရန်" },
  "chat.resolve": { en: "Resolve", my: "ဖြေရှင်းရန်" },
  "chat.hideCustomerDetails": { en: "Hide customer details", my: "ဖောက်သည်အချက်အလက်များကို ဖျောက်ရန်" },
  "chat.showCustomerDetails": { en: "Show customer details", my: "ဖောက်သည်အချက်အလက်များကို ပြရန်" },
  "chat.customerDetails": { en: "Customer details", my: "ဖောက်သည်အချက်အလက်များ" },
  "chat.businessDisabledBanner": {
    en: "This Telegram Business connection is disabled. Reconnect the bot in Telegram Business settings and refresh Channels.",
    my: "ဤ Telegram Business ချိတ်ဆက်မှုကို ပိတ်ထားသည်။ Telegram Business ဆက်တင်များတွင် ဘော့တ်ကို ပြန်လည်ချိတ်ဆက်ပြီး Channels ကို ပြန်လည်စစ်ဆေးပါ။",
  },
  "chat.businessPermissionBanner": {
    en: "The bot does not have the \"Reply to messages\" business permission. Enable it in Telegram Business settings.",
    my: "ဘော့တ်တွင် \"Reply to messages\" business ခွင့်ပြုချက် မရှိပါ။ Telegram Business ဆက်တင်များတွင် ဖွင့်ပါ။",
  },
  "chat.businessExpiredBanner": {
    en: "Replying as {name} is paused: Telegram's 24-hour business reply window has expired. Wait for the customer to send a new message.",
    my: "{name} အဖြစ် ပြန်ကြားခြင်းကို ရပ်ထားသည် — Telegram ၏ 24 နာရီ business ပြန်ကြားခွင့်ကာလ ကုန်ဆုံးပါပြီ။ ဖောက်သည်မှ မက်ဆေ့ချ်အသစ်ပို့သည်အထိ စောင့်ပါ။",
  },
  "chat.businessActiveBanner": {
    en: "Replying as {name} on behalf of your Telegram account. Telegram allows business replies within 24 hours of the customer's last message.",
    my: "သင့် Telegram အကောင့်ကိုယ်စား {name} အဖြစ် ပြန်ကြားနေသည်။ Telegram သည် ဖောက်သည်၏ နောက်ဆုံးမက်ဆေ့ချ်မှ 24 နာရီအတွင်း business ပြန်ကြားချက်များကို ခွင့်ပြုသည်။",
  },
  "chat.summaryTitle": { en: "AI conversation summary", my: "AI စကားပြောခန်း အနှစ်ချုပ်" },
  "chat.dismissSummary": { en: "Dismiss summary", my: "အနှစ်ချုပ်ကို ပိတ်ရန်" },
  "chat.noMessages": {
    en: "No messages yet. Send the first reply below.",
    my: "မက်ဆေ့ချ် မရှိသေးပါ။ အောက်တွင် ပထမဆုံးပြန်ကြားချက်ကို ပို့ပါ။",
  },
  "chat.messageDeleted": { en: "Message deleted in Telegram", my: "မက်ဆေ့ချ်ကို Telegram တွင် ဖျက်ထားသည်" },
  "chat.attachmentFallback": { en: "{type} attachment", my: "{type} ပူးတွဲဖိုင်" },
  "chat.editedAt": { en: "Edited {time}", my: "{time} တွင် တည်းဖြတ်ခဲ့သည်" },
  "chat.edited": { en: "Edited", my: "တည်းဖြတ်ထားသည်" },
  "chat.autoReply": { en: "Auto-reply", my: "အလိုအလျောက်ပြန်ကြားချက်" },
  "chat.failedWithCode": { en: "Failed ({code})", my: "မအောင်မြင်ပါ ({code})" },
  "chat.failed": { en: "Failed", my: "မအောင်မြင်ပါ" },
  "chat.delivered": { en: "Delivered", my: "ပို့ဆောင်ပြီး" },
  "chat.sent": { en: "Sent", my: "ပို့ပြီး" },
  "chat.suggestionNotice": {
    en: "AI suggestion loaded into the draft. Review or edit it before sending — nothing is sent automatically.",
    my: "AI အကြံပြုချက်ကို မူကြမ်းထဲသို့ ထည့်ပြီးပါပြီ။ မပို့မီ စစ်ဆေး သို့မဟုတ် တည်းဖြတ်ပါ — မည်သည့်အရာမှ အလိုအလျောက် မပို့ပါ။",
  },
  "chat.dismissSuggestion": { en: "Dismiss AI suggestion notice", my: "AI အကြံပြုချက်အသိပေးချက်ကို ပိတ်ရန်" },
  "chat.quickReplies": { en: "Quick replies", my: "အမြန်ပြန်ကြားချက်များ" },
  "chat.closeQuickReplies": { en: "Close quick replies", my: "အမြန်ပြန်ကြားချက်များကို ပိတ်ရန်" },
  "chat.noQuickReplies": {
    en: "No enabled quick replies yet. Add your own in the Quick Replies manager.",
    my: "ဖွင့်ထားသော အမြန်ပြန်ကြားချက် မရှိသေးပါ။ Quick Replies စီမံခန့်ခွဲမှုတွင် သင့်ကိုယ်ပိုင်ဟာကို ထည့်ပါ။",
  },
  "chat.messageActions": { en: "Message actions", my: "မက်ဆေ့ချ်လုပ်ဆောင်ချက်များ" },
  "chat.attachFile": { en: "Attach file", my: "ဖိုင်ပူးတွဲရန်" },
  "chat.attachFileTitle": {
    en: "Attach a file (Telegram supports images and documents up to 3 MB)",
    my: "ဖိုင်ပူးတွဲရန် (Telegram သည် 3 MB အထိ ပုံများနှင့် စာရွက်စာတမ်းများကို ပံ့ပိုးသည်)",
  },
  "chat.aiSuggestion": { en: "AI reply suggestion", my: "AI ပြန်ကြားချက်အကြံပြုချက်" },
  "chat.aiSuggestionTitle": {
    en: "Generate an editable AI reply suggestion",
    my: "တည်းဖြတ်နိုင်သော AI ပြန်ကြားချက်အကြံပြုချက်ကို ဖန်တီးရန်",
  },
  "chat.thinking": { en: "Thinking...", my: "စဉ်းစားနေသည်..." },
  "chat.removeAttachment": { en: "Remove attachment", my: "ပူးတွဲဖိုင်ကို ဖယ်ရှားရန်" },
  "chat.messageLabel": { en: "Message", my: "မက်ဆေ့ချ်" },
  "chat.messagePlaceholder": { en: "Message...", my: "မက်ဆေ့ချ်ရိုက်ပါ..." },
  "chat.sendMessage": { en: "Send message", my: "မက်ဆေ့ချ်ပို့ရန်" },
  "chat.aiFooter": {
    en: "AI drafts are never sent automatically. Press Enter to send, Shift+Enter for a new line.",
    my: "AI မူကြမ်းများကို မည်သည့်အခါမျှ အလိုအလျောက် မပို့ပါ။ ပို့ရန် Enter နှိပ်ပါ၊ စာကြောင်းအသစ်အတွက် Shift+Enter နှိပ်ပါ။",
  },

  /* --------------------------- Customer info --------------------------- */
  "customerInfo.title": { en: "Customer details", my: "ဖောက်သည်အချက်အလက်များ" },
  "customerInfo.close": { en: "Close customer details", my: "ဖောက်သည်အချက်အလက်များကို ပိတ်ရန်" },
  "customerInfo.unknownContact": { en: "Unknown contact", my: "မသိရှိသော ဆက်သွယ်ရန်" },
  "customerInfo.noUsername": { en: "No username", my: "အသုံးပြုသူအမည် မရှိပါ" },
  "customerInfo.platform": { en: "Platform", my: "ပလက်ဖောင်း" },
  "customerInfo.platformUserId": { en: "Platform user ID", my: "ပလက်ဖောင်းအသုံးပြုသူ ID" },
  "customerInfo.firstSeen": { en: "First seen", my: "ပထမဆုံးတွေ့ရှိချိန်" },
  "customerInfo.lastSeen": { en: "Last seen", my: "နောက်ဆုံးတွေ့ရှိချိန်" },
  "customerInfo.conversationStatus": { en: "Conversation status", my: "စကားပြောခန်းအခြေအနေ" },
  "customerInfo.category": { en: "Category", my: "အမျိုးအစား" },
  "customerInfo.internalNotes": { en: "Internal notes", my: "အတွင်းရေးမှတ်စုများ" },
  "customerInfo.notesPlaceholder": {
    en: "Private notes for the operator (not sent to the customer)...",
    my: "လုပ်ဆောင်သူအတွက် ကိုယ်ရေးမှတ်စုများ (ဖောက်သည်ထံ မပို့ပါ)...",
  },
  "customerInfo.saving": { en: "Saving...", my: "သိမ်းဆည်းနေသည်..." },
  "customerInfo.saveNotes": { en: "Save notes", my: "မှတ်စုများသိမ်းရန်" },
  "customerInfo.linkedCustomer": { en: "Linked VPN customer", my: "ချိတ်ဆက်ထားသော VPN ဖောက်သည်" },
  "customerInfo.loadingLinked": { en: "Loading linked customer...", my: "ချိတ်ဆက်ထားသော ဖောက်သည်ကို ဖွင့်နေသည်..." },
  "customerInfo.customerStatus": { en: "Customer status", my: "ဖောက်သည်အခြေအနေ" },
  "customerInfo.subscription": { en: "Subscription", my: "စာရင်းသွင်းမှု" },
  "customerInfo.plan": { en: "Plan", my: "အစီအစဉ်" },
  "customerInfo.expires": { en: "Expires", my: "ကုန်ဆုံးချိန်" },
  "customerInfo.linkedNotFound": {
    en: "Linked customer record was not found. It may have been deleted.",
    my: "ချိတ်ဆက်ထားသော ဖောက်သည်မှတ်တမ်းကို မတွေ့ပါ။ ဖျက်ထားနိုင်သည်။",
  },
  "customerInfo.unlinking": { en: "Unlinking...", my: "ချိတ်ဆက်မှုဖြုတ်နေသည်..." },
  "customerInfo.unlink": { en: "Unlink customer", my: "ဖောက်သည်ချိတ်ဆက်မှုဖြုတ်ရန်" },
  "customerInfo.keysNote": {
    en: "VPN access keys and ss:// links are never shown here or sent to AI/customers from this panel.",
    my: "VPN အသုံးပြုခွင့်ကီးများနှင့် ss:// လင့်ခ်များကို ဤနေရာတွင် မပြသဘဲ ဤအကန့်မှ AI/ဖောက်သည်များထံ မပို့ပါ။",
  },
  "customerInfo.notLinked": {
    en: "This social identity is not linked to a VPN customer record.",
    my: "ဤလူမှုရေးအကောင့်သည် VPN ဖောက်သည်မှတ်တမ်းနှင့် မချိတ်ဆက်ထားပါ။",
  },
  "customerInfo.cancelLinking": { en: "Cancel linking", my: "ချိတ်ဆက်မှုပယ်ဖျက်ရန်" },
  "customerInfo.linkExisting": { en: "Link existing customer", my: "လက်ရှိဖောက်သည်ကို ချိတ်ဆက်ရန်" },
  "customerInfo.searchCustomersLabel": { en: "Search VPN customers", my: "VPN ဖောက်သည်များရှာရန်" },
  "customerInfo.searchPlaceholder": { en: "Search name, phone, ID...", my: "အမည်၊ ဖုန်း၊ ID ဖြင့်ရှာရန်..." },
  "customerInfo.searching": { en: "Searching...", my: "ရှာဖွေနေသည်..." },
  "customerInfo.noMatches": { en: "No matching VPN customers.", my: "ကိုက်ညီသော VPN ဖောက်သည် မရှိပါ။" },
  "customerInfo.manualOnlyNote": {
    en: "Link manually only. Similar display names are never merged automatically.",
    my: "ကိုယ်တိုင်သာ ချိတ်ဆက်ရမည်။ ဆင်တူသော ပြသအမည်များကို အလိုအလျောက် မပေါင်းစပ်ပါ။",
  },
  "customerInfo.error.search": { en: "Could not search customers.", my: "ဖောက်သည်များကို ရှာဖွေ၍မရပါ။" },
  "customerInfo.error.category": { en: "Could not update category.", my: "အမျိုးအစားကို မွမ်းမံ၍မရပါ။" },
  "customerInfo.notice.notesSaved": { en: "Internal notes saved.", my: "အတွင်းရေးမှတ်စုများ သိမ်းဆည်းပြီးပါပြီ။" },
  "customerInfo.error.notes": { en: "Could not save notes.", my: "မှတ်စုများကို သိမ်း၍မရပါ။" },
  "customerInfo.notice.unlinked": {
    en: "Conversation unlinked from VPN customer.",
    my: "စကားပြောခန်းကို VPN ဖောက်သည်နှင့် ချိတ်ဆက်မှုဖြုတ်ပြီးပါပြီ။",
  },
  "customerInfo.notice.linked": {
    en: "Conversation linked to VPN customer.",
    my: "စကားပြောခန်းကို VPN ဖောက်သည်နှင့် ချိတ်ဆက်ပြီးပါပြီ။",
  },
  "customerInfo.error.link": {
    en: "Could not update the customer link.",
    my: "ဖောက်သည်ချိတ်ဆက်မှုကို မွမ်းမံ၍မရပါ။",
  },

  /* ---------------------------- Quick replies -------------------------- */
  "quickReplies.title": { en: "Quick Replies", my: "အမြန်ပြန်ကြားချက်များ" },
  "quickReplies.subtitle": {
    en: "Create your own reusable answers for common VPN questions.",
    my: "အဖြစ်များသော VPN မေးခွန်းများအတွက် ထပ်သုံးနိုင်သော သင့်ကိုယ်ပိုင်အဖြေများကို ဖန်တီးပါ။",
  },
  "quickReplies.close": { en: "Close quick replies", my: "အမြန်ပြန်ကြားချက်များကို ပိတ်ရန်" },
  "quickReplies.saved": { en: "Saved replies", my: "သိမ်းဆည်းထားသော အဖြေများ" },
  "quickReplies.total": { en: "{count} total", my: "စုစုပေါင်း {count}" },
  "quickReplies.empty": {
    en: "No quick replies yet. Suggested categories are {categories}. No prices or business policies are pre-filled; add your verified details yourself.",
    my: "အမြန်ပြန်ကြားချက် မရှိသေးပါ။ အကြံပြုအမျိုးအစားများမှာ {categories} ဖြစ်သည်။ စျေးနှုန်းများ သို့မဟုတ် လုပ်ငန်းမူဝါဒများကို ကြိုတင်ဖြည့်မထားပါ။ သင့်အတည်ပြုထားသော အချက်အလက်များကို ကိုယ်တိုင်ထည့်ပါ။",
  },
  "quickReplies.editTitle": { en: "Edit quick reply", my: "အမြန်ပြန်ကြားချက်ကို တည်းဖြတ်ရန်" },
  "quickReplies.deleteTitle": { en: "Delete quick reply", my: "အမြန်ပြန်ကြားချက်ကို ဖျက်ရန်" },
  "quickReplies.editAria": { en: "Edit {title}", my: "{title} ကို တည်းဖြတ်ရန်" },
  "quickReplies.deleteAria": { en: "Delete {title}", my: "{title} ကို ဖျက်ရန်" },
  "quickReplies.new": { en: "New quick reply", my: "အမြန်ပြန်ကြားချက်အသစ်" },
  "quickReplies.cancelEdit": { en: "Cancel edit", my: "တည်းဖြတ်မှုပယ်ဖျက်ရန်" },
  "quickReplies.label.title": { en: "Title", my: "ခေါင်းစဉ်" },
  "quickReplies.label.category": { en: "Category", my: "အမျိုးအစား" },
  "quickReplies.label.content": { en: "Content", my: "အကြောင်းအရာ" },
  "quickReplies.update": { en: "Update Quick Reply", my: "အမြန်ပြန်ကြားချက် မွမ်းမံရန်" },
  "quickReplies.save": { en: "Save Quick Reply", my: "အမြန်ပြန်ကြားချက် သိမ်းရန်" },
  "quickReplies.error.required": {
    en: "Title, category, and content are required.",
    my: "ခေါင်းစဉ်၊ အမျိုးအစားနှင့် အကြောင်းအရာ လိုအပ်သည်။",
  },
  "quickReplies.notice.updated": {
    en: "Quick reply \"{title}\" updated.",
    my: "အမြန်ပြန်ကြားချက် \"{title}\" ကို မွမ်းမံပြီးပါပြီ။",
  },
  "quickReplies.notice.created": {
    en: "Quick reply \"{title}\" created.",
    my: "အမြန်ပြန်ကြားချက် \"{title}\" ကို ဖန်တီးပြီးပါပြီ။",
  },
  "quickReplies.confirmDelete": {
    en: "Delete quick reply \"{title}\"?",
    my: "အမြန်ပြန်ကြားချက် \"{title}\" ကို ဖျက်မည်လား။",
  },
  "quickReplies.notice.deleted": {
    en: "Quick reply \"{title}\" deleted.",
    my: "အမြန်ပြန်ကြားချက် \"{title}\" ကို ဖျက်ပြီးပါပြီ။",
  },
  "quickReplies.error.save": { en: "Could not save the quick reply.", my: "အမြန်ပြန်ကြားချက်ကို သိမ်း၍မရပါ။" },
  "quickReplies.error.delete": { en: "Could not delete the quick reply.", my: "အမြန်ပြန်ကြားချက်ကို ဖျက်၍မရပါ။" },
  "quickReplies.error.update": { en: "Could not update the quick reply.", my: "အမြန်ပြန်ကြားချက်ကို မွမ်းမံ၍မရပါ။" },

  /* ------------------------------ Channels ----------------------------- */
  "channels.title": { en: "Messaging Channels", my: "မက်ဆေ့ချ်ချန်နယ်များ" },
  "channels.subtitle": {
    en: "Platform credentials are verified and stored encrypted by the Vercel API.",
    my: "ပလက်ဖောင်း credentials များကို Vercel API မှ စစ်ဆေးပြီး စာဝှက်ထားသောပုံစံဖြင့် သိမ်းဆည်းသည်။",
  },
  "channels.close": { en: "Close channels", my: "ချန်နယ်များကို ပိတ်ရန်" },
  "channels.apiNotConfigured": {
    en: "Messaging API is not configured. Set VITE_MESSAGING_API_URL to your Vercel deployment URL, then rebuild and redeploy the frontend.",
    my: "Messaging API ကို မသတ်မှတ်ရသေးပါ။ VITE_MESSAGING_API_URL ကို သင့် Vercel deployment URL သို့ သတ်မှတ်ပြီး frontend ကို ပြန်လည် build လုပ်ပြီး deploy လုပ်ပါ။",
  },
  "channels.loading": { en: "Loading channel status...", my: "ချန်နယ်အခြေအနေကို ဖွင့်နေသည်..." },
  "channels.botDescription": { en: "Connect an existing BotFather bot token.", my: "လက်ရှိ BotFather ဘော့တ် token ကို ချိတ်ဆက်ပါ။" },
  "channels.botId": { en: "Bot ID {id}", my: "ဘော့တ် ID {id}" },
  "channels.tokenValidated": { en: "Bot token validated", my: "ဘော့တ် token စစ်ဆေးပြီး" },
  "channels.notValidated": { en: "Not validated", my: "စစ်ဆေးမထားပါ" },
  "channels.webhookConfigured": { en: "Webhook configured", my: "Webhook သတ်မှတ်ပြီး" },
  "channels.notConfigured": { en: "Not configured", my: "မသတ်မှတ်ရသေးပါ" },
  "channels.businessAccount": { en: "Telegram Business account", my: "Telegram Business အကောင့်" },
  "channels.connectedAccount": { en: "Connected account", my: "ချိတ်ဆက်ထားသော အကောင့်" },
  "channels.notConnectedYet": { en: "Not connected yet", my: "မချိတ်ဆက်ရသေးပါ" },
  "channels.webhookEndpoint": { en: "Telegram webhook endpoint", my: "Telegram webhook endpoint" },
  "channels.businessConnections": { en: "Business connections", my: "Business ချိတ်ဆက်မှုများ" },
  "channels.telegramBusinessAccount": { en: "Telegram business account", my: "Telegram business အကောင့်" },
  "channels.since": { en: " · since {date}", my: " · {date} ကတည်းက" },
  "channels.disabledAt": { en: " · disabled {date}", my: " · {date} တွင် ပိတ်ထားသည်" },
  "channels.granted": { en: "Granted", my: "ခွင့်ပြုထားသည်" },
  "channels.notGranted": { en: "Not granted", my: "ခွင့်မပြုထားပါ" },
  "channels.permission.canReply": { en: "Reply to messages (required)", my: "မက်ဆေ့ချ်များကို ပြန်ကြားရန် (လိုအပ်သည်)" },
  "channels.permission.canRead": { en: "Read messages", my: "မက်ဆေ့ချ်များဖတ်ရှုရန်" },
  "channels.permission.canDeleteSent": { en: "Delete messages sent by the bot", my: "ဘော့တ်ပို့ထားသော မက်ဆေ့ချ်များကို ဖျက်ရန်" },
  "channels.permission.canDeleteAll": { en: "Delete all messages in managed chats", my: "စီမံထားသော ချတ်များရှိ မက်ဆေ့ချ်အားလုံးကို ဖျက်ရန်" },
  "channels.businessNotConnectedTitle": {
    en: "Your personal Telegram account is not connected yet",
    my: "သင့်ကိုယ်ပိုင် Telegram အကောင့်ကို မချိတ်ဆက်ရသေးပါ",
  },
  "channels.step1": { en: "Open Telegram → Settings → Business → Chatbots.", my: "Telegram → Settings → Business → Chatbots ကို ဖွင့်ပါ။" },
  "channels.step2": {
    en: "Add this bot and grant the “Reply to messages” permission.",
    my: "ဤဘော့တ်ကို ထည့်ပြီး “Reply to messages” ခွင့်ပြုချက်ကို ပေးပါ။",
  },
  "channels.step2WithBot": {
    en: "Add this bot (@{username}) and grant the “Reply to messages” permission.",
    my: "ဤဘော့တ် (@{username}) ကို ထည့်ပြီး “Reply to messages” ခွင့်ပြုချက်ကို ပေးပါ။",
  },
  "channels.step3": {
    en: "Return here and press “Refresh business status”.",
    my: "ဤနေရာသို့ ပြန်လာပြီး “Refresh business status” ကို နှိပ်ပါ။",
  },
  "channels.businessDeliverNote": {
    en: "Telegram delivers the connection event automatically. If it was created before this webhook existed, it appears after the first incoming business message or a refresh.",
    my: "Telegram သည် ချိတ်ဆက်မှုဖြစ်ရပ်ကို အလိုအလျောက်ပို့ဆောင်သည်။ ဤ webhook မတည်ရှိမီ ဖန်တီးခဲ့လျှင် ပထမဆုံးဝင်လာသော business မက်ဆေ့ချ် သို့မဟုတ် ပြန်လည်စစ်ဆေးမှုပြီးနောက် ပေါ်လာမည်။",
  },
  "channels.refreshing": { en: "Refreshing...", my: "ပြန်လည်စစ်ဆေးနေသည်..." },
  "channels.refreshBusiness": { en: "Refresh business status", my: "Business အခြေအနေ ပြန်လည်စစ်ဆေးရန်" },
  "channels.disconnecting": { en: "Disconnecting...", my: "ချိတ်ဆက်မှုဖြုတ်နေသည်..." },
  "channels.disconnectTelegram": { en: "Disconnect Telegram", my: "Telegram ချိတ်ဆက်မှုဖြုတ်ရန်" },
  "channels.tokenLabelReconnect": { en: "Reconnect / replace bot token", my: "ဘော့တ် token ပြန်လည်ချိတ်ဆက်ရန် / အစားထိုးရန်" },
  "channels.tokenLabel": { en: "Bot token from BotFather", my: "BotFather မှ ဘော့တ် token" },
  "channels.tokenHelp": {
    en: "The Vercel API validates the token with Telegram getMe and configures the webhook automatically. The token is sent over HTTPS to the Vercel API, stored encrypted at rest, and never stored in frontend code.",
    my: "Vercel API သည် token ကို Telegram getMe ဖြင့် စစ်ဆေးပြီး webhook ကို အလိုအလျောက်သတ်မှတ်သည်။ token ကို HTTPS ဖြင့် Vercel API သို့ ပို့ပြီး သိမ်းဆည်းစဉ် စာဝှက်ထားကာ frontend code တွင် မည်သည့်အခါမျှ မသိမ်းပါ။",
  },
  "channels.validating": { en: "Validating...", my: "စစ်ဆေးနေသည်..." },
  "channels.reconnectTelegram": { en: "Reconnect Telegram", my: "Telegram ပြန်လည်ချိတ်ဆက်ရန်" },
  "channels.connectTelegram": { en: "Connect Telegram", my: "Telegram ချိတ်ဆက်ရန်" },
  "channels.howBusinessTitle": { en: "How business replies work", my: "Business ပြန်ကြားချက်များ မည်သို့အလုပ်လုပ်သည်ကို ရှင်းလင်းချက်" },
  "channels.howBusinessBody": {
    en: "Business conversations reply through your connected Telegram account using business_connection_id. Telegram only allows replies within 24 hours of the customer’s last message and only when the bot has the “Reply to messages” permission. Ordinary bot chats keep working as before.",
    my: "Business စကားပြောခန်းများသည် ချိတ်ဆက်ထားသော သင့် Telegram အကောင့်မှတစ်ဆင့် business_connection_id ကို အသုံးပြု၍ ပြန်ကြားသည်။ Telegram သည် ဖောက်သည်၏ နောက်ဆုံးမက်ဆေ့ချ်မှ 24 နာရီအတွင်းနှင့် ဘော့တ်တွင် “Reply to messages” ခွင့်ပြုချက်ရှိမှသာ ပြန်ကြားခွင့်ပြုသည်။ သာမန်ဘော့တ်ချတ်များမှာ ယခင်အတိုင်း ဆက်လက်အလုပ်လုပ်သည်။",
  },
  "channels.aiAssistant": { en: "AI Assistant", my: "AI အကူအညီပေးသူ" },
  "channels.aiConfigured": { en: "Configured: {provider} · {model}", my: "သတ်မှတ်ပြီး: {provider} · {model}" },
  "channels.aiNotConfigured": {
    en: "Not configured. Add AI_API_KEY (and optionally AI_MODEL, AI_BASE_URL) in Vercel Environment Variables.",
    my: "မသတ်မှတ်ရသေးပါ။ Vercel Environment Variables တွင် AI_API_KEY (နှင့် ရွေးချယ်နိုင်သော AI_MODEL, AI_BASE_URL) ကို ထည့်ပါ။",
  },
  "channels.aiNote": {
    en: "AI suggestions and summaries are drafts only. Automatic sending stays disabled unless you enable a specific automation rule.",
    my: "AI အကြံပြုချက်များနှင့် အနှစ်ချုပ်များသည် မူကြမ်းများသာဖြစ်သည်။ သီးခြားအလိုအလျောက်လုပ်ဆောင်မှုစည်းမျဉ်းကို ဖွင့်သည်အထိ အလိုအလျောက်ပို့ခြင်းကို ပိတ်ထားမည်။",
  },
  "channels.integration": { en: "Official platform API integration", my: "ပလက်ဖောင်း၏ တရားဝင် API ချိတ်ဆက်မှု" },
  "channels.providerNote": {
    en: "This provider is not enabled in this deployment. It will not be shown as connected until official credentials and approval are configured.",
    my: "ဤဝန်ဆောင်မှုပေးသူကို ဤ deployment တွင် မဖွင့်ထားပါ။ တရားဝင် credentials နှင့် အတည်ပြုချက် သတ်မှတ်သည်အထိ ချိတ်ဆက်ထားသည်ဟု မပြပါ။",
  },
  "channels.missingEnv": { en: "Missing Vercel env: {missing}", my: "လိုအပ်နေသော Vercel env: {missing}" },
  "channels.setupRequired": { en: "Setup required", my: "ဆက်တင်လိုအပ်သည်" },
  "channels.setupTitle": {
    en: "Live authorization is not enabled for this provider yet.",
    my: "ဤဝန်ဆောင်မှုပေးသူအတွက် Live authorization ကို မဖွင့်ရသေးပါ။",
  },
  "channels.error.enterToken": {
    en: "Enter the Telegram bot token from BotFather.",
    my: "BotFather မှ Telegram ဘော့တ် token ကို ထည့်ပါ။",
  },
  "channels.notice.connected": {
    en: "Telegram bot \"{name}\" validated and webhook configured. Next, add this bot in Telegram Business settings to receive your personal account messages.",
    my: "Telegram ဘော့တ် \"{name}\" စစ်ဆေးပြီး webhook သတ်မှတ်ပြီးပါပြီ။ နောက်တစ်ဆင့်အနေဖြင့် သင့်ကိုယ်ပိုင်အကောင့်မက်ဆေ့ချ်များလက်ခံရန် ဤဘော့တ်ကို Telegram Business ဆက်တင်များတွင် ထည့်ပါ။",
  },
  "channels.error.connect": { en: "Could not connect the Telegram bot.", my: "Telegram ဘော့တ်ကို ချိတ်ဆက်၍မရပါ။" },
  "channels.notice.disconnected": {
    en: "Telegram bot disconnected. Stored credentials were deleted and business connections disabled.",
    my: "Telegram ဘော့တ် ချိတ်ဆက်မှုဖြုတ်ပြီးပါပြီ။ သိမ်းဆည်းထားသော credentials များကို ဖျက်ပြီး business ချိတ်ဆက်မှုများကို ပိတ်ထားသည်။",
  },
  "channels.error.disconnect": { en: "Could not disconnect the Telegram bot.", my: "Telegram ဘော့တ် ချိတ်ဆက်မှုကို ဖြုတ်၍မရပါ။" },
  "channels.error.refreshProblems.one": {
    en: "Business status refreshed with 1 problem: {error}",
    my: "Business အခြေအနေကို ပြန်လည်စစ်ဆေးပြီး ပြဿနာ 1 ခုတွေ့ရှိသည်: {error}",
  },
  "channels.error.refreshProblems.other": {
    en: "Business status refreshed with {count} problems: {error}",
    my: "Business အခြေအနေကို ပြန်လည်စစ်ဆေးပြီး ပြဿနာ {count} ခုတွေ့ရှိသည်: {error}",
  },
  "channels.notice.noBusiness": {
    en: "No Telegram Business connection is stored yet. Add the bot in Telegram Business settings, then send a message to your account or refresh again after Telegram delivers the connection update.",
    my: "Telegram Business ချိတ်ဆက်မှုကို မသိမ်းဆည်းရသေးပါ။ Telegram Business ဆက်တင်များတွင် ဘော့တ်ကို ထည့်ပြီး သင့်အကောင့်သို့ မက်ဆေ့ချ်ပို့ပါ သို့မဟုတ် Telegram မှ ချိတ်ဆက်မှုအချက်အလက်ပို့ပြီးနောက် ထပ်မံစစ်ဆေးပါ။",
  },
  "channels.notice.refreshed.one": {
    en: "Telegram Business status refreshed (1 connection).",
    my: "Telegram Business အခြေအနေကို ပြန်လည်စစ်ဆေးပြီးပါပြီ (ချိတ်ဆက်မှု 1 ခု)။",
  },
  "channels.notice.refreshed.other": {
    en: "Telegram Business status refreshed ({count} connections).",
    my: "Telegram Business အခြေအနေကို ပြန်လည်စစ်ဆေးပြီးပါပြီ (ချိတ်ဆက်မှု {count} ခု)။",
  },
  "channels.error.refreshBusiness": {
    en: "Could not refresh the Telegram Business connection.",
    my: "Telegram Business ချိတ်ဆက်မှုကို ပြန်လည်စစ်ဆေး၍မရပါ။",
  },

  /* ----------------------------- Automation ---------------------------- */
  "automation.title": { en: "AI & Automation", my: "AI နှင့် အလိုအလျောက်လုပ်ဆောင်မှု" },
  "automation.subtitle": {
    en: "Manage approved FAQs, business policies, and optional automation.",
    my: "အတည်ပြုထားသော FAQ များ၊ လုပ်ငန်းမူဝါဒများနှင့် ရွေးချယ်နိုင်သော အလိုအလျောက်လုပ်ဆောင်မှုများကို စီမံပါ။",
  },
  "automation.close": { en: "Close AI and automation settings", my: "AI နှင့် အလိုအလျောက်လုပ်ဆောင်မှုဆက်တင်များကို ပိတ်ရန်" },
  "automation.tab.faqs": { en: "Business FAQs", my: "လုပ်ငန်း FAQ များ" },
  "automation.tab.import": { en: "Bulk Import", my: "အစုလိုက်တင်သွင်းမှု" },
  "automation.tab.automation": { en: "AI & Automation", my: "AI နှင့် အလိုအလျောက်လုပ်ဆောင်မှု" },
  "automation.faqsTitle": { en: "Business FAQs", my: "လုပ်ငန်း FAQ များ" },
  "automation.bulkImport": { en: "Bulk import", my: "အစုလိုက်တင်သွင်းရန်" },
  "automation.empty": {
    en: "No FAQs yet. Use Bulk Import to preview and save the 14 bilingual starter FAQs, or add verified answers about your VPN plans, purchase process, payment methods, installation and troubleshooting. Imported FAQs are saved disabled until you enable them here. AI and automation only use enabled FAQs.",
    my: "FAQ မရှိသေးပါ။ ဘာသာနှစ်မျိုးပါ Starter FAQ 14 ခုကို ကြည့်ရှုပြီးသိမ်းဆည်းရန် Bulk Import ကို အသုံးပြုပါ၊ သို့မဟုတ် သင့် VPN အစီအစဉ်များ၊ ဝယ်ယူမှုလုပ်ငန်းစဉ်၊ ငွေပေးချေနည်းများ၊ ထည့်သွင်းအသုံးပြုမှုနှင့် ပြဿနာဖြေရှင်းမှုများအတွက် အတည်ပြုထားသောအဖြေများကို ထည့်ပါ။ တင်သွင်းထားသော FAQ များကို ဤနေရာတွင် ဖွင့်သည်အထိ ပိတ်ထားသည့်အနေအထားဖြင့် သိမ်းဆည်းသည်။ AI နှင့် အလိုအလျောက်လုပ်ဆောင်မှုများသည် ဖွင့်ထားသော FAQ များကိုသာ အသုံးပြုသည်။",
  },
  "automation.manualOnly": { en: "Manual only", my: "ကိုယ်တိုင်သာ" },
  "automation.starterLibrary": { en: "Starter library", my: "Starter စာကြည့်တိုက်" },
  "automation.editFaq": { en: "Edit FAQ", my: "FAQ တည်းဖြတ်ရန်" },
  "automation.deleteFaq": { en: "Delete FAQ", my: "FAQ ဖျက်ရန်" },
  "automation.editFaqAria": { en: "Edit {question}", my: "{question} ကို တည်းဖြတ်ရန်" },
  "automation.deleteFaqAria": { en: "Delete {question}", my: "{question} ကို ဖျက်ရန်" },
  "automation.answerEn": { en: "Answer (English)", my: "အဖြေ (English)" },
  "automation.answerMy": { en: "Answer (Myanmar)", my: "အဖြေ (မြန်မာ)" },
  "automation.keywords": { en: "Keywords: {keywords}", my: "သော့ချက်စကားလုံးများ: {keywords}" },
  "automation.newFaq": { en: "New FAQ", my: "FAQ အသစ်" },
  "automation.cancelEdit": { en: "Cancel edit", my: "တည်းဖြတ်မှုပယ်ဖျက်ရန်" },
  "automation.qEn": { en: "Question (English)", my: "မေးခွန်း (English)" },
  "automation.qMy": { en: "Question (Myanmar)", my: "မေးခွန်း (မြန်မာ)" },
  "automation.aEn": { en: "Approved answer (English)", my: "အတည်ပြုအဖြေ (English)" },
  "automation.aMy": { en: "Approved answer (Myanmar)", my: "အတည်ပြုအဖြေ (မြန်မာ)" },
  "automation.category": { en: "Category", my: "အမျိုးအစား" },
  "automation.keywordTriggers": { en: "Keyword triggers (optional)", my: "သော့ချက်စကားလုံးများ (ရွေးချယ်နိုင်သည်)" },
  "automation.keywordPlaceholder": { en: "price, cost, plan", my: "စျေးနှုန်း, ကုန်ကျစရိတ်, အစီအစဉ်" },
  "automation.manualOnlyCheckbox": {
    en: "Manual only — never auto-reply from keyword automation",
    my: "ကိုယ်တိုင်သာ — သော့ချက်စကားလုံးအလိုအလျောက်မှ မည်သည့်အခါမျှ အလိုအလျောက်ပြန်မကြားရန်",
  },
  "automation.manualOnlyHint": {
    en: "Required for payment verification, delivery, and checkout-completed answers.",
    my: "ငွေပေးချေမှုအတည်ပြုခြင်း၊ ပို့ဆောင်ခြင်းနှင့် ဝယ်ယူမှုပြီးစီးကြောင်းအဖြေများအတွက် လိုအပ်သည်။",
  },
  "automation.updateFaq": { en: "Update FAQ", my: "FAQ မွမ်းမံရန်" },
  "automation.saveFaq": { en: "Save FAQ", my: "FAQ သိမ်းရန်" },
  "automation.aiStatus": { en: "AI provider status", my: "AI ဝန်ဆောင်မှုပေးသူအခြေအနေ" },
  "automation.aiConfigured": { en: "Configured: {provider} · {model}", my: "သတ်မှတ်ပြီး: {provider} · {model}" },
  "automation.aiNotConfigured": {
    en: "AI is not configured. Add AI_API_KEY (and optionally AI_MODEL, AI_BASE_URL) in Vercel Environment Variables.",
    my: "AI ကို မသတ်မှတ်ရသေးပါ။ Vercel Environment Variables တွင် AI_API_KEY (နှင့် ရွေးချယ်နိုင်သော AI_MODEL, AI_BASE_URL) ကို ထည့်ပါ။",
  },
  "automation.aiNote": {
    en: "AI reply suggestions and summaries are editable drafts for the operator. No simulated AI response is generated when credentials are absent, and nothing is sent automatically without your approval and explicit automation settings.",
    my: "AI ပြန်ကြားချက်အကြံပြုချက်များနှင့် အနှစ်ချုပ်များသည် လုပ်ဆောင်သူအတွက် တည်းဖြတ်နိုင်သော မူကြမ်းများဖြစ်သည်။ credentials မရှိလျှင် အတုယောင် AI တုံ့ပြန်ချက် မဖန်တီးပါ၊ သင့်အတည်ပြုချက်နှင့် ရှင်းလင်းသော အလိုအလျောက်လုပ်ဆောင်မှုဆက်တင်များမပါဘဲ မည်သည့်အရာမှ အလိုအလျောက် မပို့ပါ။",
  },
  "automation.policies": { en: "Approved business policies", my: "အတည်ပြုထားသော လုပ်ငန်းမူဝါဒများ" },
  "automation.policiesPlaceholder": {
    en: "Add your verified payment instructions, refund policy, support hours, etc. AI only uses what is written here, your plans, and enabled FAQs.",
    my: "သင့်အတည်ပြုထားသော ငွေပေးချေမှုလမ်းညွှန်ချက်များ၊ ငွေပြန်အမ်းမူဝါဒ၊ ပံ့ပိုးမှုအချိန်များစသည်တို့ကို ထည့်ပါ။ AI သည် ဤနေရာတွင်ရေးထားသည့်အရာ၊ သင့်အစီအစဉ်များနှင့် ဖွင့်ထားသော FAQ များကိုသာ အသုံးပြုသည်။",
  },
  "automation.policiesWarning": {
    en: "Never put VPN access keys, ss:// links, passwords, or API tokens here.",
    my: "VPN အသုံးပြုခွင့်ကီးများ၊ ss:// လင့်ခ်များ၊ စကားဝှက်များ သို့မဟုတ် API token များကို ဤနေရာတွင် မည်သည့်အခါမျှ မထည့်ပါနှင့်။",
  },
  "automation.enableBasic": { en: "Enable basic automation", my: "အခြေခံအလိုအလျောက်လုပ်ဆောင်မှုကို ဖွင့်ရန်" },
  "automation.enableBasicHint": {
    en: "Off by default. When disabled, no automatic replies are sent. All automated replies are logged in messageAiLogs.",
    my: "မူလအားဖြင့် ပိတ်ထားသည်။ ပိတ်ထားလျှင် အလိုအလျောက်ပြန်ကြားချက်များ မပို့ပါ။ အလိုအလျောက်ပြန်ကြားချက်အားလုံးကို messageAiLogs တွင် မှတ်တမ်းတင်သည်။",
  },
  "automation.welcomeEnabled": { en: "Welcome message for new conversations", my: "စကားပြောခန်းအသစ်များအတွက် ကြိုဆိုမက်ဆေ့ချ်" },
  "automation.welcomePlaceholder": { en: "Write your approved welcome message...", my: "သင့်အတည်ပြုထားသော ကြိုဆိုမက်ဆေ့ချ်ကို ရေးပါ..." },
  "automation.faqAutoReply": { en: "FAQ keyword auto-replies", my: "FAQ သော့ချက်စကားလုံး အလိုအလျောက်ပြန်ကြားချက်များ" },
  "automation.faqAutoReplyHint": {
    en: "Uses enabled FAQs and their optional keyword triggers. Matching is simple keyword matching; the operator should review enabled FAQs carefully.",
    my: "ဖွင့်ထားသော FAQ များနှင့် ၎င်းတို့၏ ရွေးချယ်နိုင်သော သော့ချက်စကားလုံးအစပျိုးများကို အသုံးပြုသည်။ ကိုက်ညီမှုစစ်ဆေးခြင်းမှာ ရိုးရှင်းသော သော့ချက်စကားလုံးကိုက်ညီမှုဖြစ်သဖြင့် လုပ်ဆောင်သူသည် ဖွင့်ထားသော FAQ များကို ဂရုတစိုက် ပြန်လည်စစ်ဆေးသင့်သည်။",
  },
  "automation.businessHoursEnabled": {
    en: "Business-hours message for new conversations",
    my: "စကားပြောခန်းအသစ်များအတွက် လုပ်ငန်းချိန်မက်ဆေ့ချ်",
  },
  "automation.startTime": { en: "Start time", my: "စတင်ချိန်" },
  "automation.endTime": { en: "End time", my: "အဆုံးချိန်" },
  "automation.timezone": { en: "Timezone (IANA)", my: "အချိန်ဇုန် (IANA)" },
  "automation.businessHoursPlaceholder": {
    en: "Write your approved after-hours message...",
    my: "သင့်အတည်ပြုထားသော လုပ်ငန်းချိန်ပြင်ပမက်ဆေ့ချ်ကို ရေးပါ...",
  },
  "automation.handoverMessage": { en: "Human handover message", my: "လူသားထံလွှဲပြောင်းမက်ဆေ့ချ်" },
  "automation.handoverPlaceholder": {
    en: "Message sent when a customer asks for a human or reports a complicated issue...",
    my: "ဖောက်သည်က လူသားနှင့်ပြောလိုသည်ဟု တောင်းဆိုသောအခါ သို့မဟုတ် ရှုပ်ထွေးသောပြဿနာကို အစီရင်ခံသောအခါ ပို့သည့်မက်ဆေ့ချ်...",
  },
  "automation.saveSettings": { en: "Save Settings", my: "ဆက်တင်များသိမ်းရန်" },
  "automation.error.required": {
    en: "English question and answer are required.",
    my: "English မေးခွန်းနှင့် အဖြေ လိုအပ်သည်။",
  },
  "automation.notice.updated": { en: "FAQ updated.", my: "FAQ ကို မွမ်းမံပြီးပါပြီ။" },
  "automation.notice.created": { en: "FAQ created.", my: "FAQ ကို ဖန်တီးပြီးပါပြီ။" },
  "automation.confirmDelete": { en: "Delete this FAQ?", my: "ဤ FAQ ကို ဖျက်မည်လား။" },
  "automation.notice.deleted": { en: "FAQ deleted.", my: "FAQ ကို ဖျက်ပြီးပါပြီ။" },
  "automation.error.save": { en: "Could not save the FAQ.", my: "FAQ ကို သိမ်း၍မရပါ။" },
  "automation.error.delete": { en: "Could not delete the FAQ.", my: "FAQ ကို ဖျက်၍မရပါ။" },
  "automation.error.update": { en: "Could not update the FAQ.", my: "FAQ ကို မွမ်းမံ၍မရပါ။" },
  "automation.notice.settingsSaved": {
    en: "AI, FAQ and automation settings saved.",
    my: "AI၊ FAQ နှင့် အလိုအလျောက်လုပ်ဆောင်မှုဆက်တင်များ သိမ်းဆည်းပြီးပါပြီ။",
  },
  "automation.error.saveSettings": { en: "Could not save settings.", my: "ဆက်တင်များကို သိမ်း၍မရပါ။" },

  /* ---------------------------- FAQ bulk import ------------------------ */
  "faq.bulkTitle": { en: "Bulk import starter FAQs", my: "Starter FAQ များကို အစုလိုက်တင်သွင်းရန်" },
  "faq.bulkDescriptionPrefix": {
    en: "All 14 bilingual starter FAQs are loaded below for preview and editing. Nothing is written to Firestore until you click Save. Imported FAQs are saved disabled in ",
    my: "ဘာသာနှစ်မျိုးပါ Starter FAQ 14 ခုလုံးကို အောက်တွင် ကြည့်ရှုတည်းဖြတ်ရန် ဖွင့်ထားသည်။ Save ကို နှိပ်သည်အထိ Firestore သို့ မည်သည့်အရာမှ မရေးပါ။ တင်သွင်းထားသော FAQ များကို ",
  },
  "faq.bulkDescriptionSuffix": {
    en: " and appear in Business FAQs, where you can edit, enable, or delete them.",
    my: " တွင် ပိတ်ထားသည့်အနေအထားဖြင့် သိမ်းဆည်းပြီး Business FAQs တွင် ပေါ်လာမည်ဖြစ်ရာ တည်းဖြတ်ခြင်း၊ ဖွင့်ခြင်း သို့မဟုတ် ဖျက်ခြင်းတို့ ပြုလုပ်နိုင်သည်။",
  },
  "faq.resetPending": { en: "Reset pending list", my: "စောင့်ဆိုင်းစာရင်းကို ပြန်လည်သတ်မှတ်ရန်" },
  "faq.generateTitle": {
    en: "Generate a new FAQ draft with AI (optional)",
    my: "AI ဖြင့် FAQ မူကြမ်းအသစ် ဖန်တီးရန် (ရွေးချယ်နိုင်သည်)",
  },
  "faq.aiConfigured": {
    en: "AI provider: {provider} · {model}. Generated text is only a draft until you review and save it.",
    my: "AI ဝန်ဆောင်မှုပေးသူ: {provider} · {model}။ ဖန်တီးထားသော စာသားသည် သင် ပြန်လည်စစ်ဆေးသိမ်းဆည်းသည်အထိ မူကြမ်းသာဖြစ်သည်။",
  },
  "faq.aiNotConfigured": {
    en: "AI is not configured in Vercel Environment Variables. You can still import and edit the 14 starter FAQs below.",
    my: "Vercel Environment Variables တွင် AI ကို မသတ်မှတ်ရသေးပါ။ အောက်ရှိ Starter FAQ 14 ခုကိုမူ တင်သွင်းတည်းဖြတ်နိုင်ဆဲဖြစ်သည်။",
  },
  "faq.topicPlaceholder": {
    en: "Topic or question, e.g. Can I use VPN on two phones?",
    my: "အကြောင်းအရာ သို့မဟုတ် မေးခွန်း၊ ဥပမာ ဖုန်းနှစ်လုံးတွင် VPN သုံးနိုင်သလား။",
  },
  "faq.topicLabel": { en: "Topic for AI-generated FAQ", my: "AI ဖြင့်ဖန်တီးသော FAQ အတွက် အကြောင်းအရာ" },
  "faq.categoryLabel": { en: "Category for AI-generated FAQ", my: "AI ဖြင့်ဖန်တီးသော FAQ အတွက် အမျိုးအစား" },
  "faq.aiNotConfiguredTitle": { en: "AI is not configured", my: "AI ကို မသတ်မှတ်ရသေးပါ" },
  "faq.generating": { en: "Generating...", my: "ဖန်တီးနေသည်..." },
  "faq.generateDraft": { en: "Generate draft", my: "မူကြမ်းဖန်တီးရန်" },
  "faq.pendingSummary": { en: "{pending} pending · {selected} selected", my: "စောင့်ဆိုင်းဆဲ {pending} ခု · ရွေးထားသည် {selected} ခု" },
  "faq.duplicateSuffix.one": { en: " · 1 duplicate", my: " · ထပ်နေသည် 1 ခု" },
  "faq.duplicateSuffix.other": { en: " · {count} duplicates", my: " · ထပ်နေသည် {count} ခု" },
  "faq.selectAll": { en: "Select all", my: "အားလုံးရွေးရန်" },
  "faq.clearSelection": { en: "Clear selection", my: "ရွေးချယ်မှုရှင်းရန်" },
  "faq.empty": {
    en: "No pending FAQs. Use “Reset pending list” to load the starter library or generate a draft with AI.",
    my: "စောင့်ဆိုင်းဆဲ FAQ မရှိပါ။ Starter စာကြည့်တိုက်ကို ဖွင့်ရန် “Reset pending list” ကို အသုံးပြုပါ သို့မဟုတ် AI ဖြင့် မူကြမ်းဖန်တီးပါ။",
  },
  "faq.includeAria": { en: "Include FAQ {number}", my: "FAQ {number} ကို ထည့်ရန်" },
  "faq.manualOnlyBadge": { en: "Manual only — never auto-send", my: "ကိုယ်တိုင်သာ — မည်သည့်အခါမျှ အလိုအလျောက်မပို့ရန်" },
  "faq.aiDraftBadge": { en: "AI draft — review before saving", my: "AI မူကြမ်း — မသိမ်းမီ ပြန်လည်စစ်ဆေးပါ" },
  "faq.itemNumber": { en: "FAQ {number}", my: "FAQ {number}" },
  "faq.qEn": { en: "Question (English)", my: "မေးခွန်း (English)" },
  "faq.qMy": { en: "Question (Myanmar)", my: "မေးခွန်း (မြန်မာ)" },
  "faq.aEn": { en: "Answer (English)", my: "အဖြေ (English)" },
  "faq.aMy": { en: "Answer (Myanmar)", my: "အဖြေ (မြန်မာ)" },
  "faq.category": { en: "Category", my: "အမျိုးအစား" },
  "faq.keywordTriggers": {
    en: "Keyword triggers (English + Myanmar, comma-separated)",
    my: "သော့ချက်စကားလုံးအစပျိုးများ (English + မြန်မာ၊ ကော်မာဖြင့်ခွဲပါ)",
  },
  "faq.manualOnlyCheckbox": {
    en: "Manual only — never auto-reply from keyword automation",
    my: "ကိုယ်တိုင်သာ — သော့ချက်စကားလုံးအလိုအလျောက်မှ မည်သည့်အခါမျှ အလိုအလျောက်ပြန်မကြားရန်",
  },
  "faq.manualOnlyHint": {
    en: "Required for payment verification, delivery, and checkout-completed answers.",
    my: "ငွေပေးချေမှုအတည်ပြုခြင်း၊ ပို့ဆောင်ခြင်းနှင့် ဝယ်ယူမှုပြီးစီးကြောင်းအဖြေများအတွက် လိုအပ်သည်။",
  },
  "faq.keywords": { en: "Keywords: {keywords}", my: "သော့ချက်စကားလုံးများ: {keywords}" },
  "faq.keywordsNone": { en: "(none)", my: "(မရှိ)" },
  "faq.doneEditing": { en: "Done editing", my: "တည်းဖြတ်ပြီးပါပြီ" },
  "faq.edit": { en: "Edit", my: "တည်းဖြတ်ရန်" },
  "faq.regenerateTitle": {
    en: "Regenerate this draft with AI",
    my: "ဤမူကြမ်းကို AI ဖြင့် ပြန်လည်ဖန်တီးရန်",
  },
  "faq.regenerate": { en: "Regenerate with AI", my: "AI ဖြင့် ပြန်လည်ဖန်တီးရန်" },
  "faq.restoreStarter": { en: "Restore starter text", my: "Starter စာသားကို ပြန်လည်ထည့်ရန်" },
  "faq.removePending": { en: "Remove from pending", my: "စောင့်ဆိုင်းစာရင်းမှ ဖယ်ရှားရန်" },
  "faq.saveNotePrefix": {
    en: "Saving writes one atomic batch to ",
    my: "သိမ်းဆည်းခြင်းသည် ",
  },
  "faq.saveNoteSuffix": {
    en: ". If any write fails, nothing is saved. Saved FAQs start disabled until you enable them in Business FAQs.",
    my: " သို့ atomic batch တစ်ခုတည်းဖြင့် ရေးသည်။ မည်သည့်ရေးသွင်းမှုမဆို မအောင်မြင်လျှင် မည်သည့်အရာမှ မသိမ်းပါ။ သိမ်းဆည်းထားသော FAQ များသည် Business FAQs တွင် ဖွင့်သည်အထိ ပိတ်ထားသည့်အနေအထားဖြင့် စတင်သည်။",
  },
  "faq.save.one": { en: "Save 1 FAQ as a disabled draft", my: "FAQ 1 ခုကို ပိတ်ထားသောမူကြမ်းအဖြစ် သိမ်းရန်" },
  "faq.save.other": { en: "Save {count} FAQs as disabled drafts", my: "FAQ {count} ခုကို ပိတ်ထားသောမူကြမ်းများအဖြစ် သိမ်းရန်" },
  "faq.duplicateExisting": {
    en: "Already exists in Business FAQs — skipped",
    my: "Business FAQs တွင် ရှိပြီးသားဖြစ်၍ ကျော်သွားသည်",
  },
  "faq.duplicatePending": {
    en: "Duplicate of another pending FAQ — skipped",
    my: "စောင့်ဆိုင်းဆဲ အခြား FAQ နှင့် ထပ်နေသဖြင့် ကျော်သွားသည်",
  },
  "faq.confirmReset": {
    en: "Reset the pending list to the 14 starter FAQs? Unsaved edits and AI drafts will be discarded. Nothing already saved in Business FAQs is affected.",
    my: "စောင့်ဆိုင်းစာရင်းကို Starter FAQ 14 ခုသို့ ပြန်လည်သတ်မှတ်မည်လား။ မသိမ်းရသေးသော တည်းဖြတ်မှုများနှင့် AI မူကြမ်းများကို ဖျက်ပစ်မည်။ Business FAQs တွင် သိမ်းပြီးသားများကို မထိခိုက်ပါ။",
  },
  "faq.info.reset": {
    en: "Pending list reset to the starter library. Nothing was saved.",
    my: "စောင့်ဆိုင်းစာရင်းကို Starter စာကြည့်တိုက်သို့ ပြန်လည်သတ်မှတ်ပြီးပါပြီ။ မည်သည့်အရာမှ မသိမ်းရသေးပါ။",
  },
  "faq.error.aiNotConfiguredRegenerate": {
    en: "AI is not configured. Add AI_API_KEY in Vercel Environment Variables to regenerate FAQ text.",
    my: "AI ကို မသတ်မှတ်ရသေးပါ။ FAQ စာသားကို ပြန်လည်ဖန်တီးရန် Vercel Environment Variables တွင် AI_API_KEY ထည့်ပါ။",
  },
  "faq.info.regenerated": {
    en: "Draft regenerated with {model}. Review and edit before saving — nothing has been saved yet.",
    my: "{model} ဖြင့် မူကြမ်းကို ပြန်လည်ဖန်တီးပြီးပါပြီ။ မသိမ်းမီ ပြန်လည်စစ်ဆေးတည်းဖြတ်ပါ — မည်သည့်အရာမှ မသိမ်းရသေးပါ။",
  },
  "faq.error.regenerate": { en: "Could not regenerate the FAQ draft.", my: "FAQ မူကြမ်းကို ပြန်လည်ဖန်တီး၍မရပါ။" },
  "faq.error.enterTopic": {
    en: "Enter a topic or question for the new FAQ.",
    my: "FAQ အသစ်အတွက် အကြောင်းအရာ သို့မဟုတ် မေးခွန်းတစ်ခု ထည့်ပါ။",
  },
  "faq.error.aiNotConfiguredGenerate": {
    en: "AI is not configured. Add AI_API_KEY in Vercel Environment Variables to generate FAQ drafts.",
    my: "AI ကို မသတ်မှတ်ရသေးပါ။ FAQ မူကြမ်းများဖန်တီးရန် Vercel Environment Variables တွင် AI_API_KEY ထည့်ပါ။",
  },
  "faq.info.generated": {
    en: "New FAQ draft generated with {model}. Review and edit it below before saving — nothing has been saved yet.",
    my: "FAQ မူကြမ်းအသစ်ကို {model} ဖြင့် ဖန်တီးပြီးပါပြီ။ မသိမ်းမီ အောက်တွင် ပြန်လည်စစ်ဆေးတည်းဖြတ်ပါ — မည်သည့်အရာမှ မသိမ်းရသေးပါ။",
  },
  "faq.error.generate": { en: "Could not generate the FAQ draft.", my: "FAQ မူကြမ်းကို ဖန်တီး၍မရပါ။" },
  "faq.error.noFaqsAllExist": {
    en: "No FAQs were saved: every pending entry already exists in Business FAQs.",
    my: "FAQ များ မသိမ်းရသေးပါ — စောင့်ဆိုင်းဆဲထည့်သွင်းမှုအားလုံးသည် Business FAQs တွင် ရှိပြီးသားဖြစ်သည်။",
  },
  "faq.error.selectAtLeastOne": {
    en: "Select at least one FAQ to save.",
    my: "သိမ်းဆည်းရန် FAQ အနည်းဆုံးတစ်ခု ရွေးပါ။",
  },
  "faq.error.validationPrefix": { en: "FAQ {number}: {validation}", my: "FAQ {number}: {validation}" },
  "faq.validation.questionEn": { en: "English question is required.", my: "English မေးခွန်း လိုအပ်သည်။" },
  "faq.validation.questionMy": { en: "Myanmar question is required.", my: "မြန်မာမေးခွန်း လိုအပ်သည်။" },
  "faq.validation.answerEn": { en: "English answer is required.", my: "English အဖြေ လိုအပ်သည်။" },
  "faq.validation.answerMy": { en: "Myanmar answer is required.", my: "မြန်မာအဖြေ လိုအပ်သည်။" },
  "faq.notice.saved.one": {
    en: "Saved 1 FAQ as a disabled draft in messageFaqs.{skipped} Enable each FAQ in Business FAQs to approve it.",
    my: "FAQ 1 ခုကို messageFaqs တွင် ပိတ်ထားသောမူကြမ်းအဖြစ် သိမ်းဆည်းပြီးပါပြီ။{skipped} အတည်ပြုရန် Business FAQs တွင် FAQ တစ်ခုစီကို ဖွင့်ပါ။",
  },
  "faq.notice.saved.other": {
    en: "Saved {saved} FAQs as disabled drafts in messageFaqs.{skipped} Enable each FAQ in Business FAQs to approve it.",
    my: "FAQ {saved} ခုကို messageFaqs တွင် ပိတ်ထားသောမူကြမ်းများအဖြစ် သိမ်းဆည်းပြီးပါပြီ။{skipped} အတည်ပြုရန် Business FAQs တွင် FAQ တစ်ခုစီကို ဖွင့်ပါ။",
  },
  "faq.skippedDuplicates.one": { en: " 1 duplicate skipped.", my: " ထပ်နေသည် 1 ခုကို ကျော်ခဲ့သည်။" },
  "faq.skippedDuplicates.other": { en: " {count} duplicates skipped.", my: " ထပ်နေသည် {count} ခုကို ကျော်ခဲ့သည်။" },
  "faq.info.noneSaved": {
    en: "No new FAQs were saved: every selected entry already exists in messageFaqs.{skipped}",
    my: "FAQ အသစ် မသိမ်းရသေးပါ — ရွေးထားသောထည့်သွင်းမှုအားလုံးသည် messageFaqs တွင် ရှိပြီးသားဖြစ်သည်။{skipped}",
  },
  "faq.skippedDuplicatesWere.one": { en: " 1 duplicate was skipped.", my: " ထပ်နေသည် 1 ခုကို ကျော်ခဲ့သည်။" },
  "faq.skippedDuplicatesWere.other": { en: " {count} duplicates were skipped.", my: " ထပ်နေသည် {count} ခုကို ကျော်ခဲ့သည်။" },
  "faq.writeError.permission": {
    en: "Permission denied: this account cannot write to messageFaqs. No FAQs were saved.",
    my: "ခွင့်ပြုချက်ငြင်းပယ်ခံရသည် — ဤအကောင့်သည် messageFaqs သို့ မရေးနိုင်ပါ။ FAQ များ မသိမ်းရသေးပါ။",
  },
  "faq.writeError.auth": {
    en: "Your session has expired. Sign in again. No FAQs were saved.",
    my: "သင့် session သက်တမ်းကုန်ဆုံးပါပြီ။ ပြန်လည်ဝင်ရောက်ပါ။ FAQ များ မသိမ်းရသေးပါ။",
  },
  "faq.writeError.unavailable": {
    en: "Firestore is temporarily unavailable. No FAQs were saved. Try again.",
    my: "Firestore သည် ယာယီမရနိုင်ပါ။ FAQ များ မသိမ်းရသေးပါ။ ထပ်စမ်းပါ။",
  },
  "faq.writeError.invalid": {
    en: "One or more FAQs contain invalid data. No FAQs were saved.",
    my: "FAQ တစ်ခု သို့မဟုတ် တစ်ခုထက်ပိုသော အရာတွင် မမှန်ကန်သောဒေတာရှိသည်။ FAQ များ မသိမ်းရသေးပါ။",
  },
  "faq.writeError.genericWithDetail": {
    en: "Could not save FAQs: {detail}. No FAQs were saved.",
    my: "FAQ များကို သိမ်း၍မရပါ: {detail}။ FAQ များ မသိမ်းရသေးပါ။",
  },
  "faq.writeError.generic": {
    en: "Could not save FAQs. No FAQs were saved.",
    my: "FAQ များကို သိမ်း၍မရပါ။ FAQ များ မသိမ်းရသေးပါ။",
  },

  /* ---------------------- Application service errors ------------------- */
  "errors.adminAccessDenied": {
    en: "Access denied. This account is not on the admin list in firestore.rules (or the rules are not published yet).",
    my: "အသုံးပြုခွင့် ငြင်းပယ်ခံရသည်။ ဤအကောင့်သည် firestore.rules ရှိ စီမံခန့်ခွဲသူစာရင်းတွင် မပါဝင်ပါ (သို့မဟုတ် စည်းမျဉ်းများကို မထုတ်ဝေရသေးပါ)။",
  },
  "errors.unexpected": { en: "Unexpected error", my: "မမျှော်လင့်သောအမှား" },
  "errors.unexpectedServer": {
    en: "Unexpected server error.",
    my: "မမျှော်လင့်သော ဆာဗာအမှား ဖြစ်ပွားခဲ့သည်။",
  },
  "errors.api.planRequired": { en: "Please select a plan", my: "အစီအစဉ်တစ်ခု ရွေးပါ" },
  "errors.api.paymentAmountPositive": {
    en: "Payment amount must be greater than 0",
    my: "ငွေပေးချေမှုပမာဏသည် 0 ထက်ကြီးရမည်",
  },
  "errors.api.paymentMethodRequired": {
    en: "Payment method is required",
    my: "ငွေပေးချေမှုနည်းလမ်း လိုအပ်သည်",
  },
  "errors.api.planValidation": {
    en: "Valid name, price, whole-number duration (days) and whole-number data limit (GB) are required",
    my: "မှန်ကန်သော အမည်၊ စျေးနှုန်း၊ ကိန်းပြည့်သက်တမ်း (ရက်) နှင့် ကိန်းပြည့်ဒေတာကန့်သတ်ချက် (GB) လိုအပ်သည်",
  },
  "errors.api.customerNamePhoneRequired": {
    en: "Full name and phone number are required",
    my: "အမည်အပြည့်အစုံနှင့် ဖုန်းနံပါတ် လိုအပ်သည်",
  },
  "errors.api.serverRequired": { en: "Please select a server", my: "ဆာဗာတစ်ခု ရွေးပါ" },
  "errors.api.planNotFound": { en: "Plan not found", my: "အစီအစဉ်ကို မတွေ့ပါ" },
  "errors.api.serverUnavailable": {
    en: "Server not found or disabled",
    my: "ဆာဗာကို မတွေ့ပါ သို့မဟုတ် ပိတ်ထားသည်",
  },
  "errors.api.phoneExistsUseRenew": {
    en: "A customer with this phone number already exists. Use Renew on that customer instead.",
    my: "ဤဖုန်းနံပါတ်ဖြင့် ဖောက်သည်တစ်ဦး ရှိပြီးဖြစ်သည်။ ထိုဖောက်သည်အတွက် Renew ကို အသုံးပြုပါ။",
  },
  "errors.api.invalidCustomerId": { en: "Invalid customer id", my: "ဖောက်သည် id မမှန်ကန်ပါ" },
  "errors.api.customerNoSubscription": {
    en: "Customer has no subscription yet",
    my: "ဖောက်သည်တွင် စာရင်းသွင်းမှု မရှိသေးပါ",
  },
  "errors.api.customerPendingPayment": {
    en: "This customer already has a pending payment. Confirm it first.",
    my: "ဤဖောက်သည်တွင် စောင့်ဆိုင်းနေသော ငွေပေးချေမှု ရှိပြီးဖြစ်သည်။ ဦးစွာအတည်ပြုပါ။",
  },
  "errors.api.customerNotFound": { en: "Customer not found", my: "ဖောက်သည်ကို မတွေ့ပါ" },
  "errors.api.phoneExists": {
    en: "Another customer already uses this phone number.",
    my: "အခြားဖောက်သည်တစ်ဦးက ဤဖုန်းနံပါတ်ကို အသုံးပြုနေပြီဖြစ်သည်။",
  },
  "errors.api.customerActiveKeyDelete": {
    en: "Revoke or delete this customer's active access key first before deleting.",
    my: "မဖျက်မီ ဤဖောက်သည်ပိုင်ဆိုင်သော အသက်ဝင်နေသော အသုံးပြုခွင့်ကီးကို ဦးစွာ ရုပ်သိမ်း သို့မဟုတ် ဖျက်ပါ။",
  },
  "errors.api.invalidSubscriptionId": {
    en: "Invalid subscription id",
    my: "စာရင်းသွင်းမှု id မမှန်ကန်ပါ",
  },
  "errors.api.subscriptionNotFound": {
    en: "Subscription not found",
    my: "စာရင်းသွင်းမှုကို မတွေ့ပါ",
  },
  "errors.api.validPlanRequired": {
    en: "Please select a valid plan",
    my: "မှန်ကန်သော အစီအစဉ်တစ်ခု ရွေးပါ",
  },
  "errors.api.subscriptionDatesRequired": {
    en: "Valid start date and expiry date are required",
    my: "မှန်ကန်သော စတင်ရက်နှင့် ကုန်ဆုံးရက် လိုအပ်သည်",
  },
  "errors.api.invalidSubscriptionStatus": {
    en: "Invalid subscription status",
    my: "စာရင်းသွင်းမှုအခြေအနေ မမှန်ကန်ပါ",
  },
  "errors.api.subscriptionActiveKeyDelete": {
    en: "Revoke or delete the active access key for this subscription first.",
    my: "ဤစာရင်းသွင်းမှုအတွက် အသက်ဝင်နေသော အသုံးပြုခွင့်ကီးကို ဦးစွာ ရုပ်သိမ်း သို့မဟုတ် ဖျက်ပါ။",
  },
  "errors.api.invalidPlanId": { en: "Invalid plan id", my: "အစီအစဉ် id မမှန်ကန်ပါ" },
  "errors.api.planInUse": {
    en: "Cannot delete this plan because existing subscriptions or payments reference it.",
    my: "လက်ရှိ စာရင်းသွင်းမှုများ သို့မဟုတ် ငွေပေးချေမှုများက ဤအစီအစဉ်ကို ရည်ညွှန်းထားသောကြောင့် ဖျက်၍မရပါ။",
  },
  "errors.api.invalidPaymentId": {
    en: "Invalid payment id",
    my: "ငွေပေးချေမှု id မမှန်ကန်ပါ",
  },
  "errors.api.paymentNotFound": { en: "Payment not found", my: "ငွေပေးချေမှုကို မတွေ့ပါ" },
  "errors.api.amountPositive": {
    en: "Amount must be greater than 0",
    my: "ပမာဏသည် 0 ထက်ကြီးရမည်",
  },
  "errors.api.invalidPaymentStatus": {
    en: "Invalid payment status",
    my: "ငွေပေးချေမှုအခြေအနေ မမှန်ကန်ပါ",
  },
  "errors.api.paymentNotLinked": {
    en: "Payment is not linked to a subscription",
    my: "ငွေပေးချေမှုသည် စာရင်းသွင်းမှုနှင့် ချိတ်ဆက်မထားပါ",
  },
  "errors.api.subscriptionGone": {
    en: "Subscription no longer exists",
    my: "စာရင်းသွင်းမှု မရှိတော့ပါ",
  },
  "errors.api.customerGone": { en: "Customer no longer exists", my: "ဖောက်သည် မရှိတော့ပါ" },
  "errors.api.planGone": { en: "Plan no longer exists", my: "အစီအစဉ် မရှိတော့ပါ" },
  "errors.api.noOutlineServer": {
    en: "No Outline server is available. Add one in Settings.",
    my: "Outline ဆာဗာ မရနိုင်ပါ။ ဆက်တင်များတွင် တစ်ခုထည့်ပါ။",
  },
  "errors.api.invalidKeyId": { en: "Invalid key id", my: "ကီး id မမှန်ကန်ပါ" },
  "errors.api.keyNotFound": { en: "Key not found", my: "ကီးကို မတွေ့ပါ" },
  "errors.api.usageLinkRevoked": {
    en: "Cannot create a usage link for a revoked key",
    my: "ရုပ်သိမ်းထားသောကီးအတွက် အသုံးပြုမှုလင့်ခ် ဖန်တီး၍မရပါ",
  },
  "errors.api.editRevokedKey": {
    en: "Cannot edit a revoked key",
    my: "ရုပ်သိမ်းထားသောကီးကို တည်းဖြတ်၍မရပါ",
  },
  "errors.api.keyNameRequired": {
    en: "Key name cannot be empty",
    my: "ကီးအမည် ဗလာမဖြစ်ရပါ",
  },
  "errors.api.dataLimitInvalid": {
    en: "Data limit must be 0 (unlimited) or a positive number of GB",
    my: "ဒေတာကန့်သတ်ချက်သည် 0 (အကန့်အသတ်မရှိ) သို့မဟုတ် GB ၏ အပေါင်းကိန်းတစ်ခု ဖြစ်ရမည်",
  },
  "errors.api.keyServerGone": {
    en: "This key's server no longer exists",
    my: "ဤကီး၏ ဆာဗာ မရှိတော့ပါ",
  },
  "errors.api.keyAlreadyRevoked": {
    en: "Key is already revoked",
    my: "ကီးကို ရုပ်သိမ်းပြီးဖြစ်သည်",
  },
  "errors.api.serverNameRequired": {
    en: "Server name is required",
    my: "ဆာဗာအမည် လိုအပ်သည်",
  },
  "errors.api.apiUrlInvalid": {
    en: "Management API URL must look like https://IP:PORT/SECRET",
    my: "Management API URL သည် https://IP:PORT/SECRET ပုံစံဖြစ်ရမည်",
  },
  "errors.api.purchasedDataInvalid": {
    en: "Purchased data must be a number of GB (0 or more)",
    my: "ဝယ်ယူထားသော ဒေတာသည် GB အရေအတွက် (0 သို့မဟုတ် ပိုများ) ဖြစ်ရမည်",
  },
  "errors.api.resetDayInvalid": {
    en: "Reset day must be a whole number from 1 to 31",
    my: "ပြန်လည်စတင်သည့်ရက်သည် 1 မှ 31 အတွင်း ကိန်းပြည့်ဖြစ်ရမည်",
  },
  "errors.api.serverNotFound": { en: "Server not found", my: "ဆာဗာကို မတွေ့ပါ" },
  "errors.api.serverNameEmpty": {
    en: "Server name cannot be empty",
    my: "ဆာဗာအမည် ဗလာမဖြစ်ရပါ",
  },
  "errors.api.nothingToUpdate": { en: "Nothing to update", my: "မွမ်းမံရန် မည်သည့်အရာမျှ မရှိပါ" },
  "errors.api.paymentProcessing": {
    en: "Someone else is confirming this payment right now",
    my: "အခြားတစ်ဦးက ဤငွေပေးချေမှုကို ယခုအချိန်တွင် အတည်ပြုနေသည်",
  },
  "errors.dynamic.paymentAlready": {
    en: "Payment is already {status}",
    my: "ငွေပေးချေမှုသည် {status} ဖြစ်နေပြီဖြစ်သည်",
  },
  "errors.dynamic.outlineServerConnect": {
    en: "Could not connect to that Outline server: {detail}",
    my: "ထို Outline ဆာဗာသို့ ချိတ်ဆက်၍မရပါ: {detail}",
  },
  "errors.dynamic.outlineDetailsConnect": {
    en: "Could not connect with those details: {detail}",
    my: "ထိုအချက်အလက်များဖြင့် ချိတ်ဆက်၍မရပါ: {detail}",
  },

  /* ---------------------- Messaging client errors ----------------------- */
  "errors.messaging.apiNotConfigured": {
    en: "Messaging API is not configured. Set VITE_MESSAGING_API_URL to your Vercel deployment URL.",
    my: "Messaging API ကို မသတ်မှတ်ရသေးပါ။ VITE_MESSAGING_API_URL ကို သင့် Vercel deployment URL သို့ သတ်မှတ်ပါ။",
  },
  "errors.messaging.timeout": {
    en: "The messaging API did not respond in time.",
    my: "Messaging API သည် အချိန်မီ မတုံ့ပြန်ပါ။",
  },
  "errors.messaging.unreachable": {
    en: "Could not reach the messaging API. Check your connection and VITE_MESSAGING_API_URL.",
    my: "Messaging API သို့ ချိတ်ဆက်၍မရပါ။ ချိတ်ဆက်မှုနှင့် VITE_MESSAGING_API_URL ကို စစ်ဆေးပါ။",
  },
  "errors.dynamic.requestFailed": {
    en: "Request failed (HTTP {status}).",
    my: "တောင်းဆိုမှု မအောင်မြင်ပါ (HTTP {status})။",
  },
  "errors.messaging.attachmentDataEmpty": {
    en: "Attachment data is empty.",
    my: "ပူးတွဲဖိုင်ဒေတာ ဗလာဖြစ်နေသည်။",
  },
  "errors.messaging.attachmentEncoding": {
    en: "Attachment encoding is invalid.",
    my: "ပူးတွဲဖိုင် encoding မမှန်ကန်ပါ။",
  },
  "errors.messaging.attachmentEmpty": {
    en: "Attachment is empty.",
    my: "ပူးတွဲဖိုင် ဗလာဖြစ်နေသည်။",
  },
  "errors.messaging.attachmentTooLarge": {
    en: "Attachment is too large. Maximum size is 3 MB.",
    my: "ပူးတွဲဖိုင် ကြီးလွန်းသည်။ အများဆုံးအရွယ်အစား 3 MB ဖြစ်သည်။",
  },
  "errors.messaging.businessRefreshTelegramOnly": {
    en: "Business connection refresh is only available for Telegram.",
    my: "Business ချိတ်ဆက်မှု ပြန်လည်စစ်ဆေးခြင်းကို Telegram အတွက်သာ ရနိုင်သည်။",
  },
  "errors.messaging.channelCredentialsMissing": {
    en: "Channel credentials are missing. Reconnect the channel.",
    my: "ချန်နယ်အထောက်အထား မရှိပါ။ ချန်နယ်ကို ပြန်လည်ချိတ်ဆက်ပါ။",
  },
  "errors.messaging.connectTelegramFirst": {
    en: "Connect the Telegram bot before refreshing business connections.",
    my: "Business ချိတ်ဆက်မှုများ ပြန်လည်စစ်ဆေးမီ Telegram ဘော့တ်ကို ဦးစွာချိတ်ဆက်ပါ။",
  },
  "errors.messaging.conversationIdRequired": {
    en: "Conversation id is required.",
    my: "စကားဝိုင်း id လိုအပ်သည်။",
  },
  "errors.messaging.conversationNotFound": {
    en: "Conversation not found.",
    my: "စကားဝိုင်းကို မတွေ့ပါ။",
  },
  "errors.messaging.firestoreUnreachable": {
    en: "Could not reach Firestore.",
    my: "Firestore သို့ ချိတ်ဆက်၍မရပါ။",
  },
  "errors.messaging.googleOAuthUnreachable": {
    en: "Could not reach Google OAuth to access Firestore.",
    my: "Firestore ကို အသုံးပြုရန် Google OAuth သို့ ချိတ်ဆက်၍မရပါ။",
  },
  "errors.messaging.googleVerifyUnreachable": {
    en: "Could not reach Google to verify the sign-in token.",
    my: "ဝင်ရောက်မှု token ကို စစ်ဆေးရန် Google သို့ ချိတ်ဆက်၍မရပါ။",
  },
  "errors.messaging.faqTopicRequired": {
    en: "Enter a topic or an existing FAQ to refine.",
    my: "အကြောင်းအရာတစ်ခု သို့မဟုတ် ပြင်ဆင်လိုသော ရှိပြီး FAQ တစ်ခုကို ထည့်ပါ။",
  },
  "errors.messaging.telegramTokenRequired": {
    en: "Enter a valid Telegram bot token from BotFather.",
    my: "BotFather မှ ရရှိသော မှန်ကန်သည့် Telegram ဘော့တ် token ကို ထည့်ပါ။",
  },
  "errors.messaging.firebaseProjectMissing": {
    en: "FIREBASE_PROJECT_ID is not configured and the service account has no project_id.",
    my: "FIREBASE_PROJECT_ID ကို မသတ်မှတ်ရသေးပြီး service account တွင် project_id မရှိပါ။",
  },
  "errors.messaging.messengerOAuthNotEnabled": {
    en: "Facebook Messenger integration requires the official Meta OAuth/Page connection flow, which is not enabled yet.",
    my: "Facebook Messenger ချိတ်ဆက်မှုသည် တရားဝင် Meta OAuth/Page ချိတ်ဆက်မှုလုပ်ငန်းစဉ် လိုအပ်ပြီး ယင်းကို မဖွင့်ရသေးပါ။",
  },
  "errors.messaging.messengerMessagingNotEnabled": {
    en: "Facebook Messenger messaging is not enabled yet. Complete Meta OAuth/Page authorization first.",
    my: "Facebook Messenger မက်ဆေ့ခ်ပို့ခြင်းကို မဖွင့်ရသေးပါ။ ဦးစွာ Meta OAuth/Page ခွင့်ပြုချက် ပြီးမြောက်အောင်လုပ်ပါ။",
  },
  "errors.messaging.messengerWebhookNotConfigured": {
    en: "Facebook Messenger webhook verification is not configured.",
    my: "Facebook Messenger webhook စစ်ဆေးမှုကို မသတ်မှတ်ရသေးပါ။",
  },
  "errors.messaging.googleOAuthNoToken": {
    en: "Google OAuth returned no access token.",
    my: "Google OAuth က access token မပြန်ပေးပါ။",
  },
  "errors.messaging.googleNoSigningKeys": {
    en: "Google returned no usable signing keys.",
    my: "Google က အသုံးပြုနိုင်သော လက်မှတ်ရေးထိုးကီးများ မပြန်ပေးပါ။",
  },
  "errors.messaging.invalidTelegramBusinessPayload": {
    en: "Invalid Telegram business connection payload.",
    my: "Telegram business ချိတ်ဆက်မှု payload မမှန်ကန်ပါ။",
  },
  "errors.messaging.invalidTelegramUpdate": {
    en: "Invalid Telegram update payload.",
    my: "Telegram update payload မမှန်ကန်ပါ။",
  },
  "errors.messaging.invalidTokenSignature": {
    en: "Invalid sign-in token signature.",
    my: "ဝင်ရောက်မှု token လက်မှတ်ထိုးမှု မမှန်ကန်ပါ။",
  },
  "errors.messaging.invalidToken": {
    en: "Invalid sign-in token.",
    my: "ဝင်ရောက်မှု token မမှန်ကန်ပါ။",
  },
  "errors.messaging.serviceAccountMissingFields": {
    en: "MESSAGING_SERVICE_ACCOUNT_JSON is missing client_email or private_key.",
    my: "MESSAGING_SERVICE_ACCOUNT_JSON တွင် client_email သို့မဟုတ် private_key မပါဝင်ပါ။",
  },
  "errors.messaging.serviceAccountNotConfigured": {
    en: "MESSAGING_SERVICE_ACCOUNT_JSON is not configured. Use a dedicated Firestore service account with write access.",
    my: "MESSAGING_SERVICE_ACCOUNT_JSON ကို မသတ်မှတ်ရသေးပါ။ ရေးခွင့်ရှိသော သီးသန့် Firestore service account ကို အသုံးပြုပါ။",
  },
  "errors.messaging.serviceAccountInvalidJson": {
    en: "MESSAGING_SERVICE_ACCOUNT_JSON is not valid JSON.",
    my: "MESSAGING_SERVICE_ACCOUNT_JSON သည် မှန်ကန်သော JSON မဟုတ်ပါ။",
  },
  "errors.messaging.messageTextRequired": {
    en: "Message text is required.",
    my: "မက်ဆေ့ခ်စာသား လိုအပ်သည်။",
  },
  "errors.messaging.methodNotAllowed": {
    en: "Method not allowed.",
    my: "ဤနည်းလမ်းကို ခွင့်မပြုပါ။",
  },
  "errors.messaging.noChannelSaved": {
    en: "No channel is saved for this provider.",
    my: "ဤဝန်ဆောင်မှုပေးသူအတွက် ချန်နယ်တစ်ခုမျှ မသိမ်းထားပါ။",
  },
  "errors.messaging.noConnectedChannel": {
    en: "No connected channel matches this webhook.",
    my: "ချိတ်ဆက်ထားသော ချန်နယ်သည် ဤ webhook နှင့် မကိုက်ညီပါ။",
  },
  "errors.messaging.invalidJsonBody": {
    en: "Request body must be valid JSON.",
    my: "တောင်းဆိုမှု body သည် မှန်ကန်သော JSON ဖြစ်ရမည်။",
  },
  "errors.messaging.signInRequired": {
    en: "Sign in is required for this request.",
    my: "ဤတောင်းဆိုမှုအတွက် ဝင်ရောက်ထားရန် လိုအပ်သည်။",
  },
  "errors.messaging.sessionExpired": {
    en: "Sign-in session has expired. Please sign in again.",
    my: "ဝင်ရောက်မှု session သက်တမ်းကုန်ဆုံးပါပြီ။ ထပ်မံဝင်ရောက်ပေးပါ။",
  },
  "errors.messaging.tokenNoSubject": {
    en: "Sign-in token has no subject.",
    my: "ဝင်ရောက်မှု token တွင် subject မရှိပါ။",
  },
  "errors.messaging.tokenNotYetValid": {
    en: "Sign-in token is not valid yet.",
    my: "ဝင်ရောက်မှု token သည် အသုံးပြုနိုင်သေးမှု မရှိသေးပါ။",
  },
  "errors.messaging.tokenKeyUnknown": {
    en: "Sign-in token signing key was not recognized.",
    my: "ဝင်ရောက်မှု token လက်မှတ်ရေးထိုးကီးကို မအသိအမှတ်ပြုပါ။",
  },
  "errors.messaging.tokenWrongProject": {
    en: "Sign-in token was issued for a different Firebase project.",
    my: "ဝင်ရောက်မှု token ကို အခြား Firebase project အတွက် ထုတ်ပေးထားသည်။",
  },
  "errors.messaging.secretDecryptFailed": {
    en: "Stored channel secret could not be decrypted.",
    my: "သိမ်းထားသော ချန်နယ်လျှို့ဝှက်ချက်ကို decrypt လုပ်၍မရပါ။",
  },
  "errors.messaging.secretUnreadable": {
    en: "Stored channel secret is unreadable.",
    my: "သိမ်းထားသော ချန်နယ်လျှို့ဝှက်ချက်ကို ဖတ်၍မရပါ။",
  },
  "errors.messaging.tokenEncryptionNotConfigured": {
    en: "TOKEN_ENCRYPTION_KEY is not configured. Add it in Vercel Environment Variables.",
    my: "TOKEN_ENCRYPTION_KEY ကို မသတ်မှတ်ရသေးပါ။ Vercel Environment Variables တွင် ထည့်ပါ။",
  },
  "errors.messaging.tokenEncryptionInvalid": {
    en: "TOKEN_ENCRYPTION_KEY must be a base64-encoded or hex-encoded 32-byte key.",
    my: "TOKEN_ENCRYPTION_KEY သည် base64 သို့မဟုတ် hex ဖြင့် encode ထားသော 32-byte ကီး ဖြစ်ရမည်။",
  },
  "errors.messaging.telegramBusinessChatMissing": {
    en: "Telegram could not find this business chat. It may have been deleted.",
    my: "Telegram သည် ဤ business ချတ်ကို ရှာမတွေ့ပါ။ ဖျက်ထားခြင်း ဖြစ်နိုင်သည်။",
  },
  "errors.messaging.telegramReplyPermissionMissing": {
    en: "Telegram did not grant the \"Reply to messages\" business permission, so the portal cannot reply as your account.",
    my: "Telegram က \"Reply to messages\" business ခွင့်ပြုချက်ကို မပေးထားသောကြောင့် portal သည် သင့်အကောင့်အနေဖြင့် ပြန်ကြား၍မရပါ။",
  },
  "errors.messaging.telegramInvalidBotAccount": {
    en: "Telegram did not return a valid bot account.",
    my: "Telegram က မှန်ကန်သော ဘော့တ်အကောင့်ကို မပြန်ပေးပါ။",
  },
  "errors.messaging.telegramBusinessConnectionUnknown": {
    en: "Telegram no longer recognizes this business connection. Reconnect the bot in your Telegram Business settings.",
    my: "Telegram သည် ဤ business ချိတ်ဆက်မှုကို မအသိအမှတ်ပြုတော့ပါ။ Telegram Business ဆက်တင်များတွင် ဘော့တ်ကို ပြန်လည်ချိတ်ဆက်ပါ။",
  },
  "errors.messaging.telegramReplyRefused": {
    en: "Telegram refused to send this business reply. Check the business connection status and permissions in Channels.",
    my: "Telegram က ဤ business ပြန်ကြားချက်ကို ပို့ရန် ငြင်းပယ်ခဲ့သည်။ Channels တွင် business ချိတ်ဆက်မှုအခြေအနေနှင့် ခွင့်ပြုချက်များကို စစ်ဆေးပါ။",
  },
  "errors.messaging.telegramBotTokenRejected": {
    en: "Telegram rejected the bot token. Check the token from BotFather.",
    my: "Telegram က ဘော့တ် token ကို ငြင်းပယ်ခဲ့သည်။ BotFather မှ token ကို စစ်ဆေးပါ။",
  },
  "errors.messaging.telegramReplyRejected": {
    en: "Telegram rejected the business reply: the bot lacks the \"Reply to messages\" permission or the 24-hour reply window has expired.",
    my: "Telegram က business ပြန်ကြားချက်ကို ငြင်းပယ်ခဲ့သည်: ဘော့တ်တွင် \"Reply to messages\" ခွင့်ပြုချက် မရှိခြင်း သို့မဟုတ် 24 နာရီ ပြန်ကြားခွင့်အချိန် ကုန်ဆုံးခြင်း ဖြစ်နိုင်သည်။",
  },
  "errors.messaging.telegramBusinessConnectionRejected": {
    en: "Telegram rejected the business_connection_id: the connection is invalid, disabled, or no longer belongs to this bot. Reconnect the bot in Telegram Business settings, then refresh Channels.",
    my: "Telegram က business_connection_id ကို ငြင်းပယ်ခဲ့သည်: ချိတ်ဆက်မှုသည် မမှန်ကန်ခြင်း၊ ပိတ်ထားခြင်း သို့မဟုတ် ဤဘော့တ်ပိုင်မဟုတ်တော့ခြင်း ဖြစ်နိုင်သည်။ Telegram Business ဆက်တင်များတွင် ဘော့တ်ကို ပြန်လည်ချိတ်ဆက်ပြီး Channels ကို ပြန်လည်စတင်ပါ။",
  },
  "errors.messaging.telegramWebhookSecret": {
    en: "Telegram webhook secret did not match.",
    my: "Telegram webhook လျှို့ဝှက်ချက် မကိုက်ညီပါ။",
  },
  "errors.messaging.telegramReplyWindowExpired": {
    en: "Telegram's 24-hour business reply window has expired for this chat. Wait for the customer to send a new message, then reply.",
    my: "ဤချတ်အတွက် Telegram ၏ 24 နာရီ business ပြန်ကြားခွင့်အချိန် ကုန်ဆုံးသွားပါပြီ။ ဖောက်သည်ထံမှ မက်ဆေ့ခ်အသစ်ရောက်လာသည်အထိ စောင့်ပြီးမှ ပြန်ကြားပါ။",
  },
  "errors.messaging.telegramBusinessDisabled": {
    en: "The Telegram Business connection is disabled. Reconnect the bot in your Telegram Business settings.",
    my: "Telegram Business ချိတ်ဆက်မှုကို ပိတ်ထားသည်။ Telegram Business ဆက်တင်များတွင် ဘော့တ်ကို ပြန်လည်ချိတ်ဆက်ပါ။",
  },
  "errors.messaging.channelNotConnected": {
    en: "The channel for this conversation is not connected. Reconnect it in Channels.",
    my: "ဤစကားဝိုင်း၏ ချန်နယ်သည် ချိတ်ဆက်မထားပါ။ Channels တွင် ပြန်လည်ချိတ်ဆက်ပါ။",
  },
  "errors.messaging.notMessagingAdmin": {
    en: "This account is not on the messaging admin allow-list.",
    my: "ဤအကောင့်သည် messaging admin ခွင့်ပြုစာရင်းတွင် မပါဝင်ပါ။",
  },
  "errors.messaging.businessChatIdMissing": {
    en: "This business conversation is missing its Telegram chat id. Refresh the conversation list and try again.",
    my: "ဤ business စကားဝိုင်းတွင် Telegram ချတ် id မပါဝင်ပါ။ စကားဝိုင်းစာရင်းကို ပြန်လည်စတင်ပြီး ထပ်စမ်းပါ။",
  },
  "errors.messaging.businessConnectionMissing": {
    en: "This conversation belongs to a Telegram Business account, but its connection record is missing. Refresh the business connection in Channels.",
    my: "ဤစကားဝိုင်းသည် Telegram Business အကောင့်ပိုင်ဖြစ်သော်လည်း ၎င်း၏ ချိတ်ဆက်မှုမှတ်တမ်း မရှိပါ။ Channels တွင် business ချိတ်ဆက်မှုကို ပြန်လည်စစ်ဆေးပါ။",
  },
  "errors.messaging.tiktokAuthNotEnabled": {
    en: "TikTok Business Messaging authorization is not enabled yet and requires platform approval.",
    my: "TikTok Business Messaging ခွင့်ပြုချက်ကို မဖွင့်ရသေးပြီး platform အတည်ပြုချက် လိုအပ်သည်။",
  },
  "errors.messaging.tiktokNotEnabled": {
    en: "TikTok Business Messaging is not enabled yet and requires platform approval.",
    my: "TikTok Business Messaging ကို မဖွင့်ရသေးပြီး platform အတည်ပြုချက် လိုအပ်သည်။",
  },
  "errors.messaging.publicWebhookUrlMissing": {
    en: "Unable to determine the public Vercel URL for the Telegram webhook. Set MESSAGING_PUBLIC_URL.",
    my: "Telegram webhook အတွက် အများသုံး Vercel URL ကို မသတ်မှတ်နိုင်ပါ။ MESSAGING_PUBLIC_URL ကို သတ်မှတ်ပါ။",
  },
  "errors.messaging.unsupportedToken": {
    en: "Unsupported sign-in token.",
    my: "ပံ့ပိုးမထားသော ဝင်ရောက်မှု token ဖြစ်သည်။",
  },
  "errors.messaging.webhookProcessingFailed": {
    en: "Webhook processing failed.",
    my: "Webhook လုပ်ဆောင်ခြင်း မအောင်မြင်ပါ။",
  },
  "errors.messaging.webhookVerificationFailed": {
    en: "Webhook verification failed.",
    my: "Webhook စစ်ဆေးခြင်း မအောင်မြင်ပါ။",
  },
  "errors.messaging.emptyMessage": {
    en: "Write a message or attach a file first.",
    my: "ဦးစွာ မက်ဆေ့ခ်ရေးပါ သို့မဟုတ် ဖိုင်ပူးတွဲပါ။",
  },
  "errors.messaging.aiNotConfigured": {
    en: "AI is not configured. Add AI_API_KEY (and optionally AI_MODEL, AI_BASE_URL) in Vercel Environment Variables.",
    my: "AI ကို မသတ်မှတ်ရသေးပါ။ Vercel Environment Variables တွင် AI_API_KEY (နှင့် လိုအပ်ပါက AI_MODEL, AI_BASE_URL) ကို ထည့်ပါ။",
  },
  "errors.messaging.aiRequestFailed": {
    en: "The AI provider request failed.",
    my: "AI ဝန်ဆောင်မှုပေးသူသို့ တောင်းဆိုမှု မအောင်မြင်ပါ။",
  },
  "errors.messaging.aiTimeout": {
    en: "The AI provider did not respond in time.",
    my: "AI ဝန်ဆောင်မှုပေးသူသည် အချိန်မီ မတုံ့ပြန်ပါ။",
  },
  "errors.messaging.aiUnreachable": {
    en: "Could not reach the AI provider.",
    my: "AI ဝန်ဆောင်မှုပေးသူသို့ ချိတ်ဆက်၍မရပါ။",
  },
  "errors.messaging.aiEmptyResponse": {
    en: "The AI provider returned an empty response.",
    my: "AI ဝန်ဆောင်မှုပေးသူက ဗလာတုံ့ပြန်ချက် ပြန်ပေးခဲ့သည်။",
  },
  "errors.messaging.aiInvalidFaqDraft": {
    en: "AI returned an invalid FAQ draft. Try again.",
    my: "AI က မမှန်ကန်သော FAQ မူကြမ်းကို ပြန်ပေးခဲ့သည်။ ထပ်စမ်းပါ။",
  },
  "errors.messaging.aiIncompleteFaqEn": {
    en: "AI returned an incomplete FAQ draft (missing English question or answer). Try again.",
    my: "AI က မပြည့်စုံသော FAQ မူကြမ်းကို ပြန်ပေးခဲ့သည် (English မေးခွန်း သို့မဟုတ် အဖြေ မပါဝင်ပါ)။ ထပ်စမ်းပါ။",
  },
  "errors.messaging.aiIncompleteFaqMy": {
    en: "AI returned an incomplete FAQ draft (missing Myanmar question or answer). Try again.",
    my: "AI က မပြည့်စုံသော FAQ မူကြမ်းကို ပြန်ပေးခဲ့သည် (မြန်မာမေးခွန်း သို့မဟုတ် အဖြေ မပါဝင်ပါ)။ ထပ်စမ်းပါ။",
  },
  "errors.messaging.resourceExists": {
    en: "Resource already exists.",
    my: "အရင်းအမြစ် ရှိပြီးဖြစ်သည်။",
  },
  "errors.messaging.telegramTimeout": {
    en: "Telegram did not respond in time.",
    my: "Telegram သည် အချိန်မီ မတုံ့ပြန်ပါ။",
  },
  "errors.messaging.telegramUnreachable": {
    en: "Could not reach Telegram.",
    my: "Telegram သို့ ချိတ်ဆက်၍မရပါ။",
  },
  "errors.dynamic.telegramMethodFailed": {
    en: "Telegram {method} failed: {detail}",
    my: "Telegram {method} မအောင်မြင်ပါ: {detail}",
  },
  "errors.dynamic.providerNotConfigured": {
    en: "{provider} integration is not configured or approved in this deployment.",
    my: "{provider} ချိတ်ဆက်မှုကို ဤ deployment တွင် မသတ်မှတ်ရသေးပါ သို့မဟုတ် အတည်ပြုထားခြင်း မရှိပါ။",
  },
  "errors.dynamic.providerLiveAuthNotEnabled": {
    en: "{provider} live authorization is not enabled in this build yet.",
    my: "{provider} တိုက်ရိုက်ခွင့်ပြုချက်ကို ဤ build တွင် မဖွင့်ရသေးပါ။",
  },
  "errors.dynamic.missingConfiguration": {
    en: "Missing configuration: {missing}.",
    my: "ချို့တဲ့နေသော ဆက်တင်: {missing}။",
  },
  "errors.dynamic.unsupportedProvider": {
    en: "Unsupported messaging provider \"{provider}\".",
    my: "ပံ့ပိုးမထားသော messaging ဝန်ဆောင်မှုပေးသူ \"{provider}\" ဖြစ်သည်။",
  },
  "errors.dynamic.messageTooLong": {
    en: "Message is too long. Maximum length is {max} characters.",
    my: "မက်ဆေ့ခ် ရှည်လွန်းသည်။ အများဆုံးအရှည် စာလုံး {max} လုံး ဖြစ်သည်။",
  },
  "errors.dynamic.httpRequestFailed": {
    en: "Request failed (HTTP {status}).",
    my: "တောင်းဆိုမှု မအောင်မြင်ပါ (HTTP {status})။",
  },
  "errors.dynamic.aiRejected": {
    en: "The AI provider rejected the request (HTTP {status}).",
    my: "AI ဝန်ဆောင်မှုပေးသူက တောင်းဆိုမှုကို ငြင်းပယ်ခဲ့သည် (HTTP {status})။",
  },
  "errors.dynamic.googleKeysFailed": {
    en: "Could not load Google signing keys (HTTP {status}).",
    my: "Google လက်မှတ်ရေးထိုးကီးများကို ဖွင့်၍မရပါ (HTTP {status})။",
  },
  "errors.dynamic.googleOAuthRejected": {
    en: "Google OAuth rejected the messaging service account (HTTP {status}).",
    my: "Google OAuth က messaging service account ကို ငြင်းပယ်ခဲ့သည် (HTTP {status})။",
  },
  "errors.dynamic.firestoreFailed": {
    en: "Firestore request failed (HTTP {status}).",
    my: "Firestore တောင်းဆိုမှု မအောင်မြင်ပါ (HTTP {status})။",
  },

  /* ------------------------ Usage API errors ---------------------------- */
  "errors.usage.methodNotAllowed": { en: "Method not allowed", my: "ဤနည်းလမ်းကို ခွင့်မပြုပါ" },
  "errors.usage.missingToken": { en: "Missing usage token.", my: "အသုံးပြုမှု token မပါဝင်ပါ။" },
  "errors.usage.serviceAccountNotConfigured": {
    en: "SERVICE_ACCOUNT_JSON is not configured.",
    my: "SERVICE_ACCOUNT_JSON ကို မသတ်မှတ်ရသေးပါ။",
  },
  "errors.usage.firebaseProjectNotConfigured": {
    en: "FIREBASE_PROJECT_ID is not configured.",
    my: "FIREBASE_PROJECT_ID ကို မသတ်မှတ်ရသေးပါ။",
  },
  "errors.usage.invalidLink": {
    en: "This usage link is invalid or no longer active.",
    my: "ဤအသုံးပြုမှုလင့်ခ်သည် မမှန်ကန်ပါ သို့မဟုတ် မသက်ဝင်တော့ပါ။",
  },
  "errors.usage.serverUnavailable": {
    en: "VPN server is unavailable.",
    my: "VPN ဆာဗာ မရနိုင်ပါ။",
  },
  "errors.usage.loadFailed": {
    en: "Could not load usage right now. Please try again later.",
    my: "ယခုအချိန် အသုံးပြုမှုကို မဖွင့်နိုင်ပါ။ နောက်မှ ထပ်စမ်းပါ။",
  },

  // __END_ENTRIES__
} as const satisfies Record<string, TranslationEntry>;

export type TranslationKey = keyof typeof dictionary;

export const translations: Record<Language, Record<TranslationKey, string>> = {
  en: Object.fromEntries(
    Object.entries(dictionary).map(([key, entry]) => [key, entry.en]),
  ) as Record<TranslationKey, string>,
  my: Object.fromEntries(
    Object.entries(dictionary).map(([key, entry]) => [key, entry.my]),
  ) as Record<TranslationKey, string>,
};

function isDevEnvironment(): boolean {
  const meta = import.meta as unknown as { env?: { DEV?: boolean } };
  return Boolean(meta.env?.DEV);
}

export function translate(
  language: Language,
  key: TranslationKey,
  params?: TranslationParams,
): string {
  const entry = dictionary[key] as TranslationEntry | undefined;
  if (!entry) {
    if (isDevEnvironment()) return `[missing:${String(key)}]`;
    return translations.en[key] ?? "";
  }

  const template = entry[language] ?? entry.en;
  if (!params) return template;

  return template.replace(/\{(\w+)\}/g, (match, name: string) => {
    const value = params[name];
    return value === undefined ? match : String(value);
  });
}

export function isLanguage(value: unknown): value is Language {
  return typeof value === "string" && (SUPPORTED_LANGUAGES as readonly string[]).includes(value);
}
